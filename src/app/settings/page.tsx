import { getProducts } from "@/lib/catalog";
import Storefront from "@/components/storefront";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  return <Storefront initialProducts={await getProducts()} accountPage initialPortalTab="settings" />;
}
