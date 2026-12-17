"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ConciergeBell, Mail, Phone, Users } from "lucide-react";
import RestaurantHeader from "@/components/restaurant-header";

const initialForm = { name: "", phone: "", email: "", eventType: "Family gathering", eventDate: "", guests: "", notes: "" };

export default function CateringForm() {
  const [form, setForm] = useState(initialForm);
  const [today, setToday] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState<number | null>(null);
  useEffect(() => { setToday(new Date().toISOString().slice(0, 10)); fetch("/api/customer").then(r => r.ok ? r.json() : null).then(data => { if (data?.customer) setForm(current => ({ ...current, name: data.customer.name, phone: data.customer.phone, email: data.customer.email || "" })); }).catch(() => {}); }, []);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/catering", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, guests: Number(form.guests) }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error || "Please check your details and try again."); return; }
      setRequestId(data.requestId);
    } catch { setError("Could not send your request. Please try again."); }
    finally { setBusy(false); }
  }
  return <div className="catering-page"><RestaurantHeader/><main><section className="catering-hero"><div className="wrap"><span><ConciergeBell size={17}/> FOODEX CATERING</span><h1>Let&apos;s make it<br/><em>something special.</em></h1><p>Tell us about your gathering and we&apos;ll get in touch to discuss food and catering possibilities.</p></div></section><section className="wrap catering-layout"><div className="catering-story"><img src="/hero/slide-meals.jpg" alt="A shared foodex meal"/><div><span><Users size={19}/> MADE FOR THE MOMENT</span><h2>Good food brings everyone together.</h2><p>From family get-togethers to big celebrations, we&apos;re here to hear what you have in mind. Send an inquiry and our team can follow up with you.</p><div><span><Phone size={17}/> Contact by phone</span><span><Mail size={17}/> Event details in one place</span></div></div></div><div className="catering-form-card">{requestId ? <div className="catering-success"><CheckCircle2 size={52}/><span>REQUEST RECEIVED</span><h2>Thanks for reaching out!</h2><p>Your catering inquiry <strong>#{requestId}</strong> has been saved. Our team can review it and contact you about your event.</p><Link href="/">Back to foodex <ArrowRight size={17}/></Link></div> : <><span>PLAN WITH FOODEX</span><h2>Tell us about your event.</h2><p>No payment is taken here. This form is just the first step.</p><form onSubmit={submit}><label>Your name<input required minLength={2} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Full name"/></label><div className="catering-form-row"><label>Mobile number<input required type="tel" inputMode="tel" maxLength={16} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+971 50 123 4567"/></label><label>Email <small>(optional)</small><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com"/></label></div><div className="catering-form-row"><label>Type of event<select value={form.eventType} onChange={e => setForm({ ...form, eventType: e.target.value })}>{["Family gathering", "Wedding", "Corporate event", "Birthday", "Other"].map(value => <option key={value}>{value}</option>)}</select></label><label>Event date<input type="date" required min={today} value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })}/></label></div><label>Number of guests<input type="number" min="1" max="10000" required value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })} placeholder="Approximate guests"/></label><label>Tell us more <small>(optional)</small><textarea rows={4} maxLength={2000} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="What kind of food or occasion do you have in mind?"/></label>{error && <div className="catering-error" role="alert">{error}</div>}<button type="submit" disabled={busy}>{busy ? "Sending request..." : "Send catering request"} <ArrowRight size={17}/></button></form></>}</div></section></main><footer className="menu-page-footer"><div className="wrap"><img src="/foodex-seal.svg" alt="Foodex logo"/><span>Foodex Restaurants & Catering</span><Link href="/order">Back to order options <ArrowRight size={15}/></Link></div></footer></div>;
}
