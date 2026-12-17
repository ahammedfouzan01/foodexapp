import { NextResponse } from "next/server";
import { db } from "@/db";
import { customers, orders } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { clearCustomerSession, getCustomer, hashPassword, setCustomerSession, verifyPassword } from "@/lib/customer-auth";
import { isDubaiArea, normalizeUaePhone } from "@/lib/uae";

export const dynamic = "force-dynamic";
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const publicCustomer = (customer: typeof customers.$inferSelect) => ({ id: customer.id, name: customer.name, phone: customer.phone, email: customer.email, wishlist: customer.wishlist, preferredTheme: customer.preferredTheme, defaultPincode: customer.defaultPincode, createdAt: customer.createdAt });

export async function GET() {
  const user = await getCustomer();
  if (!user) return fail("Not signed in", 401);
  const customerOrders = await db.select().from(orders).where(eq(orders.customerId, user.id)).orderBy(desc(orders.createdAt));
  return NextResponse.json({ customer: publicCustomer(user), orders: customerOrders });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return fail("Invalid request"); }
  const action = String(body.action || "");
  if (action === "register") {
    const name = String(body.name || "").trim().slice(0, 100);
    const phone = normalizeUaePhone(String(body.phone || "")) || "";
    const email = String(body.email || "").trim().toLowerCase().slice(0, 200);
    const password = String(body.password || "");
    if (name.length < 2 || !phone || password.length < 8 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return fail("Enter your name, a UAE mobile number and a password of at least 8 characters.");
    const existing = await db.select({ id: customers.id }).from(customers).where(eq(customers.phone, phone)).limit(1);
    if (existing.length) return fail("An account with this phone number already exists.", 409);
    const passwordHash = await hashPassword(password);
    const [user] = await db.insert(customers).values({ name, phone, email: email || null, passwordHash }).returning();
    await setCustomerSession(user.id);
    return NextResponse.json({ customer: publicCustomer(user), orders: [] });
  }
  if (action === "login") {
    const rawPhone = String(body.phone || "");
    const phone = normalizeUaePhone(rawPhone) || rawPhone.replace(/\D/g, "");
    const password = String(body.password || "");
    const [user] = await db.select().from(customers).where(eq(customers.phone, phone)).limit(1);
    if (!user || !(await verifyPassword(password, user.passwordHash))) return fail("Invalid phone number or password.", 401);
    await setCustomerSession(user.id);
    const customerOrders = await db.select().from(orders).where(eq(orders.customerId, user.id)).orderBy(desc(orders.createdAt));
    return NextResponse.json({ customer: publicCustomer(user), orders: customerOrders });
  }
  if (action === "logout") { await clearCustomerSession(); return NextResponse.json({ success: true }); }
  const user = await getCustomer();
  if (!user) return fail("Please sign in first.", 401);
  if (action === "wishlist") {
    const ids = Array.isArray(body.ids) ? body.ids.filter((id): id is number => Number.isInteger(id) && id > 0).slice(0, 100) : [];
    await db.update(customers).set({ wishlist: ids }).where(eq(customers.id, user.id));
    return NextResponse.json({ success: true, wishlist: ids });
  }
  if (action === "settings") {
    const preferredTheme = String(body.preferredTheme || "");
    const defaultPincode = String(body.defaultPincode || "").trim();
    if (!["light", "dark"].includes(preferredTheme) || (defaultPincode && !isDubaiArea(defaultPincode))) return fail("Choose a theme and a supported Dubai delivery area.");
    const [updated] = await db.update(customers).set({ preferredTheme, defaultPincode: defaultPincode || null }).where(eq(customers.id, user.id)).returning();
    return NextResponse.json({ customer: publicCustomer(updated) });
  }
  if (action === "profile") {
    const name = String(body.name || "").trim().slice(0, 100);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 200);
    if (name.length < 2 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return fail("Please enter a valid name and email.");
    const [updated] = await db.update(customers).set({ name, email: email || null }).where(eq(customers.id, user.id)).returning();
    return NextResponse.json({ customer: publicCustomer(updated) });
  }
  return fail("Unknown action");
}
