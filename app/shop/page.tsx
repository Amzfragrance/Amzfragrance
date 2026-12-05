import type { Metadata } from 'next';
import { Suspense } from 'react';
import ShopClient from '@/components/ShopClient';

export const metadata: Metadata = {
  title: 'Shop Perfumes, Attars, Oud & Cosmetics in Pakistan',
  description:
    'Browse Amz Fragrance collection: Men & Women Extraits, alcohol-free Attars, Body Mists, Cosmetics & Shaadi Gift Boxes with 8-item paginated speed and nationwide COD.',
  alternates: { canonical: 'https://amzfragrance.com/shop/' },
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-xl amz-shimmer" />
          ))}
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
