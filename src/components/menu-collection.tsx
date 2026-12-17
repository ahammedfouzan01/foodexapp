"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RestaurantHeader from "@/components/restaurant-header";
import { ArrowLeft, ArrowRight, Bike, Check, Clock3, Plus, ShoppingBag, Star } from "lucide-react";
import type { InferSelectModel } from "drizzle-orm";
import type { products } from "@/db/schema";

type Product = InferSelectModel<typeof products>;
type CartItem = { id: number; quantity: number };

const collections = [
  { slug: "burgers", category: "Burgers", title: "Burgers worth craving.", subtitle: "Juicy, satisfying and made for those one-more-bite moments.", image: "/menu/burger.jpg", kicker: "THE BURGER EDIT" },
  { slug: "pizza", category: "Pizza", title: "A slice of happy.", subtitle: "Fresh from the oven and made for sharing—or keeping all to yourself.", image: "/menu/pizza.jpg", kicker: "THE PIZZA EDIT" },
  { slug: "biryani", category: "Biryani & Rice", title: "Comfort in every grain.", subtitle: "Fragrant, full of flavour and worth slowing down for.", image: "/menu/biryani.jpg", kicker: "THE BIRYANI EDIT" },
  { slug: "ready-to-eat", category: "Ready to Eat", title: "Dinner is sorted.", subtitle: "Freshly prepared favourites for every kind of appetite.", image: "/hero/slide-food.jpg", kicker: "READY WHEN YOU ARE" },
  { slug: "breakfast", category: "Breakfast & Cereals", title: "A brighter start to your day.", subtitle: "Feel-good breakfast favourites, made for the morning rush.", image: "/hero/slide-pantry.webp", kicker: "MORNING FAVOURITES" },
  { slug: "snacks", category: "Snacks & Nut Butters", title: "A little something good.", subtitle: "The crunchy, creamy and delicious in-between moments.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=85", kicker: "SNACK TIME" },
  { slug: "rice", category: "Rice & Staples", title: "Goodness, every day.", subtitle: "Pantry staples that make every meal feel like home.", image: "/menu/biryani.jpg", kicker: "PANTRY ESSENTIALS" },
  { slug: "spices", category: "Spices & Condiments", title: "Bring on the flavour.", subtitle: "Aromatic spices and condiments for memorable meals.", image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=85", kicker: "THE FLAVOUR EDIT" },
  { slug: "bakery", category: "Bakery & Sweets", title: "Something sweet is calling.", subtitle: "Little treats made for the moments you want to savour.", image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85", kicker: "THE SWEET EDIT" },
  { slug: "pantry", category: "Natural Pantry", title: "The good pantry edit.", subtitle: "Feel-good essentials to keep your kitchen stocked.", image: "/hero/slide-pantry.webp", kicker: "NATURAL PANTRY" },
  { slug: "beverages", category: "Beverages", title: "Sip on something good.", subtitle: "Refreshing drinks for every part of your day.", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85", kicker: "THE DRINKS EDIT" },
];

export default function MenuCollection({ slug, items }: { slug: string; items: Product[] }) {
  const collection = collections.find(item => item.slug === slug)!;
  const [cartCount, setCartCount] = useState(0);
  const [added, setAdded] = useState<string | null>(null);
  useEffect(() => { try { setCartCount((JSON.parse(localStorage.getItem("foodex_cart") || "[]") as CartItem[]).reduce((sum, item) => sum + item.quantity, 0)); } catch { /* start with an empty bag */ } }, []);
  useEffect(() => { if (added) { const timer = setTimeout(() => setAdded(null), 3000); return () => clearTimeout(timer); } }, [added]);
  function addToBag(product: Product) {
    let cart: CartItem[] = [];
    try { cart = JSON.parse(localStorage.getItem("foodex_cart") || "[]"); } catch { /* start a fresh cart */ }
    const existing = cart.find(item => item.id === product.id);
    if (existing) existing.quantity = Math.min(20, existing.quantity + 1);
    else cart.push({ id: product.id, quantity: 1 });
    localStorage.setItem("foodex_cart", JSON.stringify(cart));
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    setAdded(product.name);
  }
  return <div className="menu-page"><RestaurantHeader cartCount={cartCount}/>
    <main><section className="menu-page-hero"><div className="wrap menu-page-hero-inner"><div className="menu-page-copy"><Link href="/" className="menu-back"><ArrowLeft size={15}/> BACK TO FOODEX</Link><span className="menu-page-kicker">{collection.kicker}</span><h1>{collection.title}</h1><p>{collection.subtitle}</p><div className="menu-page-perks"><span><Clock3 size={16}/> Made fresh</span><span><Bike size={16}/> Delivered with care</span></div><a href="#menu-items" className="menu-page-cta">Explore the menu <ArrowRight size={17}/></a></div><div className="menu-page-hero-image"><img src={collection.image} alt={collection.category}/><div className="menu-page-image-badge"><span>★★★★★</span><strong>Made for food lovers</strong></div></div></div></section>
      <section id="menu-items" className="wrap menu-items"><div className="menu-items-title"><div><span>GOOD FOOD STARTS HERE</span><h2>Choose your favourite<span>.</span></h2><p>{items.length} delicious {items.length === 1 ? "pick" : "picks"} to explore</p></div><Link href="/?cart=1"><ShoppingBag size={17}/> View bag ({cartCount})</Link></div><div className="menu-items-grid">{items.map(product => <article className="menu-item-card" key={product.id}><div className="menu-item-image"><img src={product.image} alt={product.name}/>{product.badge && <span>{product.badge}</span>}</div><div className="menu-item-info"><span>{product.brand}</span><h3>{product.name}</h3><p>{product.description}</p><div className="menu-item-rating"><Star size={14} fill="currentColor"/> {product.rating}.0 <small>Foodex favourite</small></div><div className="menu-item-bottom"><div><strong>AED {product.price.toLocaleString("en-AE")}</strong>{product.oldPrice && <del>AED {product.oldPrice.toLocaleString("en-AE")}</del>}</div><button disabled={!product.inStock} onClick={() => addToBag(product)}><Plus size={17}/> {product.inStock ? "Add to bag" : "Sold out"}</button></div></div></article>)}</div><div className="menu-more"><p>Still in the mood for something else?</p><Link href="/">Explore all foodex finds <ArrowRight size={16}/></Link></div></section></main>
    <footer className="menu-page-footer"><div className="wrap"><span className="menu-page-logo">foodex<span>.</span></span><span>Real taste. Real goodness. Delivered to you.</span><Link href="/">Back to home <ArrowRight size={15}/></Link></div></footer>
    {added && <div className="menu-added-toast"><Check size={17}/><span>{added} added to your bag</span><Link href="/?cart=1">View bag <ArrowRight size={14}/></Link></div>}
  </div>;
}
