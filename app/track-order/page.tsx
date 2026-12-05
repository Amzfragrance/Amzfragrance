"use client";

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PackageSearch, Truck } from 'lucide-react';
import { formatPKR, trackOrder } from '@/lib/db';

interface TrackedOrderResult {
  order_number: string;
  customer_name: string;
  city: string;
  order_status: string;
  payment_method: string;
  payment_status: string;
  tracking_number: string;
  courier_name: string;
  total_amount: number;
  created_at: string;
  items: Array<{
    product_title: string;
    selected_size: string;
    selected_color: string;
    quantity: number;
    line_total: number;
  }>;
}

function TrackOrderInner() {
  const sp = useSearchParams();
  const [orderNum, setOrderNum] = useState(sp.get('order') || '');
  const [contact, setContact] = useState('');
  const [result, setResult] = useState<TrackedOrderResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setResult(null);
    setLoading(true);
    try {
      const data = await trackOrder(orderNum, contact);
      if (!data) {
        setErrorMsg('No matching order found. Please double-check your Order # and phone/email.');
      } else {
        setResult(data as TrackedOrderResult);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to look up order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 lg:py-12 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-700">
          <Truck className="w-4 h-4" /> Real-Time Order Status
        </span>
        <h1 className="font-serif text-3xl font-bold text-obsidian">Track Your Order</h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Enter your AMZ Order Number (e.g. AMZ-261205-1234) and the phone number or email used at checkout.
        </p>
      </div>

      <form onSubmit={handleTrack} className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={orderNum}
            onChange={(e) => setOrderNum(e.target.value)}
            placeholder="Order # (e.g. AMZ-...)"
            className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm uppercase"
          />
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Phone (03XX...) or Email"
            className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl bg-obsidian text-white font-bold text-sm hover:bg-gold-600 transition-colors flex items-center justify-center gap-2"
        >
          <PackageSearch className="w-4 h-4" />
          <span>{loading ? 'Checking...' : 'Track Order'}</span>
        </button>
      </form>

      {errorMsg && <p className="text-center text-xs font-semibold text-crimson-600">{errorMsg}</p>}

      {result && (
        <div className="rounded-2xl border border-gold-300 bg-stone-50 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-stone-200 pb-3">
            <div>
              <p className="text-xs text-stone-500">Order Reference</p>
              <p className="font-serif text-xl font-bold text-obsidian">{result.order_number}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-obsidian text-gold-300 text-xs font-bold">
              {result.order_status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div><span className="text-stone-400 block">Customer</span><strong>{result.customer_name}</strong></div>
            <div><span className="text-stone-400 block">City</span><strong>{result.city}</strong></div>
            <div><span className="text-stone-400 block">Payment</span><strong>{result.payment_method} ({result.payment_status})</strong></div>
            {result.courier_name && <div><span className="text-stone-400 block">Courier</span><strong>{result.courier_name}</strong></div>}
            {result.tracking_number && <div><span className="text-stone-400 block">Tracking #</span><strong>{result.tracking_number}</strong></div>}
            <div><span className="text-stone-400 block">Total</span><strong className="text-crimson-600">{formatPKR(result.total_amount)}</strong></div>
          </div>

          <div className="border-t border-stone-200 pt-3 space-y-1.5 text-xs">
            <p className="font-bold text-obsidian">Items:</p>
            {result.items.map((it, idx) => (
              <div key={idx} className="flex justify-between">
                <span>{it.product_title} {it.selected_size ? `(${it.selected_size})` : ''} × {it.quantity}</span>
                <strong>{formatPKR(it.line_total)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto p-8 h-64 amz-shimmer rounded-2xl my-6" />}>
      <TrackOrderInner />
    </Suspense>
  );
}
