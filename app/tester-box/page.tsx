"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FlaskConical } from 'lucide-react';
import { fetchProductsPage } from '@/lib/db';
import { useStore } from '@/lib/store-context';
import type { Product } from '@/lib/types';
import ProductCard, { ProductCardSkeleton } from '@/components/ProductCard';

export default function TesterBoxPage() {
  const { categories } = useStore();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductsPage({
      page: 1,
      pageSize: 8,
      categorySlug: 'tester-discovery-box',
      allCategories: categories,
    })
      .then((r) => setItems(r.items))
      .finally(() => setLoading(false));
  }, [categories]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-8 space-y-6">
      <div className="rounded-2xl bg-obsidian text-white p-6 sm:p-10 border border-gold-400/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-300 uppercase tracking-wider">
            <FlaskConical className="w-4 h-4" /> Risk-Free Skin Testing
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Discovery Tester & Sample Boxes
          </h1>
          <p className="text-xs sm:text-sm text-stone-300">
            Test 6 signature Extraits on your own skin and wardrobe before investing in a full 50ml or 100ml bottle.
          </p>
        </div>
        <Link href="/quiz/" className="px-5 py-3 rounded-xl bg-gold-500 text-obsidian text-xs font-bold shrink-0">
          Take Scent Quiz
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {loading
          ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
          : items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}
