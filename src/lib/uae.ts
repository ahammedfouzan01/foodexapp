export const DUBAI_AREAS = ["Downtown Dubai", "Dubai Marina", "Business Bay", "Jumeirah", "Deira", "Bur Dubai", "Al Barsha", "Jumeirah Lake Towers", "Dubai Silicon Oasis", "Mirdif", "Jumeirah Village Circle", "Palm Jumeirah"] as const;
export const FREE_DELIVERY_AED = 99;
export const DELIVERY_FEE_AED = 10;
export const formatAED = (amount: number) => `AED ${amount.toLocaleString("en-AE")}`;
export const isDubaiArea = (area: string) => DUBAI_AREAS.includes(area as typeof DUBAI_AREAS[number]);
export function normalizeUaePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("971")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return /^5\d{8}$/.test(digits) ? digits : null;
}
export const displayUaePhone = (phone: string) => phone.length === 9 ? `+971 ${phone.slice(0, 2)} ${phone.slice(2, 5)} ${phone.slice(5)}` : phone;
