"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Heart, Menu, Moon, Search, ShoppingBag, Sparkles, Sun, UserRound, UtensilsCrossed } from "lucide-react";

type Props = { cartCount?: number; customerName?: string | null; theme?: "light" | "dark"; onToggleTheme?: () => void };

const links = [
  { href: "/shop", label: "All Products" },
  { href: "/menu/ready-to-eat", label: "Ready to Eat" },
  { href: "/menu/breakfast", label: "Breakfast" },
  { href: "/menu/snacks", label: "Snacks & Nut Butters" },
  { href: "/menu/rice", label: "Rice & Staples" },
  { href: "/menu/spices", label: "Spices" },
];

export default function RestaurantHeader({ cartCount, customerName, theme, onToggleTheme }: Props) {
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [localCount, setLocalCount] = useState(0);
  const [localName, setLocalName] = useState<string | null>(null);
  const [localTheme, setLocalTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    try { setLocalCount((JSON.parse(localStorage.getItem("foodex_cart") || "[]") as { quantity: number }[]).reduce((sum, item) => sum + item.quantity, 0)); } catch { /* empty bag */ }
    const saved = localStorage.getItem("foodex_theme") === "dark" ? "dark" : "light";
    setLocalTheme(saved);
    document.documentElement.dataset.theme = saved;
    fetch("/api/customer").then(r => r.ok ? r.json() : null).then(data => { if (data?.customer?.name) setLocalName(data.customer.name); }).catch(() => {});
  }, []);
  const currentTheme = theme ?? localTheme;
  const name = customerName ?? localName;
  const count = cartCount ?? localCount;
  function toggleTheme() {
    if (onToggleTheme) onToggleTheme();
    else { const next = currentTheme === "light" ? "dark" : "light"; setLocalTheme(next); localStorage.setItem("foodex_theme", next); document.documentElement.dataset.theme = next; }
  }
  function submitSearch(event: React.FormEvent) { event.preventDefault(); window.location.href = query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search"; }
  return <header className="official-header"><div className="official-announcement"><div className="wrap"><span><Sparkles size={14}/> Good things are on their way.</span><strong>FREE DUBAI DELIVERY ON ORDERS ABOVE AED 99 <i>✦</i> USE CODE <b>FOODEX15</b> FOR 15% OFF</strong><span>Real taste. Real goodness. <span aria-hidden="true">→</span></span></div></div>
    <div className="official-header-main wrap"><Link href="/" className="official-brand" aria-label="Foodex home"><img className="official-brand-seal" src="/foodex-seal.svg" alt=""/><img className="official-brand-wordmark" src="/foodex-wordmark.svg" alt="foodex — Real taste, real goodness"/></Link><form className="official-search" onSubmit={submitSearch}><Search size={20}/><input aria-label="Search foodex" placeholder="Search for meals, snacks, rice, spices..." value={query} onChange={e => setQuery(e.target.value)}/><button type="submit">Search</button></form><div className="official-actions"><button className="official-theme" onClick={toggleTheme} title={currentTheme === "light" ? "Dark mode" : "Light mode"} aria-label="Toggle theme">{currentTheme === "light" ? <Moon size={20}/> : <Sun size={20}/>}</button><Link href="/account" className="official-action"><UserRound size={22}/><span>{name ? name.split(" ")[0] : "Sign in"}</span></Link><Link href="/order" className="official-action official-order-action"><UtensilsCrossed size={22}/><span>Order</span></Link><Link href="/wishlist" className="official-action official-wishlist"><Heart size={22}/><span>Wishlist</span></Link><Link href="/cart" className="official-action official-bag"><ShoppingBag size={22}/><span>My Bag</span><b>{count}</b></Link></div><button className="official-mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu" aria-expanded={mobileOpen}><Menu size={22}/></button></div>
    <nav className={`official-navigation ${mobileOpen ? "is-open" : ""}`} aria-label="Foodex navigation"><div className="wrap official-nav-inner"><Link className="official-menu-link" href="/menu"><Menu size={17}/> Food menu <span>⌄</span></Link><Link className="official-nav-order" href="/order"><UtensilsCrossed size={15}/> Order</Link>{links.map(link => <Link href={link.href} key={link.href}>{link.label}</Link>)}<Link className="official-nav-deals" href="/deals"><Sparkles size={15}/> Today&apos;s Deals</Link><Link className="official-nav-app" href="/app"><Download size={15}/> Download app</Link><Link className="official-nav-kitchen" href="/restaurant">Our Kitchen</Link></div></nav>
  </header>;
}
