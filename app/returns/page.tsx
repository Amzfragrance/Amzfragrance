"use client";

import React, { useState } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { submitCustomerInquiry } from '@/lib/db';
import { useStore } from '@/lib/store-context';

export default function ReturnsPage() {
  const { settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [requestType, setRequestType] = useState('Exchange');
  const [reason, setReason] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await submitCustomerInquiry({
        inquiry_type: 'return_exchange',
        name: name.trim(),
        phone: phone.trim(),
        email: '',
        order_number: orderNumber.trim().toUpperCase(),
        subject: `${requestType} Request`,
        details: { requestType, reason: reason.trim() },
      });
      setDone(true);
      showToast('Return/Exchange request logged!');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 lg:py-12 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
          <RefreshCw className="w-4 h-4" /> 15-Day Hassle-Free Promise
        </span>
        <h1 className="font-serif text-3xl font-bold text-obsidian">Return & Exchange Form</h1>
        <p className="text-xs sm:text-sm text-stone-500">{settings.return_policy}</p>
      </div>

      {done ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
          <h2 className="font-serif text-xl font-bold text-obsidian">Request Submitted</h2>
          <p className="text-xs text-stone-600">Our Lahore support desk will contact you within 24 hours on {phone}.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-3 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className="h-11 px-3 rounded-xl border border-stone-300 text-sm" />
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number *" className="h-11 px-3 rounded-xl border border-stone-300 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input type="text" required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="Order # (e.g. AMZ-...) *" className="h-11 px-3 rounded-xl border border-stone-300 text-sm uppercase" />
            <select value={requestType} onChange={(e) => setRequestType(e.target.value)} className="h-11 px-3 rounded-xl border border-stone-300 text-sm bg-white">
              <option value="Exchange">Exchange for Another Scent</option>
              <option value="Return / Refund">Return / Refund</option>
              <option value="Damaged Parcel">Damaged Bottle Replacement</option>
            </select>
          </div>
          <textarea required rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe your reason or which scent you would like instead..." className="w-full p-3 rounded-xl border border-stone-300 text-sm" />
          <button type="submit" disabled={busy} className="w-full h-11 rounded-xl bg-obsidian text-white font-bold text-sm hover:bg-gold-600 transition-colors">
            {busy ? 'Submitting...' : 'Submit Return / Exchange'}
          </button>
        </form>
      )}
    </div>
  );
}
