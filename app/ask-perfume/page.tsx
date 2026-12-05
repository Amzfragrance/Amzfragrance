"use client";

import React, { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { submitCustomerInquiry } from '@/lib/db';
import { useStore } from '@/lib/store-context';

export default function AskPerfumePage() {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [requestedScent, setRequestedScent] = useState('');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await submitCustomerInquiry({
        inquiry_type: 'custom_perfume',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject: requestedScent.trim(),
        details: { notes: notes.trim() },
      });
      setDone(true);
      showToast('Custom scent request submitted!');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 lg:py-12 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
          <Sparkles className="w-4 h-4" /> Custom Scent Concierge
        </span>
        <h1 className="font-serif text-3xl font-bold text-obsidian">Ask For A Perfume</h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Looking for a rare designer scent impression or want our Lahore perfumers to recommend a custom blend? Send your request below.
        </p>
      </div>

      {done ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-obsidian">Request Received!</h2>
          <p className="text-xs text-stone-600">Our scent team will message you on WhatsApp with availability & matching options.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-3 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name *" className="h-11 px-3 rounded-xl border border-stone-300 text-sm" />
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp / Mobile *" className="h-11 px-3 rounded-xl border border-stone-300 text-sm" />
          </div>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm" />
          <input type="text" required value={requestedScent} onChange={(e) => setRequestedScent(e.target.value)} placeholder="Perfume Name or Scent Style you want *" className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm" />
          <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Share notes you enjoy (oud, vanilla, fresh citrus) or occasion..." className="w-full p-3 rounded-xl border border-stone-300 text-sm" />
          <button type="submit" disabled={busy} className="w-full h-11 rounded-xl bg-obsidian text-white font-bold text-sm hover:bg-gold-600 transition-colors">
            {busy ? 'Sending...' : 'Submit Scent Request'}
          </button>
        </form>
      )}
    </div>
  );
}
