"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, Heart, Package, Smartphone } from "lucide-react";
import RestaurantHeader from "@/components/restaurant-header";
import AppInstallModal from "@/components/app-install-modal";

export default function AppLanding() {
  const [open, setOpen] = useState(true);
  return <div className="app-route"><RestaurantHeader/><main><section className="wrap app-route-hero"><div><span>FOODEX ON YOUR HOME SCREEN</span><h1>Your favourite food.<br/><em>One tap away.</em></h1><p>Get the foodex web app for a faster way to discover the menu, save favourites and follow your orders.</p><button onClick={() => setOpen(true)}><Download size={18}/> Download foodex app <ArrowRight size={18}/></button><small>No app-store download needed. Install directly from your browser.</small></div><div className="app-route-art"><img src="/foodex-seal.svg" alt="Foodex restaurant app logo"/><span>REAL TASTE, ANYWHERE</span></div></section><section className="wrap app-route-features"><div><Smartphone size={26}/><h2>Made for your phone</h2><p>Foodex feels right at home on your device.</p></div><div><Package size={26}/><h2>Your orders, together</h2><p>Check your latest order in one place.</p></div><div><Heart size={26}/><h2>Save your favourites</h2><p>Come back to the food you love.</p></div></section><div className="wrap app-route-back"><Link href="/">Explore foodex <ArrowRight size={16}/></Link></div></main><AppInstallModal open={open} onClose={() => setOpen(false)}/></div>;
}
