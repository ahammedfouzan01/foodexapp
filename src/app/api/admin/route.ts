import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, orders, cateringRequests, customers } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { clearAdminSession, isAdmin, setAdminSession } from "@/lib/admin-auth";
import { getProducts } from "@/lib/catalog";
import { timingSafeEqual } from "node:crypto";
import { DELIVERY_FEE_AED, FREE_DELIVERY_AED, isDubaiArea, normalizeUaePhone } from "@/lib/uae";

export const dynamic = "force-dynamic";
const error = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export async function GET() {
  if (!(await isAdmin())) return error("Unauthorized", 401);
  const [allProducts, allOrders, catering] = await Promise.all([getProducts(), db.select().from(orders).orderBy(desc(orders.createdAt)), db.select().from(cateringRequests).orderBy(desc(cateringRequests.createdAt))]);
  return NextResponse.json({ products: allProducts, orders: allOrders, catering });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return error("Invalid request"); }
  const action = String(body.action || "");
  if (action === "login") {
    const input = String(body.password || "");
    const expected = process.env.ADMIN_PASSWORD || "";
    const a = Buffer.from(input); const b = Buffer.from(expected);
    if (!expected || a.length !== b.length || !timingSafeEqual(a, b)) return error("Incorrect password", 401);
    await setAdminSession();
    return NextResponse.json({ success: true });
  }
  if (action === "logout") { await clearAdminSession(); return NextResponse.json({ success: true }); }
  if (!(await isAdmin())) return error("Unauthorized", 401);
  if (action === "create" || action === "update") {
    const name = String(body.name || "").trim();
    const brand = String(body.brand || "").trim();
    const category = String(body.category || "").trim();
    const image = String(body.image || "").trim();
    const price = Number(body.price);
    const oldPrice = body.oldPrice ? Number(body.oldPrice) : null;
    if (!name || !brand || !category || !image || !Number.isInteger(price) || price < 1 || (oldPrice !== null && (!Number.isInteger(oldPrice) || oldPrice < 1))) return error("Please enter valid product details");
    const values = { name, brand, category, image, price, oldPrice, description: String(body.description || ""), badge: body.badge ? String(body.badge) : null, inStock: body.inStock !== false };
    if (action === "create") {
      const [item] = await db.insert(products).values(values).returning();
      return NextResponse.json({ product: item });
    }
    const id = Number(body.id);
    if (!Number.isInteger(id)) return error("Invalid product ID");
    const [item] = await db.update(products).set(values).where(eq(products.id, id)).returning();
    return item ? NextResponse.json({ product: item }) : error("Product not found", 404);
  }
  if (action === "delete") {
    const id = Number(body.id);
    if (!Number.isInteger(id)) return error("Invalid product ID");
    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ success: true });
  }
  if (action === "placeOrder") {
    const productId = Number(body.productId);
    const quantity = Number(body.quantity);
    const customerName = String(body.customerName || "").trim().slice(0, 100);
    const phone = normalizeUaePhone(String(body.phone || "")) || "";
    const address = String(body.address || "").trim().slice(0, 500);
    const pincode = String(body.pincode || "").trim();
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 20 || customerName.length < 2 || !phone || !address || !isDubaiArea(pincode)) return error("Enter a menu item and valid customer delivery details.");
    const [product] = await db.select().from(products).where(eq(products.id, productId)).limit(1);
    if (!product || !product.inStock) return error("That menu item is no longer available.");
    const [customer] = await db.select({ id: customers.id }).from(customers).where(eq(customers.phone, phone)).limit(1);
    const subtotal = product.price * quantity;
    const total = subtotal + (subtotal >= FREE_DELIVERY_AED ? 0 : DELIVERY_FEE_AED);
    const [order] = await db.insert(orders).values({ customerId: customer?.id ?? null, customerName, phone, address, pincode, items: [{ id: product.id, name: product.name, price: product.price, quantity, image: product.image }], total }).returning({ id: orders.id });
    return NextResponse.json({ success: true, orderId: order.id, total, customerName });
  }
  if (action === "cateringStatus") {
    const id = Number(body.id);
    const status = String(body.status || "");
    if (!Number.isInteger(id) || !["New", "Contacted", "Confirmed", "Closed"].includes(status)) return error("Invalid catering update");
    await db.update(cateringRequests).set({ status }).where(eq(cateringRequests.id, id));
    return NextResponse.json({ success: true });
  }
  if (action === "orderStatus") {
    const id = Number(body.id);
    const status = String(body.status || "");
    if (!Number.isInteger(id) || !["New", "Processing", "Shipped", "Delivered", "Cancelled"].includes(status)) return error("Invalid order update");
    await db.update(orders).set({ status }).where(eq(orders.id, id));
    return NextResponse.json({ success: true });
  }
  return error("Unknown action");
}
