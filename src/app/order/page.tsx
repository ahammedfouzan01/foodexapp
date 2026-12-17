import Link from "next/link";
import { ArrowRight, Bike, ChefHat, ConciergeBell, Package, ShieldCheck, Sparkles, UtensilsCrossed } from "lucide-react";
import RestaurantHeader from "@/components/restaurant-header";

const choices = [
  { number: "01", label: "DELIVERY", title: "Track delivery", text: "See where your foodex order stands and find delivery information.", href: "/delivery", image: "/menu/biryani.jpg", icon: Bike, cta: "Delivery details" },
  { number: "02", label: "ORDER FOOD", title: "Explore the menu", text: "Find burgers, pizza, biryani and all your kitchen favourites.", href: "/menu", image: "/menu/featured-burger.jpg", icon: UtensilsCrossed, cta: "Order from the menu" },
  { number: "03", label: "CATERING", title: "Make it an occasion", text: "Planning an event? Tell our team what you have in mind.", href: "/catering", image: "/hero/slide-meals.jpg", icon: ConciergeBell, cta: "Plan catering" },
];

export default function OrderHubPage() {
  return <div className="order-hub-page"><RestaurantHeader/><main><section className="order-hub-hero"><div className="wrap"><span><Sparkles size={16}/> FOODEX RESTAURANTS & CATERING</span><h1>How can we make<br/><em>your day delicious?</em></h1><p>Choose the foodex experience that&apos;s right for you. Good food is just a click away.</p></div></section><section className="wrap order-hub-options" aria-label="Choose an ordering option">{choices.map(choice => { const Icon = choice.icon; return <Link href={choice.href} className="order-hub-card" key={choice.number}><div className="order-hub-card-image"><img src={choice.image} alt=""/><span>{choice.number}</span></div><div className="order-hub-card-body"><span className="order-hub-card-icon"><Icon size={24}/></span><small>{choice.label}</small><h2>{choice.title}</h2><p>{choice.text}</p><strong>{choice.cta} <ArrowRight size={17}/></strong></div></Link>; })}</section><section className="wrap order-hub-promise"><div><Package size={20}/><span>Carefully packed</span></div><div><ShieldCheck size={20}/><span>Secure ordering</span></div><div><ChefHat size={20}/><span>Made for good moments</span></div></section></main><footer className="menu-page-footer"><div className="wrap"><img src="/foodex-seal.svg" alt="Foodex logo"/><span>Foodex Restaurants & Catering · Real taste, real goodness.</span><Link href="/">Back to home <ArrowRight size={15}/></Link></div></footer></div>;
}
