import { notFound } from "next/navigation";
import { getProducts } from "@/lib/catalog";
import MenuCollection from "@/components/menu-collection";

export const dynamic = "force-dynamic";

const menuCategories: Record<string, string> = { burgers: "Burgers", pizza: "Pizza", biryani: "Biryani & Rice", "ready-to-eat": "Ready to Eat", breakfast: "Breakfast & Cereals", snacks: "Snacks & Nut Butters", rice: "Rice & Staples", spices: "Spices & Condiments", bakery: "Bakery & Sweets", pantry: "Natural Pantry", beverages: "Beverages" };

export default async function MenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = menuCategories[slug];
  if (!category) notFound();
  const allProducts = await getProducts();
  return <MenuCollection slug={slug} items={allProducts.filter(item => item.category === category)} />;
}
