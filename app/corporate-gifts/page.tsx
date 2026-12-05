"use client";

import React, { useState } from 'react';
import { CheckCircle2, Gift } from 'lucide-react';
import { submitCustomerInquiry } from '@/lib/db';
import { useStore } from '@/lib/store-context';

export default function CorporateGiftsPage() {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState('Wedding / Shaadi Favors');
  const [quantity, setQuantity] = useState('25–50 Gift Boxes');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await submitCustomerInquiry({
        inquiry_type: 'corporate_gift',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject: `${eventType} (${quantity})`,
        details: { eventType, quantity, notes: notes.trim() },
      });
      setDone(true);
      showToast('Bulk gifting inquiry sent!');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 lg:py-12 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
          <Gift className="w-4 h-4" /> Custom Branding & Ribbon Boxes
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-obsidian">
          Wedding, Nikah & Corporate Bulk Gifting
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Curated perfume, attar, and cosmetics hampers with custom name engraving and bulk wholesale rates across Pakistan.
        </p>
      </div>

      {done ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-obsidian">Proposal Request Received</h2>
          <p className="text-xs text-stone-600">Our Lahore gifting coordinator will share tiered bulk pricing via WhatsApp shortly.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-3 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name / Company *" className="h-11 px-3 rounded-xl border border-stone-300 text-sm" />
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp / Mobile *" className="h-11 px-3 rounded-xl border border-stone-300 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="h-11 px-3 rounded-xl border border-stone-300 text-sm" />
            <select value={eventType} onChange={(e) => setEventType(e.target.value)} className="h-11 px-3 rounded-xl border border-stone-300 text-sm bg-white">
              <option value="Wedding / Shaadi Favors">Wedding / Shaadi Favors</option>
              <option value="Nikah / Mehndi Hampers">Nikah / Mehndi Hampers</option>
              <option value="Corporate Employee Gifts">Corporate Employee Gifts</option>
              <option value="Eid / Client Gifting">Eid / Client Gifting</option>
            </select>
            <select value={quantity} onChange={(e) => setQuantity(e.target.value)} className="h-11 px-3 rounded-xl border border-stone-300 text-sm bg-white">
              <option value="10–25 Boxes">10–25 Boxes</option>
              <option value="25–50 Gift Boxes">25–50 Boxes</option>
              <option value="50–200 Boxes">50–200 Boxes</option>
              <option value="200+ Boxes">200+ Boxes</option>
            </select>
          </div>
          <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="City, target delivery date, bottle sizes or custom ribbon/engraving preferences..." className="w-full p-3 rounded-xl border border-stone-300 text-sm" />
          <button type="submit" disabled={busy} className="w-full h-11 rounded-xl bg-obsidian text-white font-bold text-sm hover:bg-gold-600 transition-colors">
            {busy ? 'Sending...' : 'Request Bulk Gifting Quote'}
          </button>
        </form>
      )}
    </div>
  );
}
