import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customer-auth";
import { validateCoupon } from "@/lib/coupons";

export async function POST(request: Request) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "Please sign in to use an offer code." }, { status: 401 });
  try {
    const body = await request.json();
    const code = String(body.code || "").trim().slice(0, 30);
    const result = await validateCoupon(code, customer.id);
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ valid: true, code: result.code, percent: result.percent, message: `${result.percent}% off will be applied at checkout.` });
  } catch {
    return NextResponse.json({ error: "Could not check that code. Please try again." }, { status: 400 });
  }
}
