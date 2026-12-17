import { db } from "@/db";
import { products } from "@/db/schema";
import { asc, count, eq, inArray } from "drizzle-orm";

const starterProducts = [
  { name: "Kerala Banana Chips", brand: "Foodex Kitchen", category: "Snacks & Nut Butters", description: "Crispy, golden and perfectly salted • 200 g", image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=800&q=85", price: 18, oldPrice: 24, rating: 5, badge: "BESTSELLER" },
  { name: "Classic Granola Bowl Mix", brand: "Foodex Pantry", category: "Breakfast & Cereals", description: "Toasted oats, nuts and dried fruit • 400 g", image: "https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=800&q=85", price: 32, oldPrice: 39, rating: 5, badge: "MORNING FAVOURITE" },
  { name: "Natural Crunchy Peanut Butter", brand: "Pintola", category: "Snacks & Nut Butters", description: "No added sugar, just roasted peanuts • 1 kg", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=85", price: 29, oldPrice: 37, rating: 5, badge: "CLEAN EATING" },
  { name: "Raw Forest Honey", brand: "Foodex Naturals", category: "Natural Pantry", description: "Pure golden sweetness • 500 g", image: "https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=800&q=85", price: 35, oldPrice: 44, rating: 5, badge: "NATURAL" },
  { name: "Premium Mixed Nuts", brand: "Happilo", category: "Snacks & Nut Butters", description: "Almonds, cashews and more • 400 g", image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=85", price: 39, oldPrice: 49, rating: 4, badge: "POPULAR" },
  { name: "Cold Pressed Coconut Oil", brand: "Foodex Naturals", category: "Natural Pantry", description: "Pure virgin coconut oil • 500 ml", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=85", price: 27, oldPrice: 34, rating: 5, badge: "PURE" },
  { name: "Dark Chocolate Breakfast Oats", brand: "Yogabar", category: "Breakfast & Cereals", description: "A delicious start to the day • 1 kg", image: "https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?auto=format&fit=crop&w=800&q=85", price: 32, oldPrice: 39, rating: 4, badge: "NEW" },
  { name: "Fresh Garden Salad Bowl", brand: "Foodex Kitchen", category: "Ready to Eat", description: "Colourful, crisp and ready to enjoy", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85", price: 24, oldPrice: 29, rating: 5, badge: "FRESH PICK" },
  { name: "Homestyle Veggie Meal", brand: "Foodex Kitchen", category: "Ready to Eat", description: "A wholesome, comforting lunch in a bowl", image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=85", price: 32, oldPrice: 39, rating: 5, badge: "LUNCH FAVOURITE" },
  { name: "Traditional Kerala Matta Rice", brand: "Foodex Staples", category: "Rice & Staples", description: "Nutty, wholesome red rice • 1 kg", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=85", price: 16, oldPrice: 21, rating: 5, badge: "LOCAL FAVOURITE" },
  { name: "Fragrant Basmati Rice", brand: "Foodex Staples", category: "Rice & Staples", description: "Long-grain rice for memorable meals • 1 kg", image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=85", price: 22, oldPrice: 28, rating: 4, badge: null },
  { name: "Kerala Spice Blend", brand: "Foodex Kitchen", category: "Spices & Condiments", description: "Warm, aromatic everyday masala • 100 g", image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=85", price: 15, oldPrice: 19, rating: 5, badge: "FULL OF FLAVOUR" },
  { name: "Homemade Mango Pickle", brand: "Foodex Kitchen", category: "Spices & Condiments", description: "Tangy, spicy and made for every meal • 250 g", image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=85", price: 17, oldPrice: 21, rating: 4, badge: null },
  { name: "Chocolate Brownie Bites", brand: "Foodex Bakery", category: "Bakery & Sweets", description: "Rich little bites of happiness • 6 pieces", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=85", price: 25, oldPrice: 31, rating: 5, badge: "SWEET TREAT" },
  { name: "Greek Yogurt & Berry Cup", brand: "Foodex Bakery", category: "Bakery & Sweets", description: "Creamy, fruity and oh-so-good • 200 g", image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=85", price: 19, oldPrice: 24, rating: 4, badge: "FRESH" },
  { name: "Refreshing Citrus Cooler", brand: "Foodex Drinks", category: "Beverages", description: "A bright, refreshing sip • 250 ml", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=85", price: 13, oldPrice: 17, rating: 5, badge: "COOL PICK" },
];

const menuProducts = [
  { name: "Foodex Classic Cheeseburger", brand: "Foodex Kitchen", category: "Burgers", description: "Juicy patty, melted cheese, crisp lettuce and our house sauce", image: "/menu/burger.jpg", price: 29, oldPrice: 35, rating: 5, badge: "BESTSELLER" },
  { name: "Smoky Double Burger", brand: "Foodex Kitchen", category: "Burgers", description: "Double the goodness with smoky sauce and golden cheese", image: "/menu/burger-alt.jpg", price: 38, oldPrice: 45, rating: 5, badge: "FAN FAVOURITE" },
  { name: "Classic Margherita Pizza", brand: "Foodex Kitchen", category: "Pizza", description: "Fresh basil, tomato and bubbling mozzarella on a crisp crust", image: "/menu/pizza.jpg", price: 35, oldPrice: 43, rating: 5, badge: "HOT & FRESH" },
  { name: "Garden Fresh Pizza", brand: "Foodex Kitchen", category: "Pizza", description: "Colourful vegetables and cheese, baked until golden", image: "/menu/pizza-alt.jpg", price: 39, oldPrice: 47, rating: 4, badge: "VEG PICK" },
  { name: "Chicken Dum Biryani", brand: "Foodex Kitchen", category: "Biryani & Rice", description: "Aromatic basmati rice, tender chicken and warming spices", image: "/menu/biryani.jpg", price: 33, oldPrice: 40, rating: 5, badge: "MOST LOVED" },
  { name: "Spiced Biryani Bowl", brand: "Foodex Kitchen", category: "Biryani & Rice", description: "A hearty bowl of fragrant rice and richly layered flavour", image: "/menu/biryani-alt.jpg", price: 30, oldPrice: 36, rating: 5, badge: "LOCAL FAVOURITE" },
];

const oldStarterNames = ["Biozyme Performance Whey Protein", "Micronised Creatine Monohydrate", "Natural Peanut Butter Crunchy", "Dark Chocolate Protein Oats", "Raw Forest Honey", "Premium Mixed Nuts", "Cold Pressed Coconut Oil", "Ashwagandha Wellness Capsules", "Rubber Hex Dumbbell Pair", "Stainless Steel Protein Shaker", "Electrolyte Hydration Tablets", "High Protein Granola"];

function fallbackProducts(): (typeof products.$inferSelect)[] {
  const createdAt = new Date();
  return [...starterProducts, ...menuProducts].map((product, index) => ({ ...product, id: index + 1, inStock: true, createdAt }));
}

export async function getProducts() {
  if (!process.env.DATABASE_URL) return fallbackProducts();
  const [{ total }] = await db.select({ total: count() }).from(products);
  if (total === 0) {
    await db.insert(products).values([...starterProducts, ...menuProducts]);
  } else {
    const migrated = await db.select({ id: products.id }).from(products).where(eq(products.name, "Kerala Banana Chips")).limit(1);
    if (!migrated.length) {
      const legacy = await db.select({ id: products.id }).from(products).where(eq(products.name, "Biozyme Performance Whey Protein")).limit(1);
      if (legacy.length) {
        await db.delete(products).where(inArray(products.name, oldStarterNames));
        await db.insert(products).values(starterProducts);
      }
    }
  }
  const hasMenu = await db.select({ id: products.id }).from(products).where(eq(products.name, "Foodex Classic Cheeseburger")).limit(1);
  if (!hasMenu.length) await db.insert(products).values(menuProducts);
  return db.select().from(products).orderBy(asc(products.id));
}
