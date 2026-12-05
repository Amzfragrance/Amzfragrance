import type { Metadata } from 'next';
import { Suspense } from 'react';
import ProductDetailClient from '@/components/ProductDetailClient';

export const metadata: Metadata = {
  title: 'Fragrance & Cosmetics Details | Amz Fragrance',
  description:
    'Explore full scent notes, bottle sizes, longevity, customer reviews & nationwide Cash on Delivery on Amz Fragrance.',
};

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aspect-square rounded-2xl amz-shimmer" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 rounded amz-shimmer" />
            <div className="h-32 w-full rounded-xl amz-shimmer" />
          </div>
        </div>
      }
    >
      <ProductDetailClient />
    </Suspense>
  );
}
