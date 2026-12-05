"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Gift, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatPKR, validateCoupon } from '@/lib/db';
import type { Coupon } from '@/lib/types';

export default function CartDrawer() {
  const {
    settings,
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState('');

  if (!isCartOpen) return null;

  const threshold = settings.free_shipping_threshold || 3000;
  const remaining = Math.max(0, threshold - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / Math.max(1, threshold)) * 100));

  let discount = 0;
  if (appliedCoupon) {
    discount =
      appliedCoupon.discount_type === 'percentage'
        ? Math.round((cartSubtotal * appliedCoupon.discount_value) / 100)
        : appliedCoupon.discount_value;
  }

  const freeShipUnlocked =
    remaining === 0 || Boolean(appliedCoupon?.free_shipping) || cartSubtotal === 0;
  const shippingFee = freeShipUnlocked ? 0 : settings.base_shipping_fee || 250;
  const grandTotal = Math.max(0, cartSubtotal - discount + shippingFee);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg('');
    try {
      const found = await validateCoupon(couponInput, cartSubtotal);
      if (!found) {
        setAppliedCoupon(null);
        setCouponMsg('Invalid or expired coupon code.');
        return;
      }
      setAppliedCoupon(found);
      setCouponMsg(`Applied ${found.code}!`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMsg(err instanceof Error ? err.message : 'Coupon cannot be applied.');
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-md bg-white text-obsidian h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3.5 bg-obsidian text-white flex items-center justify-between border-b border-gold-400/25">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-gold-300" />
            <h2 className="font-serif text-lg font-bold">Your Shopping Bag</h2>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={() => setIsCartOpen(false)}
            className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-stone-300 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        <div className="px-4 py-2.5 bg-gold-50 border-b border-gold-200/70">
          <div className="flex items-center gap-2 text-xs font-semibold text-obsidian mb-1.5">
            <Truck className="w-4 h-4 text-gold-700 shrink-0" />
            {remaining === 0 && cartSubtotal > 0 ? (
              <span className="text-emerald-700">
                Congratulations! You qualify for FREE Nationwide Delivery.
              </span>
            ) : (
              <span>
                Add <strong className="text-crimson-600">{formatPKR(remaining)}</strong> more for FREE Delivery
              </span>
            )}
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold-500 to-emerald-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                <ShoppingBag className="w-7 h-7 text-stone-400" />
              </div>
              <p className="font-serif text-lg font-bold text-obsidian">Your bag is empty</p>
              <p className="text-xs text-stone-500 mt-1 max-w-xs">
                Explore our signature extraits, alcohol-free attars, and cosmetics to begin.
              </p>
              <Link
                href="/shop/"
                onClick={() => setIsCartOpen(false)}
                className="mt-4 px-5 py-2.5 rounded-lg bg-obsidian text-white text-xs font-semibold hover:bg-gold-600 transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const unitPrice =
                (item.product?.base_price || 0) + (item.size_extra || 0) + (item.color_extra || 0);
              return (
                <div
                  key={item.id}
                  className="flex gap-3 p-2.5 rounded-xl border border-stone-200 bg-white"
                >
                  <img
                    src={item.product?.cover_image_url}
                    alt={item.product?.title || 'Amz Fragrance Item'}
                    className="w-20 h-20 rounded-lg object-cover bg-stone-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/?slug=${encodeURIComponent(item.product?.slug || '')}`}
                        onClick={() => setIsCartOpen(false)}
                        className="font-serif font-bold text-sm text-obsidian hover:text-gold-700 truncate"
                      >
                        {item.product?.title || 'Fragrance'}
                      </Link>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => removeFromCart(item.id)}
                        className="text-stone-400 hover:text-crimson-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-[11px] text-stone-500 flex flex-wrap gap-x-2 mt-0.5">
                      {item.selected_size && <span>Size: {item.selected_size}</span>}
                      {item.selected_color && <span>Edition: {item.selected_color}</span>}
                    </div>

                    {item.gift_wrap && (
                      <div className="inline-flex items-center gap-1 text-[10px] text-gold-700 bg-gold-50 px-1.5 py-0.5 rounded mt-1">
                        <Gift className="w-3 h-3" /> Gift Wrap
                        {item.gift_card_occasion ? ` (${item.gift_card_occasion})` : ''}
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-stone-300 rounded-lg">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-stone-600 hover:bg-stone-100"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-stone-600 hover:bg-stone-100"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-crimson-600">
                        {formatPKR(unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Checkout Summary */}
        {cart.length > 0 && (
          <div className="border-t border-stone-200 p-4 bg-stone-50 space-y-3">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (e.g. AMZWELCOME7)"
                  className="w-full h-9 pl-8 pr-2.5 rounded-lg border border-stone-300 bg-white text-xs focus:outline-none focus:border-gold-500 uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 h-9 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-gold-600 transition-colors"
              >
                Apply
              </button>
            </form>
            {couponMsg && (
              <p className={`text-[11px] font-medium ${appliedCoupon ? 'text-emerald-700' : 'text-crimson-600'}`}>
                {couponMsg}
              </p>
            )}

            <div className="space-y-1 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-obsidian">{formatPKR(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatPKR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="font-semibold">
                  {shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-obsidian pt-1.5 border-t border-stone-200">
                <span>Estimated Total</span>
                <span className="text-crimson-600">{formatPKR(grandTotal)}</span>
              </div>
            </div>

            <Link
              href={appliedCoupon ? `/checkout/?coupon=${encodeURIComponent(appliedCoupon.code)}` : '/checkout/'}
              prefetch={false}
              onClick={() => setIsCartOpen(false)}
              className="w-full h-11 rounded-xl bg-obsidian text-white hover:bg-gold-600 text-sm font-bold flex items-center justify-center transition-colors shadow-md"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
