"use client";

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Home,
  Lock,
  ShieldCheck,
  Tag,
  Upload,
} from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatPKR, placeOrder, validateCoupon } from '@/lib/db';
import { uploadCompressedImage } from '@/lib/image-compress';
import type { Coupon } from '@/lib/types';

function CheckoutInner() {
  const searchParams = useSearchParams();
  const initialCoupon = searchParams.get('coupon') || '';

  const { settings, cart, cartSubtotal, user, refreshCart, showToast } = useStore();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [addressType, setAddressType] = useState<'Home' | 'Office'>('Home');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Lahore');
  const [province, setProvince] = useState('Punjab');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'JazzCash' | 'EasyPaisa' | 'Bank Transfer'>('COD');
  const [proofUrl, setProofUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);

  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [orderDone, setOrderDone] = useState<{ order_number: string; total_amount: number; payment_method: string } | null>(null);

  useEffect(() => {
    if (user?.email && !email) setEmail(user.email);
  }, [email, user?.email]);

  useEffect(() => {
    if (initialCoupon && cartSubtotal > 0 && !appliedCoupon) {
      validateCoupon(initialCoupon, cartSubtotal)
        .then((c) => {
          if (c) {
            setAppliedCoupon(c);
            setCouponMsg(`Applied ${c.code}`);
          }
        })
        .catch(() => {});
    }
  }, [appliedCoupon, cartSubtotal, initialCoupon]);

  const threshold = settings.free_shipping_threshold || 3000;
  let discount = 0;
  if (appliedCoupon) {
    discount =
      appliedCoupon.discount_type === 'percentage'
        ? Math.round((cartSubtotal * appliedCoupon.discount_value) / 100)
        : appliedCoupon.discount_value;
  }
  const freeShip = cartSubtotal >= threshold || Boolean(appliedCoupon?.free_shipping);
  const shippingFee = cart.length === 0 || freeShip ? 0 : settings.base_shipping_fee || 250;
  const grandTotal = Math.max(0, cartSubtotal - discount + shippingFee);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg('');
    try {
      const c = await validateCoupon(couponCode, cartSubtotal);
      if (!c) {
        setAppliedCoupon(null);
        setCouponMsg('Coupon not valid or expired.');
      } else {
        setAppliedCoupon(c);
        setCouponMsg(`Applied ${c.code}!`);
      }
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMsg(err instanceof Error ? err.message : 'Coupon invalid');
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const res = await uploadCompressedImage(file, 'payment-proofs', {
        maxWidth: 1200,
        maxHeight: 1600,
        targetMaxKb: 140,
      });
      setProofUrl(res.url);
      showToast(`Screenshot uploaded (${res.sizeKb} KB WebP)`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Screenshot upload failed');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || cart.length === 0) return;

    if (paymentMethod !== 'COD' && !proofUrl) {
      showToast('Please upload your payment screenshot before confirming.');
      return;
    }

    setSubmitting(true);
    try {
      const items = cart.map((item) => {
        const unit = (item.product?.base_price || 0) + (item.size_extra || 0) + (item.color_extra || 0);
        return {
          product_id: item.product_id,
          product_title: item.product?.title || 'Amz Fragrance Item',
          product_slug: item.product?.slug || '',
          product_image: item.product?.cover_image_url || '',
          selected_size: item.selected_size,
          selected_color: item.selected_color,
          unit_price: unit,
          quantity: item.quantity,
          line_total: unit * item.quantity,
        };
      });

      const giftSummary = cart
        .filter((i) => i.gift_wrap || i.engraving_text)
        .map((i) => ({
          item: i.product?.title,
          gift_wrap: i.gift_wrap,
          occasion: i.gift_card_occasion,
          note: i.gift_note,
          engraving: i.engraving_text,
        }));

      const res = await placeOrder({
        customer_name: fullName.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim(),
        address_type: addressType,
        delivery_address: address.trim(),
        city: city.trim(),
        province,
        payment_method: paymentMethod,
        payment_proof_url: proofUrl,
        coupon_code: appliedCoupon?.code || '',
        discount_amount: discount,
        shipping_fee: shippingFee,
        subtotal: cartSubtotal,
        total_amount: grandTotal,
        gift_details: giftSummary.length > 0 ? { gifts: giftSummary } : {},
        customer_notes: notes.trim(),
        items,
      });

      setOrderDone(res);
      await refreshCart();
      showToast('Order placed successfully!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Order failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderDone) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-obsidian">Order Confirmed!</h1>
        <p className="text-sm text-stone-600">
          Thank you for choosing <strong>{settings.store_name}</strong>. Your parcel is queued for dispatch.
        </p>
        <div className="rounded-2xl border border-gold-300 bg-gold-50 p-5 space-y-2 text-sm">
          <p className="text-stone-500">Order Reference Number</p>
          <p className="text-2xl font-bold tracking-wider text-obsidian">{orderDone.order_number}</p>
          <p className="text-xs text-stone-600">
            Total: <strong>{formatPKR(orderDone.total_amount)}</strong> • Method: <strong>{orderDone.payment_method}</strong>
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/track-order/?order=${encodeURIComponent(orderDone.order_number)}`}
            className="px-5 py-3 rounded-xl bg-obsidian text-white text-xs font-bold"
          >
            Track Order
          </Link>
          <Link href="/shop/" className="px-5 py-3 rounded-xl border border-stone-300 text-xs font-bold text-obsidian">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 lg:py-10">
      <div className="flex items-center justify-between gap-2 mb-6 border-b border-stone-200 pb-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-obsidian">Secure Checkout</h1>
          <p className="text-xs text-stone-500">Fast nationwide delivery across Pakistan</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
          <Lock className="w-3.5 h-3.5" /> Encrypted Order
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-10 text-center space-y-3">
          <p className="font-serif text-xl font-bold">Your shopping bag is currently empty.</p>
          <Link href="/shop/" className="inline-block px-5 py-2.5 rounded-xl bg-obsidian text-white text-xs font-bold">
            Browse Perfumes & Cosmetics
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Delivery & Payment */}
          <div className="lg:col-span-7 space-y-5">
            {/* Customer & Shipping Info */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 space-y-4">
              <h2 className="font-serif text-lg font-bold text-obsidian">1. Delivery Details</h2>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAddressType('Home')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                    addressType === 'Home'
                      ? 'border-obsidian bg-obsidian text-white'
                      : 'border-stone-200 bg-stone-50 text-obsidian'
                  }`}
                >
                  <Home className="w-4 h-4 text-gold-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">Home Delivery</p>
                    <p className="text-[10px] opacity-75">All day delivery</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setAddressType('Office')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                    addressType === 'Office'
                      ? 'border-obsidian bg-obsidian text-white'
                      : 'border-stone-200 bg-stone-50 text-obsidian'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-gold-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">Office Delivery</p>
                    <p className="text-[10px] opacity-75">9 AM – 6 PM hours</p>
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ali Raza"
                    className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Mobile / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Email (for order receipt)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Complete Delivery Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street, Sector / Housing Society, Landmark"
                  className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lahore / Karachi / Islamabad"
                    className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-gold-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Province</label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-gold-500"
                  >
                    <option value="Punjab">Punjab</option>
                    <option value="Sindh">Sindh</option>
                    <option value="Islamabad ICT">Islamabad ICT</option>
                    <option value="KPK">Khyber Pakhtunkhwa</option>
                    <option value="Balochistan">Balochistan</option>
                    <option value="Azad Kashmir / GB">Azad Kashmir / GB</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Delivery Instructions (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Call before arrival, or mark as gift parcel"
                  className="w-full p-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-gold-500"
                />
              </div>
            </div>

            {/* Payment Method Accordion */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 space-y-3">
              <h2 className="font-serif text-lg font-bold text-obsidian flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-gold-700" /> 2. Payment Method
              </h2>

              <div className="space-y-2.5">
                {settings.cod_enabled && (
                  <label className={`block p-3.5 rounded-xl border cursor-pointer ${paymentMethod === 'COD' ? 'border-obsidian bg-gold-50/60' : 'border-stone-200'}`}>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                      />
                      <span className="text-sm font-bold text-obsidian">Cash on Delivery (COD)</span>
                    </div>
                    <p className="text-xs text-stone-500 pl-6 mt-1">Pay cash to the rider when your sealed parcel arrives.</p>
                  </label>
                )}

                {(['JazzCash', 'EasyPaisa', 'Bank Transfer'] as const).map((method) => {
                  const selected = paymentMethod === method;
                  return (
                    <div key={method} className={`rounded-xl border p-3.5 ${selected ? 'border-obsidian bg-gold-50/60' : 'border-stone-200'}`}>
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="radio"
                          name="payMethod"
                          checked={selected}
                          onChange={() => setPaymentMethod(method)}
                        />
                        <span className="text-sm font-bold text-obsidian">{method} (Advance Transfer)</span>
                      </label>

                      {selected && (
                        <div className="mt-3 pl-6 space-y-3 text-xs">
                          <div className="p-3 rounded-lg bg-white border border-gold-300 space-y-1">
                            {method === 'JazzCash' && (
                              <>
                                <p><strong>Account Title:</strong> {settings.jazzcash_title}</p>
                                <p><strong>JazzCash Number:</strong> <span className="text-crimson-600 font-bold">{settings.jazzcash_number}</span></p>
                              </>
                            )}
                            {method === 'EasyPaisa' && (
                              <>
                                <p><strong>Account Title:</strong> {settings.easypaisa_title}</p>
                                <p><strong>EasyPaisa Number:</strong> <span className="text-crimson-600 font-bold">{settings.easypaisa_number}</span></p>
                              </>
                            )}
                            {method === 'Bank Transfer' && (
                              <>
                                <p><strong>Bank:</strong> {settings.bank_name}</p>
                                <p><strong>Account Title:</strong> {settings.bank_account_title}</p>
                                <p><strong>IBAN / Account #:</strong> <span className="text-crimson-600 font-bold break-all">{settings.bank_iban}</span></p>
                              </>
                            )}
                          </div>

                          <div>
                            <label className="block font-bold text-obsidian mb-1.5">
                              Upload Payment Proof Screenshot *
                            </label>
                            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-gold-500/50 bg-white cursor-pointer hover:bg-gold-50 transition-colors">
                              <Upload className="w-4 h-4 text-gold-700" />
                              <span className="font-semibold">
                                {uploadingProof
                                  ? 'Compressing & uploading...'
                                  : proofUrl
                                  ? 'Screenshot uploaded — tap to replace'
                                  : 'Choose payment screenshot (auto-optimized)'}
                              </span>
                              <input type="file" accept="image/*" onChange={handleProofUpload} className="hidden" />
                            </label>
                            {proofUrl && (
                              <img src={proofUrl} alt="Payment proof preview" className="mt-2 h-24 rounded-lg border border-stone-200 object-cover" />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:p-6 space-y-4 lg:sticky lg:top-24">
            <h2 className="font-serif text-lg font-bold text-obsidian">Order Summary ({cart.length})</h2>

            <div className="divide-y divide-stone-200 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => {
                const unit = (item.product?.base_price || 0) + (item.size_extra || 0) + (item.color_extra || 0);
                return (
                  <div key={item.id} className="py-2.5 flex items-center gap-3">
                    <img
                      src={item.product?.cover_image_url}
                      alt={item.product?.title || ''}
                      className="w-12 h-12 rounded-lg object-cover bg-white border border-stone-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-bold text-obsidian truncate">{item.product?.title}</p>
                      <p className="text-stone-500">
                        Qty: {item.quantity}
                        {item.selected_size ? ` • ${item.selected_size}` : ''}
                        {item.selected_color ? ` • ${item.selected_color}` : ''}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-obsidian shrink-0">{formatPKR(unit * item.quantity)}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Promo code"
                  className="w-full h-10 pl-8 pr-2.5 rounded-xl border border-stone-300 bg-white text-xs uppercase"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 h-10 rounded-xl bg-stone-900 text-white text-xs font-bold"
              >
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs font-semibold ${appliedCoupon ? 'text-emerald-700' : 'text-crimson-600'}`}>
                {couponMsg}
              </p>
            )}

            <div className="space-y-1.5 text-xs pt-2 border-t border-stone-200">
              <div className="flex justify-between"><span>Subtotal</span><strong>{formatPKR(cartSubtotal)}</strong></div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700"><span>Discount</span><strong>-{formatPKR(discount)}</strong></div>
              )}
              <div className="flex justify-between"><span>Shipping</span><strong>{shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}</strong></div>
              <div className="flex justify-between text-base font-bold text-obsidian pt-2 border-t border-stone-200">
                <span>Grand Total</span>
                <span className="text-crimson-600">{formatPKR(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-obsidian text-white hover:bg-gold-600 disabled:bg-stone-400 text-sm font-bold transition-colors shadow-lg"
            >
              {submitting ? 'Confirming Order...' : `Place Order — ${formatPKR(grandTotal)}`}
            </button>

            <p className="text-[11px] text-stone-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-gold-700" /> 15-Day Hassle-Free Return & Exchange Guarantee
            </p>
          </div>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto p-8 h-96 amz-shimmer rounded-2xl my-6" />}>
      <CheckoutInner />
    </Suspense>
  );
}
