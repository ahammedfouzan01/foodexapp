import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function validateCoupon(input: string, customerId: number): Promise<{ code: string; percent: number; error?: string }> {
  const code = input.trim().toUpperCase();
  if (code === "FOODEX15") return { code, percent: 15 };
  if (code === "FOODEX20") {
    const previousOrders = await db.select({ id: orders.id }).from(orders).where(eq(orders.customerId, customerId)).limit(1);
    return previousOrders.length
      ? { code, percent: 0, error: "FOODEX20 is for your first order only. Try FOODEX15 instead." }
      : { code, percent: 20 };
  }
  return { code, percent: 0, error: "That code isn't valid. Try FOODEX15 or FOODEX20." };
}
