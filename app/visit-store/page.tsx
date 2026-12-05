import type { Metadata } from 'next';
import Link from 'next/link';
import { Car, Clock, CreditCard, MapPin, Phone, ShoppingBag } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Visit Our Lahore Perfume Store — Ghazi Road Flagship',
  description:
    'Visit Amz Fragrance at 30F1 Punjab Cooperative Housing Society, Ghazi Road, Lahore. Open daily 8:00 AM – 12:00 AM with free parking, in-store pickup & card payments.',
  alternates: { canonical: 'https://amzfragrance.com/visit-store/' },
};

export default function VisitStorePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 lg:py-12 space-y-8">
      <div className="rounded-2xl bg-obsidian text-white p-6 sm:p-10 border border-gold-400/35 space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-300">
          <MapPin className="w-4 h-4" /> Lahore Flagship Showroom
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">
          Visit Amz Fragrance — Ghazi Road, Lahore
        </h1>
        <p className="text-sm text-stone-300 max-w-2xl">
          Test Noir by Amz, Secret for You, Royal Oudh Attars, and our Cosmetics collection in person. Open daily from morning till midnight.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-obsidian">Store Address & Hours</h2>
          <div className="space-y-3 text-sm text-stone-700">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold-700 shrink-0 mt-1" />
              <span>30F1 Punjab Cooperative Housing Society, Ghazi Road, Lahore, Pakistan</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-gold-700 shrink-0 mt-1" />
              <span>Open Monday to Sunday: 8:00 AM – 12:00 AM (Midnight)</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-gold-700 shrink-0 mt-1" />
              <a href="tel:03264644827" className="font-bold text-obsidian hover:text-gold-700">03264644827</a>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="https://share.google/W9MlzF98mT5ETDUXb"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-obsidian text-white text-xs font-bold hover:bg-gold-600 transition-colors"
            >
              Open in Google Maps
            </a>
            <Link href="/shop/" className="px-5 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-obsidian">
              Browse Catalog Online
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Car, title: 'Free Parking', desc: 'Convenient doorstep parking right outside the store.' },
            { icon: ShoppingBag, title: 'In-Store Pickup', desc: 'Order online and pick up fresh within the hour.' },
            { icon: CreditCard, title: 'Cards & Cash', desc: 'Visa, Mastercard, PayPak, JazzCash & EasyPaisa.' },
            { icon: Clock, title: 'Late Hours', desc: 'Open till 12:00 AM daily for evening shoppers.' },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-1.5">
              <f.icon className="w-5 h-5 text-gold-700" />
              <h3 className="text-sm font-bold text-obsidian">{f.title}</h3>
              <p className="text-xs text-stone-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
