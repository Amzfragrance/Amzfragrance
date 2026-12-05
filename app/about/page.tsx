import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, CheckCircle2, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Amz Fragrance — Scent Beyond Time | Trademark Registered',
  description:
    'Learn about Amz Fragrance — a trademark registered Pakistani perfume and cosmetics house in Lahore creating 10+ hour Extraits, Attars & Gift Sets.',
  alternates: { canonical: 'https://amzfragrance.com/about/' },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 lg:py-12 space-y-8">
      <div className="space-y-3 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-100 text-gold-700 text-xs font-bold">
          <Award className="w-3.5 h-3.5" /> Trademark Registered ®
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-obsidian">
          Amz Fragrance — Scent Beyond Time
        </h1>
        <p className="text-sm text-stone-600 max-w-2xl mx-auto leading-relaxed">
          Based at Ghazi Road, Lahore, Amz Fragrance formulates high-concentration Extraits, pure alcohol-free Attars, and everyday cosmetics built for Pakistani weather at honest prices.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { num: '30%+', label: 'Extrait Oil Concentration for lasting projection' },
          { num: '4.9 ★', label: 'Verified Google Business rating in Lahore' },
          { num: '15 Days', label: 'Straightforward exchange & return policy' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-stone-200 bg-stone-50 p-5 text-center space-y-1">
            <p className="font-serif text-3xl font-bold text-gold-700">{s.num}</p>
            <p className="text-xs text-stone-600">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 text-sm text-stone-700 leading-relaxed">
        <h2 className="font-serif text-2xl font-bold text-obsidian flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-gold-700" /> Why We Formulate Differently
        </h2>
        <p>
          Pakistani heat, humidity, and long workdays quickly fade weak imported sprays. Every bottle at Amz Fragrance is aged (macerated) in small batches using fine French and Arabian aromatic oils so signature blends like <strong>Noir by Amz</strong> and <strong>Secret for You</strong> stay noticeable on collars and wrists well past 10 hours.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs font-medium">
          {[
            'IFRA-compliant skin-safe carrier oils',
            'Alcohol-free Attars & Royal Ouds available',
            'Dedicated Cosmetics & Body Mist beauty care line',
            'Nationwide Cash on Delivery + Lahore walk-in showroom',
          ].map((point) => (
            <li key={point} className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <div className="pt-3 flex flex-wrap gap-3">
          <Link href="/shop/" className="px-5 py-2.5 rounded-xl bg-obsidian text-white text-xs font-bold">
            Shop Signature Scents
          </Link>
          <Link href="/visit-store/" className="px-5 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-obsidian">
            Visit Ghazi Road Store
          </Link>
        </div>
      </div>
    </div>
  );
}
