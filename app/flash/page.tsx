import type { Metadata } from 'next';
import { Suspense } from 'react';
import ShopClient from '@/components/ShopClient';

export const metadata: Metadata = {
  title: 'Flash Deals — Limited Time Perfume & Attar Discounts',
  description:
    'Shop Amz Fragrance limited-time Flash Deals on Noir by Amz, Secret for You, Royal Oudh Attar & Luxury Gift Sets in Pakistan.',
  alternates: { canonical: 'https://amzfragrance.com/flash/' },
};

export default function FlashDealsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-xl amz-shimmer" />
          ))}
        </div>
      }
    >
      <ShopClient forcedFlash={true} />
    </Suspense>
  );
}
