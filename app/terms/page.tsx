import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions | Amz Fragrance',
  description: 'Terms of service, delivery guidelines, custom engraving rules, and 15-day return terms for Amz Fragrance.',
  alternates: { canonical: 'https://amzfragrance.com/terms/' },
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 lg:py-12 space-y-4 text-sm text-stone-700 leading-relaxed">
      <h1 className="font-serif text-3xl font-bold text-obsidian">Terms & Conditions</h1>
      <p>
        All prices on Amz Fragrance are listed in Pakistani Rupees (PKR). Free delivery applies automatically on qualifying orders above Rs. 3,000 unless otherwise noted on promotional vouchers.
      </p>
      <p>
        Custom-engraved bottles require advance payment confirmation and 1 additional processing day before dispatch; personalized engraved bottles cannot be returned unless damaged in transit.
      </p>
      <p>
        Standard sealed products qualify for our 15-day hassle-free exchange or return policy from the date of delivery.
      </p>
    </div>
  );
}
