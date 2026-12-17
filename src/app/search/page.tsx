import FoodDirectory from "@/components/food-directory";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <FoodDirectory products={await getProducts()} mode="search" initialQuery={q || ""} />;
}
