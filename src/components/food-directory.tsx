"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Search, ShoppingBag, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import RestaurantHeader from "@/components/restaurant-header";
import { categories } from "@/lib/categories";
import type { InferSelectModel } from "drizzle-orm";
import type { products } from "@/db/schema";

type Product = InferSelectModel<typeof products>;
type Mode = "shop" | "search" | "deals" | "menu";
type CartItem = { id: number; quantity: number };
const menuLinks = [
  { name: "Burgers", image: "/menu/burger.jpg", href: "/menu/burgers" },
  { name: "Pizza", image: "/menu/pizza.jpg", href: "/menu/pizza" },
  { name: "Biryani & Rice", image: "/menu/biryani.jpg", href: "/menu/biryani" },
  ...categories.map(category => ({ name: category.name, image: category.image, href: `/menu/${category.name.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}` })),
];
const categorySlug: Record<string, string> = { "Ready to Eat": "ready-to-eat", "Breakfast & Cereals": "breakfast", "Snacks & Nut Butters": "snacks", "Rice & Staples": "rice", "Spices & Condiments": "spices", "Bakery & Sweets": "bakery", "Natural Pantry": "pantry", Beverages: "beverages" };

export default function FoodDirectory({ products, mode, initialQuery = "" }: { products: Product[]; mode: Mode; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [cartCount, setCartCount] = useState(0);
  const [added, setAdded] = useState("");
  useEffect(() => { try { setCartCount((JSON.parse(localStorage.getItem("foodex_cart") || "[]") as CartItem[]).reduce((sum, item) => sum + item.quantity, 0)); } catch { /* empty bag */ } }, []);
  useEffect(() => { if (added) { const timer = setTimeout(() => setAdded(""), 2900); return () => clearTimeout(timer); } }, [added]);
  const filtered = useMemo(() => {
    let results = products.filter(product => product.inStock && (mode !== "deals" || (product.oldPrice !== null && product.oldPrice > product.price)) && (category === "All" || product.category === category) && (!query.trim() || `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(query.toLowerCase().trim())));
    if (sort === "low") results = [...results].sort((a, b) => a.price - b.price);
    if (sort === "high") results = [...results].sort((a, b) => b.price - a.price);
    if (sort === "new") results = [...results].sort((a, b) => b.id - a.id);
    return results;
  }, [products, mode, category, query, sort]);
  function addToBag(product: Product) {
    let cart: CartItem[] = [];
    try { cart = JSON.parse(localStorage.getItem("foodex_cart") || "[]"); } catch { /* start fresh */ }
    const current = cart.find(item => item.id === product.id);
    if (current) current.quantity = Math.min(20, current.quantity + 1);
    else cart.push({ id: product.id, quantity: 1 });
    localStorage.setItem("foodex_cart", JSON.stringify(cart));
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    setAdded(product.name);
  }
  const heading = mode === "search" ? "Find something delicious." : mode === "deals" ? "Good food. Great deals." : mode === "menu" ? "Explore the food menu." : "The foodex shop.";
  const subheading = mode === "search" ? "Search our kitchen and pantry for your next favourite." : mode === "deals" ? "A little extra goodness, for a little less." : mode === "menu" ? "From comfort food to pantry favourites, it’s all here." : "Real food, pantry staples and everything in between.";
  return <div className="directory-page"><RestaurantHeader cartCount={cartCount}/><main><section className="directory-hero"><div className="wrap"><span className="directory-eyebrow"><Sparkles size={16}/> FOODEX RESTAURANTS & CATERING</span><h1>{heading}</h1><p>{subheading}</p><div className="directory-hero-actions"><a href="#food-directory-items">Browse {mode === "deals" ? "deals" : "food"} <ArrowRight size={17}/></a><Link href="/cart"><ShoppingBag size={17}/> Your bag ({cartCount})</Link></div><img src="/foodex-seal.svg" alt="Foodex restaurant seal"/></div></section>
      {mode === "menu" && <section className="wrap directory-categories"><div><span>WHAT ARE YOU CRAVING?</span><h2>Choose your kind of good.</h2></div><div className="directory-category-grid">{menuLinks.map(item => <Link href={categorySlug[item.name] ? `/menu/${categorySlug[item.name]}` : item.href} key={item.name}><img src={item.image} alt=""/><strong>{item.name}</strong><ArrowRight size={15}/></Link>)}</div></section>}
      <section className="wrap directory-results" id="food-directory-items"><div className="directory-results-heading"><div><span>{mode === "deals" ? "THE GOOD DEALS" : "HANDPICKED FOR YOU"}</span><h2>{query ? `Results for “${query}”` : mode === "deals" ? "Offers worth a look." : "Fresh finds from foodex."}</h2><p>{filtered.length} {filtered.length === 1 ? "item" : "items"} ready to explore</p></div><Link href="/cart">View your bag <ArrowRight size={17}/></Link></div><div className="directory-toolbar"><label className="directory-search"><Search size={18}/><input aria-label="Search the menu" placeholder="Search dishes, brands, or categories" value={query} onChange={e => { setQuery(e.target.value); if (mode === "search") window.history.replaceState(null, "", e.target.value ? `/search?q=${encodeURIComponent(e.target.value)}` : "/search"); }}/></label><label><SlidersHorizontal size={17}/><select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}><option value="All">All categories</option>{[...new Set(products.map(product => product.category))].sort().map(value => <option key={value}>{value}</option>)}</select></label><label><select aria-label="Sort items" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="new">Newest first</option></select></label></div>{filtered.length ? <div className="directory-products">{filtered.map(product => <article key={product.id}><div className="directory-product-image"><img src={product.image} alt={product.name}/>{product.badge && <span>{product.badge}</span>}</div><div className="directory-product-info"><small>{product.brand} · {product.category}</small><h3>{product.name}</h3><p>{product.description}</p><span className="directory-rating"><Star size={14} fill="currentColor"/> {product.rating}.0</span><div><strong>AED {product.price.toLocaleString("en-AE")}</strong>{product.oldPrice && <del>AED {product.oldPrice.toLocaleString("en-AE")}</del>}<button onClick={() => addToBag(product)}>Add <span>+</span></button></div></div></article>)}</div> : <div className="directory-empty"><Search size={32}/><h3>No food found</h3><p>Try a different search or category.</p><button onClick={() => { setQuery(""); setCategory("All"); }}>See everything</button></div>}</section></main><footer className="menu-page-footer"><div className="wrap"><img src="/foodex-seal.svg" alt="Foodex restaurant logo"/><span>Foodex Restaurants & Catering · Real taste, real goodness.</span><Link href="/">Back to home <ArrowRight size={15}/></Link></div></footer>{added && <div className="menu-added-toast"><Check size={17}/>{added} added <Link href="/cart">View bag <ArrowRight size={14}/></Link></div>}</div>;
}
