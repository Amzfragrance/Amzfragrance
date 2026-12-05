"use client";

import React from 'react';
import { Printer, X } from 'lucide-react';
import type { Order, SiteSettings } from '@/lib/types';
import { formatPKR } from '@/lib/db';

export function PaymentProofModal({
  imageUrl,
  orderNumber,
  onClose,
}: {
  imageUrl: string | null;
  orderNumber: string;
  onClose: () => void;
}) {
  if (!imageUrl) return null;
  return (
    <div className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
        <div className="px-4 py-3 bg-obsidian text-white flex items-center justify-between">
          <h3 className="font-serif text-base font-bold">Payment Proof — {orderNumber}</h3>
          <button type="button" onClick={onClose} aria-label="Close proof modal" className="p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 bg-stone-100 flex items-center justify-center max-h-[75vh] overflow-auto">
          <img src={imageUrl} alt={`Payment proof for ${orderNumber}`} className="max-h-[65vh] w-auto rounded-lg shadow" />
        </div>
      </div>
    </div>
  );
}

export function OrderInvoiceModal({
  order,
  settings,
  onClose,
}: {
  order: Order | null;
  settings: SiteSettings;
  onClose: () => void;
}) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-[95] bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white text-black w-full max-w-3xl max-h-[92vh] rounded-2xl overflow-y-auto shadow-2xl">
        {/* Controls hidden when printing */}
        <div className="no-print px-5 py-3 bg-obsidian text-white flex items-center justify-between sticky top-0 z-10">
          <span className="font-serif font-bold text-base">Invoice — {order.order_number}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg bg-gold-500 text-obsidian text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
            <button type="button" onClick={onClose} aria-label="Close invoice" className="p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Pure White High-Contrast Printable Invoice */}
        <div id="printable-invoice" className="p-6 sm:p-8 bg-white text-black space-y-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-black pb-4">
            <div>
              <h1 className="font-serif text-2xl font-bold uppercase tracking-wide">{settings.store_name}</h1>
              <p className="text-xs font-semibold">{settings.tagline} • {settings.trademark_label}</p>
              <p className="text-xs mt-1">{settings.store_address}</p>
              <p className="text-xs">Phone / WhatsApp: {settings.helpline_phone} • {settings.official_email}</p>
              {settings.ntn_number && <p className="text-xs font-semibold">NTN / Reg #: {settings.ntn_number}</p>}
            </div>
            <div className="sm:text-right text-xs space-y-1">
              <p className="text-lg font-bold">INVOICE</p>
              <p><strong>Order #:</strong> {order.order_number}</p>
              <p><strong>Date:</strong> {new Date(order.created_at).toLocaleString()}</p>
              <p><strong>Payment:</strong> {order.payment_method} ({order.payment_status})</p>
              <p><strong>Status:</strong> {order.order_status}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-stone-300 pb-4">
            <div>
              <p className="font-bold uppercase text-stone-600 mb-1">Bill & Ship To</p>
              <p className="font-bold text-sm">{order.customer_name}</p>
              <p>{order.customer_phone}</p>
              {order.customer_email && <p>{order.customer_email}</p>}
              <p>{order.delivery_address} ({order.address_type})</p>
              <p>{order.city}, {order.province}</p>
            </div>
            <div>
              <p className="font-bold uppercase text-stone-600 mb-1">Courier & Dispatch</p>
              <p><strong>Courier:</strong> {order.courier_name || 'Standard Express'}</p>
              <p><strong>Tracking #:</strong> {order.tracking_number || 'Pending Dispatch'}</p>
              {order.customer_notes && <p className="mt-1"><strong>Customer Note:</strong> {order.customer_notes}</p>}
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="py-2 font-bold">Item & Variant</th>
                <th className="py-2 font-bold text-center">Qty</th>
                <th className="py-2 font-bold text-right">Unit Price</th>
                <th className="py-2 font-bold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {(order.order_items || []).map((it, i) => (
                <tr key={it.id || i}>
                  <td className="py-2.5 pr-2">
                    <p className="font-bold">{it.product_title}</p>
                    {(it.selected_size || it.selected_color) && (
                      <p className="text-[11px] text-stone-600">
                        {[it.selected_size, it.selected_color].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </td>
                  <td className="py-2.5 text-center">{it.quantity}</td>
                  <td className="py-2.5 text-right">{formatPKR(it.unit_price)}</td>
                  <td className="py-2.5 text-right font-bold">{formatPKR(it.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 text-xs border-t border-stone-300 pt-3">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between">
                  <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</span>
                  <span>-{formatPKR(order.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between"><span>Delivery Fee</span><span>{order.shipping_fee === 0 ? 'FREE' : formatPKR(order.shipping_fee)}</span></div>
              <div className="flex justify-between text-base font-bold border-t-2 border-black pt-2">
                <span>Grand Total</span>
                <span>{formatPKR(order.total_amount)}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-300 pt-3 text-[11px] text-stone-700 space-y-1">
            <p><strong>Return & Warranty Policy:</strong> {settings.return_policy}</p>
            <p className="text-center font-semibold pt-2">Thank you for choosing {settings.store_name} — {settings.tagline}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
