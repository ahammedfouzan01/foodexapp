import { getProducts } from "@/lib/catalog";
import Storefront from "@/components/storefront";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const products = await getProducts();
  return <Storefront initialProducts={products} adminOnly />;
}
