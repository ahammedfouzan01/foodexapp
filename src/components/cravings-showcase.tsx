import Link from "next/link";
import { ArrowRight, Bike, BadgePercent, Clock3, Flame, Star } from "lucide-react";

const cravings = [
  { title: "Burgers", image: "/menu/burger.jpg", href: "/menu/burgers" },
  { title: "Pizza", image: "/menu/pizza.jpg", href: "/menu/pizza" },
  { title: "Biryani & Rice", image: "/menu/biryani.jpg", href: "/menu/biryani" },
];

const offers = [
  { title: "FREE DELIVERY", description: "On all orders above AED 99", href: "/offers/free-delivery", tone: "red", icon: Bike },
  { title: "20% OFF", description: "On your first order — code FOODEX20", href: "/offers/first-order", tone: "dark", icon: BadgePercent },
  { title: "30 MIN PREP", description: "Our goal: freshly prepared kitchen favourites", href: "/offers/30-minute-promise", tone: "gold", icon: Clock3 },
];

export default function CravingsShowcase() {
  return <section className="cravings-showcase wrap" aria-label="Explore food and offers">
    <div className="cravings-feature"><div className="cravings-feature-head"><span>THE FOOD YOU LOVE</span><span>FRESHLY MADE<br/>WITH LOVE</span></div><Link href="/menu/burgers" className="cravings-burger-frame" aria-label="Browse Foodex burgers"><img src="/menu/featured-burger.jpg" alt="Juicy Foodex cheeseburger with melted cheese"/><div className="cravings-rating"><span>★★★★★</span><strong>Loved by foodies</strong></div></Link><div className="cravings-delivery-badge"><span><Bike size={22}/></span><div><strong>Hot & Fast Delivery</strong><small>Free above AED 99</small></div></div><div className="cravings-feature-foot">A little joy in every bite <span>✳</span></div></div>
    <div className="cravings-center"><div className="cravings-cuisine"><span className="cravings-eyebrow">TAKE YOUR PICK</span><h2>What&apos;s on your mind?</h2><p>Go on, follow that craving.</p><div className="cravings-circles">{cravings.map(item => <Link href={item.href} key={item.title} className="cravings-circle"><span><img src={item.image} alt={item.title}/></span><strong>{item.title}</strong></Link>)}</div></div><div className="cravings-spotlight"><div className="spotlight-icon"><Flame size={20}/></div><span>THE GOOD STUFF</span><h3>Made fresh.<br/>Made for you.</h3><p>Hungry for something delicious? Find your next favourite from our menu.</p><Link href="/menu/burgers">Explore the menu <ArrowRight size={17}/></Link><div className="spotlight-decoration">✳</div></div></div>
    <div className="cravings-offers"><div className="cravings-offer-heading"><span>EXCLUSIVE LITTLE EXTRAS</span><h2>More reasons to dig in.</h2></div><div className="cravings-offer-list">{offers.map(offer => { const Icon = offer.icon; return <Link href={offer.href} className={`cravings-offer ${offer.tone}`} key={offer.href}><span className="cravings-offer-icon"><Icon size={27}/></span><strong>{offer.title}</strong><small>{offer.description}</small><span className="cravings-offer-action">ORDER NOW <ArrowRight size={16}/></span><span className="cravings-offer-decoration"/></Link>; })}</div><div className="cravings-offer-foot"><Star size={15} fill="currentColor"/> Made for good food moments</div></div>
  </section>;
}
