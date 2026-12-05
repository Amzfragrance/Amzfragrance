import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Gift, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Loyalty Rewards Club | Amz Fragrance',
  description:
    'Earn Amz Fragrance loyalty rewards, welcome discounts, and priority gift box perks on every perfume, attar & cosmetics order in Pakistan.',
  alternates: { canonical: 'https://amzfragrance.com/loyalty/' },
};

export default function LoyaltyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 lg:py-12 space-y-6">
      <div className="rounded-2xl bg-obsidian text-white p-6 sm:p-10 border border-gold-400/35 text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-300">
          <Award className="w-4 h-4" /> Amz Rewards Club
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold">Earn With Every Bottle</h1>
        <p className="text-xs sm:text-sm text-stone-300 max-w-xl mx-auto">
          Create an account and order using the same email or mobile number to unlock repeat-buyer vouchers, complimentary 5ml samples, and early access to seasonal Attars.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Gift, title: 'Welcome 7% Off', desc: 'Use code AMZWELCOME7 on your first order above Rs. 1,000.' },
          { icon: Sparkles, title: 'Free Delivery ≥ Rs.3k', desc: 'Automatic free nationwide courier shipping above Rs. 3,000.' },
          { icon: Award, title: 'VIP Gift Perks', desc: 'Priority ribbon gift packaging & festive Eid voucher drops.' },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-stone-200 bg-stone-50 p-5 space-y-2">
            <item.icon className="w-6 h-6 text-gold-700" />
            <h2 className="font-serif text-lg font-bold text-obsidian">{item.title}</h2>
            <p className="text-xs text-stone-600">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link href="/account/" className="inline-block px-6 py-3 rounded-xl bg-obsidian text-white text-xs font-bold">
          Sign In / Join Rewards
        </Link>
      </div>
    </div>
  );
}
