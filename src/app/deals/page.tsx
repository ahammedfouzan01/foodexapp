import FoodDirectory from "@/components/food-directory";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function DealsPage() {
  return <FoodDirectory products={await getProducts()} mode="deals" />;
}
