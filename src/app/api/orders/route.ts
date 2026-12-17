import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, products } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { getCustomer } from "@/lib/customer-auth";
import { DELIVERY_FEE_AED, FREE_DELIVERY_AED, isDubaiArea, normalizeUaePhone } from "@/lib/uae";
import { validateCoupon } from "@/lib/coupons";

type CartInput = { id: number; quantity: number };

export async function POST(request: Request) {
  try {
    const customer = await getCustomer();
    if (!customer) return NextResponse.json({ error: "Please sign in to place and track your order." }, { status: 401 });
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const phone = normalizeUaePhone(String(body.phone || "")) || "";
    const email = String(body.email || "").trim();
    const address = String(body.address || "").trim();
    const pincode = String(body.pincode || "").trim();
    const cart: CartInput[] = Array.isArray(body.items) ? body.items : [];
    if (!customerName || !phone || !address || !isDubaiArea(pincode) || !cart.length || cart.length > 50) {
      return NextResponse.json({ error: "Please complete all delivery details and add items to your bag." }, { status: 400 });
    }
    if (cart.some(item => !Number.isInteger(item.id) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)) {
      return NextResponse.json({ error: "Invalid cart items" }, { status: 400 });
    }
    const ids = [...new Set(cart.map(item => item.id))];
    const found = await db.select().from(products).where(inArray(products.id, ids));
    if (found.length !== ids.length || found.some(item => !item.inStock)) return NextResponse.json({ error: "Some items are no longer available." }, { status: 400 });
    const items = cart.map(item => {
      const product = found.find(p => p.id === item.id)!;
      return { id: product.id, name: product.name, price: product.price, quantity: item.quantity, image: product.image };
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const coupon = String(body.coupon || "").trim().toUpperCase();
    const offer = coupon ? await validateCoupon(coupon, customer.id) : null;
    if (offer?.error) return NextResponse.json({ error: offer.error }, { status: 400 });
    const discount = offer ? Math.round(subtotal * offer.percent / 100) : 0;
    const total = subtotal - discount + (subtotal >= FREE_DELIVERY_AED ? 0 : DELIVERY_FEE_AED);
    const [order] = await db.insert(orders).values({ customerId: customer.id, customerName, phone, email, address, pincode, items, total }).returning({ id: orders.id });
    return NextResponse.json({ success: true, orderId: order.id, total, discount });
  } catch {
    return NextResponse.json({ error: "Unable to place your order. Please try again." }, { status: 500 });
  }
}
