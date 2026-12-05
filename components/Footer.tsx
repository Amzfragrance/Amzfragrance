"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { submitCustomerInquiry } from '@/lib/db';

export default function Footer() {
  const pathname = usePathname();
  const { settings, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (pathname?.startsWith('/admin')) return null;

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    setSubmitting(true);
    try {
      await submitCustomerInquiry({
        inquiry_type: 'newsletter',
        name: 'Newsletter Subscriber',
        phone: '',
        email: email.trim(),
        subject: 'Newsletter Signup',
      });
      setEmail('');
      showToast('Welcome to the Amz Fragrance family!');
    } catch {
      showToast('Could not subscribe right now');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-obsidian text-stone-300 border-t border-gold-500/30 pb-20 lg:pb-0">
      {/* Compact Newsletter Bar */}
      <div className="bg-charcoal border-b border-white/10 py-5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="text-center md:text-left">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-white">
              Join the Amz Fragrance Family
            </h2>
            <p className="text-xs text-stone-400">
              Early access to new Extraits, Attar drops & seasonal offers across Pakistan.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full max-w-md gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="flex-1 h-10 px-3.5 rounded-lg bg-obsidian border border-gold-400/35 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-gold-400"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 h-10 rounded-lg bg-gold-500 text-obsidian font-bold text-xs uppercase tracking-wide hover:bg-gold-400 transition-colors shrink-0"
            >
              {submitting ? 'Joining...' : 'Join'}
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Grid (compact mobile spacing + 2-column link lists) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 lg:py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {/* Brand Identity */}
        <div className="space-y-2.5">
          <Link href="/" className="inline-block">
            <img
              src="/images/amz-logo-darkbg.webp"
              alt="AMZ Fragrance — Scent Beyond Time"
              width={140}
              height={50}
              className="h-11 w-auto object-contain"
            />
          </Link>
          <p className="text-xs text-stone-400 leading-relaxed">
            {settings.tagline}. Registered Pakistani house crafting long-lasting Extraits, alcohol-free Attars, and fine Cosmetics.
          </p>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/35 text-gold-300 text-[11px] font-semibold">
            <Award className="w-3.5 h-3.5" /> {settings.trademark_label}
          </div>
        </div>

        {/* Mobile 2-column grouped links / Desktop split */}
        <div className="grid grid-cols-2 gap-4 md:col-span-1 lg:col-span-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold-300 mb-2.5">
              About & Explore
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/about/" className="hover:text-gold-300 block py-0.5">Our Story</Link></li>
              <li><Link href="/shop/" className="hover:text-gold-300 block py-0.5">All Perfumes & Cosmetics</Link></li>
              <li><Link href="/flash/" className="hover:text-gold-300 block py-0.5">Flash Deals</Link></li>
              <li><Link href="/quiz/" className="hover:text-gold-300 block py-0.5">Scent Finder Quiz</Link></li>
              <li><Link href="/tester-box/" className="hover:text-gold-300 block py-0.5">Tester Discovery Box</Link></li>
              <li><Link href="/visit-store/" className="hover:text-gold-300 block py-0.5">Visit Lahore Store</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gold-300 mb-2.5">
              Customer Care
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/track-order/" className="hover:text-gold-300 block py-0.5">Track Your Order</Link></li>
              <li><Link href="/returns/" className="hover:text-gold-300 block py-0.5">Return & Exchange</Link></li>
              <li><Link href="/ask-perfume/" className="hover:text-gold-300 block py-0.5">Ask For A Perfume</Link></li>
              <li><Link href="/corporate-gifts/" className="hover:text-gold-300 block py-0.5">Wedding & Bulk Gifts</Link></li>
              <li><Link href="/loyalty/" className="hover:text-gold-300 block py-0.5">Loyalty Rewards</Link></li>
              <li><Link href="/faqs/" className="hover:text-gold-300 block py-0.5">FAQs & Policies</Link></li>
            </ul>
          </div>
        </div>

        {/* Get In Touch + Strictly 3 Socials */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gold-300">Get In Touch</h3>
          <ul className="space-y-2 text-xs text-stone-300">
            <li className="flex items-start gap-2">
              <Phone className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
              <a href={`tel:${settings.helpline_phone}`} className="hover:text-gold-300">
                {settings.helpline_phone}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
              <a href={`mailto:${settings.official_email}`} className="hover:text-gold-300 break-all">
                {settings.official_email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold-300"
              >
                {settings.store_address}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
              <span>{settings.store_hours}</span>
            </li>
          </ul>

          {/* STRICTLY 3 SOCIAL PLATFORMS ONLY: Facebook, Instagram, TikTok */}
          <div className="pt-1 flex items-center gap-2.5">
            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Amz Fragrance on Facebook"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-gold-500 hover:text-obsidian text-[11px] font-semibold transition-colors"
            >
              Facebook
            </a>
            <a
              href={settings.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Amz Fragrance on Instagram"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-gold-500 hover:text-obsidian text-[11px] font-semibold transition-colors"
            >
              Instagram
            </a>
            <a
              href={settings.tiktok_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Amz Fragrance on TikTok"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-gold-500 hover:text-obsidian text-[11px] font-semibold transition-colors"
            >
              TikTok
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Payment Strip */}
      <div className="border-t border-white/10 py-3.5 px-4 text-[11px] text-stone-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
            <span>© {new Date().getFullYear()} {settings.store_name} ®. All rights reserved.</span>
            <Link href="/privacy-policy/" className="hover:text-gold-300">Privacy</Link>
            <Link href="/terms/" className="hover:text-gold-300">Terms</Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-semibold">
            <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200">Cash on Delivery</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200">JazzCash</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200">EasyPaisa</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200">Visa / Mastercard</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-stone-200">PayPak</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
