"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Download, Heart, Package, Share2, ShoppingBag, Smartphone, Sparkles, X } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };

export default function AppInstallModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [ios, setIos] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    setIos(/iPad|iPhone|iPod/i.test(navigator.userAgent));
    const beforeInstall = (event: Event) => { event.preventDefault(); setDeferred(event as InstallEvent); };
    const onInstalled = () => { setInstalled(true); setDeferred(null); };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", beforeInstall); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  async function install() {
    if (!deferred) { setShowGuide(true); return; }
    setBusy(true);
    try {
      const choice = await deferred.prompt();
      setDeferred(null);
      if (choice.outcome === "accepted") setInstalled(true);
      else setShowGuide(true);
    } catch { setShowGuide(true); }
    finally { setBusy(false); }
  }

  if (!open) return null;
  return <div className="overlay app-install-overlay" onClick={onClose}>
    <div className="app-install-modal" role="dialog" aria-modal="true" aria-label="Get the foodex app" onClick={event => event.stopPropagation()}>
      <button className="app-modal-close" aria-label="Close app details" onClick={onClose}><X size={20}/></button>
      <div className="app-modal-visual"><div className="app-visual-glow"/><span className="app-visual-eyebrow"><Sparkles size={14}/> GOOD FOOD, ON THE GO</span><div className="app-phone"><div className="app-phone-notch"/><div className="app-phone-content"><div className="app-phone-top"><span>foodex<span>.</span></span><ShoppingBag size={15}/></div><div className="app-phone-hero"><small>THE GOOD STUFF</small><strong>Made for your everyday.</strong><span>Real taste, wherever you are.</span></div><div className="app-phone-caption">A LITTLE SOMETHING GOOD</div><div className="app-phone-items"><div><img src="/hero/slide-food.jpg" alt="Fresh food"/><span>Fresh finds</span></div><div><img src="/hero/slide-pantry.webp" alt="Pantry favourites"/><span>Pantry picks</span></div></div><div className="app-phone-nav"><span>⌂<small>Home</small></span><span>▦<small>Shop</small></span><span>♡<small>Saved</small></span><span>◉<small>You</small></span></div></div></div><div className="app-visual-bottom">YOUR FAVOURITES, ONE TAP AWAY <ArrowRight size={14}/></div></div>
      <div className="app-modal-content"><span className="app-modal-kicker"><span/> THE FOODEX EXPERIENCE</span><div className="app-modal-icon"><img src="/icon-192.png" alt="foodex app icon"/><div><strong>foodex</strong><small>Real taste. Real goodness.</small></div></div><h2>Good food,<br/><em>right at your fingertips.</em></h2><p>Take your favourite food store with you. Browse the good stuff, save what you love and keep tabs on every order—all from your home screen.</p><div className="app-feature-list"><div><span><ShoppingBag size={18}/></span><div><strong>Shop in a tap</strong><small>Your favourite food finds, always close.</small></div></div><div><span><Package size={18}/></span><div><strong>Orders, all in one place</strong><small>Follow each order from checkout to delivery.</small></div></div><div><span><Heart size={18}/></span><div><strong>Made for your favourites</strong><small>Save and revisit the things you love.</small></div></div></div>
      {installed ? <div className="app-installed-note"><Check size={18}/> Foodex is ready on your device.</div> : <button className="app-install-button" onClick={install} disabled={busy}><Download size={19}/>{busy ? "Opening install..." : deferred ? "Install foodex" : "Add foodex to your home screen"}<ArrowRight size={17}/></button>}
      {showGuide && !installed && <div className="app-install-guide"><strong>{ios ? "Add on iPhone or iPad" : "Add from your browser"}</strong><p>{ios ? <>Tap the <Share2 size={15}/> Share button in Safari, then choose <b>Add to Home Screen</b>.</> : <>Open your browser menu (⋮ or ⋯), choose <b>Install app</b> or <b>Add to Home Screen</b>, then confirm.</>}</p></div>}
      <span className="app-modal-footnote"><Smartphone size={14}/> No app-store download needed. It&apos;s the same foodex you know and love.</span></div>
    </div>
  </div>;
}
