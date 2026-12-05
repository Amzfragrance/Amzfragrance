"use client";

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatWhatsAppLink, submitCustomerInquiry } from '@/lib/db';

export default function FloatingSupport() {
  const pathname = usePathname();
  const { settings, isMobileMenuOpen, isCartOpen, showToast } = useStore();
  const [offerOpen, setOfferOpen] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [claimedCode, setClaimedCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handler = () => setOfferOpen(true);
    window.addEventListener('amz-open-offer', handler);
    return () => window.removeEventListener('amz-open-offer', handler);
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  const handleClaimOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim() || submitting) return;
    setSubmitting(true);
    try {
      await submitCustomerInquiry({
        inquiry_type: 'welcome_offer',
        name: 'First Order Visitor',
        phone: phoneInput.trim(),
        email: '',
        subject: `Claimed ${settings.welcome_offer_percent}% Welcome Offer`,
      });
      setClaimedCode(settings.welcome_offer_code || 'AMZWELCOME7');
      showToast('Discount code unlocked!');
    } catch {
      showToast('Could not save phone number right now');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Single Clean Floating WhatsApp Button (never overlaps nav or text) */}
      {!isMobileMenuOpen && !isCartOpen && (
        <a
          href={formatWhatsAppLink(
            settings.whatsapp_number,
            'Assalam-o-Alaikum Amz Fragrance! I would like scent guidance or help with an order.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-20 lg:bottom-6 right-3 sm:right-5 z-40 w-12 h-12 rounded-full bg-[#25D366] text-white shadow-xl hover:scale-105 transition-transform flex items-center justify-center"
        >
          <MessageCircle className="w-6 h-6 fill-current" />
        </a>
      )}

      {/* Welcome Offer Modal */}
      {offerOpen && (
        <div className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-obsidian text-white border border-gold-400/50 p-6 shadow-2xl">
            <button
              type="button"
              aria-label="Close offer"
              onClick={() => setOfferOpen(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-center space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-bold uppercase">
                First Order Gift
              </span>
              <h3 className="font-serif text-2xl font-bold">
                Flat {settings.welcome_offer_percent}% Off Your First Bottle
              </h3>
              <p className="text-xs text-stone-300">
                Enter your WhatsApp or mobile number to unlock your instant welcome voucher.
              </p>
            </div>

            {claimedCode ? (
              <div className="mt-5 p-4 rounded-xl bg-charcoal border border-gold-400/40 text-center space-y-2">
                <p className="text-xs text-stone-300">Use this code in your bag or checkout:</p>
                <p className="text-xl font-bold tracking-widest text-gold-300">{claimedCode}</p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(claimedCode);
                    showToast('Voucher code copied!');
                  }}
                  className="text-xs underline text-gold-200"
                >
                  Copy Code
                </button>
              </div>
            ) : (
              <form onSubmit={handleClaimOffer} className="mt-5 space-y-3">
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full h-11 px-3.5 rounded-xl bg-charcoal border border-gold-400/35 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-gold-400"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl bg-gold-500 text-obsidian font-bold text-sm hover:bg-gold-400 transition-colors"
                >
                  {submitting ? 'Unlocking...' : `Unlock ${settings.welcome_offer_percent}% Off`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
