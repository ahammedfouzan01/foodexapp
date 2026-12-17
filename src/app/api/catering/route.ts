import { NextResponse } from "next/server";
import { db } from "@/db";
import { cateringRequests } from "@/db/schema";
import { getCustomer } from "@/lib/customer-auth";
import { normalizeUaePhone } from "@/lib/uae";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim().slice(0, 100);
    const phone = normalizeUaePhone(String(body.phone || "")) || "";
    const email = String(body.email || "").trim().slice(0, 200);
    const eventType = String(body.eventType || "").trim().slice(0, 60);
    const eventDate = String(body.eventDate || "").trim();
    const guests = Number(body.guests);
    const notes = String(body.notes || "").trim().slice(0, 2000);
    if (name.length < 2 || !phone || !["Family gathering", "Wedding", "Corporate event", "Birthday", "Other"].includes(eventType) || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || !Number.isInteger(guests) || guests < 1 || guests > 10000 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
      return NextResponse.json({ error: "Please complete your contact and event details." }, { status: 400 });
    }
    if (eventDate < new Date().toISOString().slice(0, 10)) return NextResponse.json({ error: "Please choose a future event date." }, { status: 400 });
    const customer = await getCustomer();
    const [saved] = await db.insert(cateringRequests).values({ customerId: customer?.id ?? null, name, phone, email: email || null, eventType, eventDate, guests, notes }).returning({ id: cateringRequests.id });
    return NextResponse.json({ success: true, requestId: saved.id });
  } catch {
    return NextResponse.json({ error: "Unable to send your catering request. Please try again." }, { status: 500 });
  }
}
