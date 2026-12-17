import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "foodex_admin";
const secret = () => process.env.ADMIN_PASSWORD || "";

function signature(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export async function isAdmin() {
  if (!secret()) return false;
  const value = (await cookies()).get(cookieName)?.value;
  if (!value) return false;
  const [expires, sig] = value.split(".");
  if (!expires || !sig || Number(expires) < Date.now()) return false;
  const expected = signature(expires);
  return sig.length === expected.length && timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export async function setAdminSession() {
  const expires = String(Date.now() + 7 * 24 * 60 * 60 * 1000);
  (await cookies()).set(cookieName, `${expires}.${signature(expires)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearAdminSession() {
  (await cookies()).delete(cookieName);
}
