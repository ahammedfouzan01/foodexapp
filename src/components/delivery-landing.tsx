"use client";

import { useState } from "react";
import { ArrowRight, Clock3, Download, MapPin, Package, Search, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import { DUBAI_AREAS, isDubaiArea } from "@/lib/uae";

type Props = {
  pincode: string;
  onPincode: (value: string) => void;
  onLocation: (value: string) => void;
  search: string;
  onSearch: (value: string) => void;
  onSearchSubmit: () => void;
  onCategory: (category: string) => void;
  onDownload: () => void;
};

const services = [
  { eyebrow: "HOT & READY", title: "Food delivery", subtitle: "Good meals for every mood", category: "Ready to Eat", image: "/hero/slide-food.jpg", offer: "TASTE THE GOOD", tone: "meal" },
  { eyebrow: "PANTRY, SORTED", title: "Groceries & more", subtitle: "Everyday essentials, delivered", category: "Rice & Staples", image: "/hero/slide-meals.jpg", offer: "FRESH FINDS", tone: "grocery" },
  { eyebrow: "A LITTLE TREAT", title: "Sweet cravings", subtitle: "Snacks & treats you love", category: "Bakery & Sweets", image: "/hero/slide-pantry.webp", offer: "SO GOOD", tone: "treat" },
];

export default function DeliveryLanding({ pincode, onPincode, onLocation, search, onSearch, onSearchSubmit, onCategory, onDownload }: Props) {
  const [pinMessage, setPinMessage] = useState("");
  function saveLocation() { if (isDubaiArea(pincode)) { onLocation(pincode); setPinMessage(`Great! Delivering to ${pincode}`); } else { setPinMessage("Please choose a Dubai delivery area."); document.getElementById("delivery-pin")?.focus(); } }
  return <div className="delivery-landing">
    <section className="delivery-hero"><div className="delivery-orbit orbit-left"/><div className="delivery-orbit orbit-right"/><div className="delivery-food-photo delivery-food-left"><img src="/hero/slide-food.jpg" alt="Fresh, delicious food"/></div><div className="delivery-food-photo delivery-food-right"><img src="/hero/slide-meals.jpg" alt="A table full of food"/></div>
      <div className="delivery-hero-inner wrap"><div className="delivery-eyebrow"><span/> REAL TASTE, RIGHT TO YOUR DOOR <span/></div><h1>Good food. <em>Great days.</em><br/>Delivered to you.</h1><p>From your next favourite meal to all the little pantry essentials, foodex brings the good stuff straight to your doorstep.</p>
        <div className="delivery-search-bar"><div className="delivery-pin-field"><MapPin size={20}/><select id="delivery-pin" aria-label="Dubai delivery area" value={pincode} onChange={e => { onPincode(e.target.value); setPinMessage(""); }}><option value="">Choose Dubai area</option>{DUBAI_AREAS.map(area => <option key={area} value={area}>{area}</option>)}</select><button onClick={saveLocation} aria-label="Confirm Dubai delivery area"><ArrowRight size={17}/></button></div><div className="delivery-food-field"><Search size={20}/><input aria-label="Search for food" placeholder="Search for meals, snacks and more" value={search} onChange={e => onSearch(e.target.value)} onKeyDown={e => { if (e.key === "Enter") onSearchSubmit(); }}/><button onClick={onSearchSubmit}>Search <ArrowRight size={16}/></button></div></div>
        {pinMessage && <div className="delivery-pin-message" role="status">{pinMessage}</div>}
        <div className="delivery-hero-proof"><span><Clock3 size={15}/> Fresh finds, fast delivery</span><i/><span><ShieldCheck size={15}/> Trusted food, always</span><i/><span><Sparkles size={15}/> Made for your cravings</span></div><button className="delivery-download" onClick={onDownload}><Download size={16}/> Download the foodex app <ArrowRight size={15}/></button>
      </div>
    </section>
    <section className="delivery-services wrap" aria-label="Explore foodex services"><div className="delivery-service-heading"><span>YOUR CRAVINGS, COVERED</span><strong>What are you in the mood for?</strong></div><div className="delivery-service-grid">{services.map((service, index) => <button className={`delivery-service-card ${service.tone}`} key={service.category} onClick={() => onCategory(service.category)}><div className="delivery-service-copy"><span className="delivery-service-eyebrow">{service.eyebrow}</span><h2>{service.title}</h2><p>{service.subtitle}</p><span className="delivery-service-offer">{service.offer} <ArrowRight size={15}/></span></div><div className="delivery-service-image"><img src={service.image} alt=""/></div><span className="delivery-service-number">0{index + 1}</span></button>)}</div><div className="delivery-service-trust"><span><ShoppingBag size={17}/> One bag for all your favourites</span><span><Package size={17}/> Carefully packed, every time</span><span><ShieldCheck size={17}/> Secure checkout & easy tracking</span></div></section>
  </div>;
}
