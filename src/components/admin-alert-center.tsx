"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing, CheckCircle2, Volume2 } from "lucide-react";

type AlertItem = { key: string; message: string; time: string };
type Props = { lastOrderId: number; lastCateringId: number; onRefresh: () => void; onSelectTab: (tab: "orders" | "catering") => void };

export default function AdminAlertCenter({ lastOrderId, lastCateringId, onRefresh, onSelectTab }: Props) {
  const orderRef = useRef(lastOrderId);
  const cateringRef = useRef(lastCateringId);
  const refreshRef = useRef(onRefresh);
  const selectRef = useRef(onSelectTab);
  const audioRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  useEffect(() => { refreshRef.current = onRefresh; selectRef.current = onSelectTab; });
  useEffect(() => {
    let active = true;
    async function poll() {
      try {
        const response = await fetch(`/api/admin/alerts?afterOrder=${orderRef.current}&afterCatering=${cateringRef.current}`, { cache: "no-store" });
        if (!response.ok || !active) return;
        const data: { orders: { id: number; customerName: string; total: number }[]; catering: { id: number; name: string; eventType: string }[] } = await response.json();
        if (!data.orders.length && !data.catering.length) return;
        const now = new Date().toLocaleTimeString("en-AE", { hour: "numeric", minute: "2-digit" });
        const incoming: AlertItem[] = [...data.orders.map(order => ({ key: `order-${order.id}`, message: `New order #${order.id} from ${order.customerName} · AED ${order.total.toLocaleString("en-AE")}`, time: now })), ...data.catering.map(request => ({ key: `catering-${request.id}`, message: `New catering request #${request.id} from ${request.name} · ${request.eventType}`, time: now }))];
        setAlerts(current => [...incoming.reverse(), ...current].slice(0, 6));
        orderRef.current = Math.max(orderRef.current, ...data.orders.map(order => order.id));
        cateringRef.current = Math.max(cateringRef.current, ...data.catering.map(request => request.id));
        refreshRef.current();
        selectRef.current(data.orders.length ? "orders" : "catering");
        if (soundRef.current) playChime();
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Foodex · New activity", { body: incoming[0]?.message || "A new request arrived.", icon: "/icon-192.png" });
        }
      } catch { /* next polling interval will retry */ }
    }
    const armSound = () => {
      if (audioRef.current) return;
      try { const audio = new AudioContext(); audio.resume().catch(() => {}); audioRef.current = audio; soundRef.current = true; setSoundEnabled(true); } catch { /* browser may not support sound */ }
    };
    const placedByAdmin = (event: Event) => {
      const detail = (event as CustomEvent<{ id: number; customerName: string; total: number }>).detail;
      if (!detail?.id) return;
      orderRef.current = Math.max(orderRef.current, detail.id);
      setAlerts(current => [{ key: `admin-order-${detail.id}`, message: `Admin placed order #${detail.id} for ${detail.customerName} · AED ${detail.total.toLocaleString("en-AE")}`, time: new Date().toLocaleTimeString("en-AE", { hour: "numeric", minute: "2-digit" }) }, ...current].slice(0, 6));
      selectRef.current("orders");
      if (soundRef.current) playChime();
    };
    window.addEventListener("foodex-admin-arm-sound", armSound);
    window.addEventListener("foodex-admin-order-placed", placedByAdmin);
    const timer = window.setInterval(poll, 5000);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener("foodex-admin-arm-sound", armSound); window.removeEventListener("foodex-admin-order-placed", placedByAdmin); audioRef.current?.close().catch(() => {}); };
  }, []);
  function playChime() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.resume().then(() => {
      [680, 930].forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + index * .16;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.17, start + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .28);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + .3);
      });
    }).catch(() => {});
  }
  async function enableSound() {
    try {
      const audio = new AudioContext();
      await audio.resume();
      audioRef.current = audio;
      soundRef.current = true;
      setSoundEnabled(true);
      playChime();
      if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    } catch { setSoundEnabled(false); }
  }
  return <div className="admin-alert-center"><div className="admin-alert-heading"><span><BellRing size={18}/> Live alerts <small>Checking every 5 seconds</small></span>{soundEnabled ? <span className="sound-on"><CheckCircle2 size={15}/> Sound on</span> : <button onClick={enableSound}><Volume2 size={16}/> Enable sound alerts</button>}</div>{alerts.length > 0 && <div className="admin-alert-list" role="status">{alerts.map(alert => <div key={alert.key}><BellRing size={16}/><strong>{alert.message}</strong><small>{alert.time}</small></div>)}</div>}</div>;
}
