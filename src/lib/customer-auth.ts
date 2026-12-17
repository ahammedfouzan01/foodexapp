import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { eq } from "drizzle-orm";

const cookieName = "foodex_customer";
const secret = () => process.env.CUSTOMER_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

export async function hashPassword(password: string, salt = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("hex")) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 180000, hash: "SHA-256" }, key, 256);
  return `${salt}:${Buffer.from(bits).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const salt = stored.split(":")[0];
  if (!salt) return false;
  const hashed = await hashPassword(password, salt);
  const a = Buffer.from(hashed); const b = Buffer.from(stored);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function setCustomerSession(id: number) {
  if (!secret()) throw new Error("Customer session secret is not configured");
  const payload = `${id}.${Date.now() + 30 * 86400000}`;
  (await cookies()).set(cookieName, `${payload}.${sign(payload)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 30 * 86400 });
}

export async function getCustomer() {
  if (!secret()) return null;
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return null;
  const [id, expires, sig] = value.split(".");
  const payload = `${id}.${expires}`;
  const expected = sign(payload);
  if (!Number.isInteger(Number(id)) || Number(expires) < Date.now() || !sig || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const [customer] = await db.select().from(customers).where(eq(customers.id, Number(id))).limit(1);
  return customer || null;
}

export async function clearCustomerSession() { (await cookies()).delete(cookieName); }
