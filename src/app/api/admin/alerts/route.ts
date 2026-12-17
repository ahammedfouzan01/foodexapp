import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, cateringRequests } from "@/db/schema";
import { gt, asc } from "drizzle-orm";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const afterOrder = Math.max(0, Number(url.searchParams.get("afterOrder")) || 0);
  const afterCatering = Math.max(0, Number(url.searchParams.get("afterCatering")) || 0);
  const [newOrders, newCatering] = await Promise.all([
    db.select({ id: orders.id, customerName: orders.customerName, total: orders.total, createdAt: orders.createdAt }).from(orders).where(gt(orders.id, afterOrder)).orderBy(asc(orders.id)).limit(30),
    db.select({ id: cateringRequests.id, name: cateringRequests.name, eventType: cateringRequests.eventType, createdAt: cateringRequests.createdAt }).from(cateringRequests).where(gt(cateringRequests.id, afterCatering)).orderBy(asc(cateringRequests.id)).limit(30),
  ]);
  return NextResponse.json({ orders: newOrders, catering: newCatering }, { headers: { "Cache-Control": "no-store" } });
}
