"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { RotateCcw, Sparkles } from 'lucide-react';
import { fetchProductsPage } from '@/lib/db';
import { useStore } from '@/lib/store-context';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

const STEPS = [
  {
    key: 'gender',
    question: '1. Who are you shopping for?',
    options: [
      { label: 'Men (Masculine)', val: 'Men' },
      { label: 'Women (Feminine)', val: 'Women' },
      { label: 'Unisex / Both', val: 'Unisex' },
    ],
  },
  {
    key: 'scent',
    question: '2. Which scent mood draws you in?',
    options: [
      { label: 'Woody & Smoky Oud', val: 'Oud' },
      { label: 'Floral & Romantic', val: 'Floral' },
      { label: 'Crisp Citrus & Fresh', val: 'Citrus' },
      { label: 'Sweet Amber & Vanilla', val: 'Sweet' },
    ],
  },
  {
    key: 'season',
    question: '3. When will you wear it most?',
    options: [
      { label: 'Hot Summer Days', val: 'Summer' },
      { label: 'Winter Nights & Weddings', val: 'Winter' },
      { label: 'Everyday All-Season', val: 'All Season' },
    ],
  },
  {
    key: 'budget',
    question: '4. Preferred price range?',
    options: [
      { label: 'Under Rs. 2,000', val: '2000' },
      { label: 'Rs. 2,000 – Rs. 3,000', val: '3000' },
      { label: 'Signature & Gift Sets (Any)', val: '0' },
    ],
  },
];

export default function QuizPage() {
  const { categories } = useStore();
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Product[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSelect = async (val: string) => {
    const current = STEPS[stepIdx];
    const nextAns = { ...answers, [current.key]: val };
    setAnswers(nextAns);

    if (stepIdx < STEPS.length - 1) {
      setStepIdx(stepIdx + 1);
      return;
    }

    setLoading(true);
    try {
      const res = await fetchProductsPage({
        page: 1,
        pageSize: 4,
        gender: nextAns.gender === 'Unisex' ? 'All' : nextAns.gender,
        scentFamily: nextAns.scent,
        maxPrice: Number(nextAns.budget || 0),
        allCategories: categories,
      });
      if (res.items.length === 0) {
        const fallback = await fetchProductsPage({ page: 1, pageSize: 4, sort: 'best_selling' });
        setResults(fallback.items);
      } else {
        setResults(res.items);
      }
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStepIdx(0);
    setAnswers({});
    setResults(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 lg:py-12 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-100 text-gold-700 text-xs font-bold uppercase">
          <Sparkles className="w-3.5 h-3.5" /> Interactive Scent Finder
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-obsidian">
          Find Your Signature Amz Fragrance
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Answer 4 quick questions to reveal perfumes and attars tailored to your style and Pakistani weather.
        </p>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl amz-shimmer" />
      ) : results ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="font-serif text-2xl font-bold text-obsidian">Recommended For You</h2>
            <button
              type="button"
              onClick={reset}
              className="px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="text-center">
            <Link href="/tester-box/" className="text-xs font-bold text-gold-700 underline">
              Still undecided? Try our 6-vial Discovery Tester Box first →
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6 sm:p-8 space-y-5">
          <div className="flex justify-between text-xs font-semibold text-stone-500">
            <span>Step {stepIdx + 1} of {STEPS.length}</span>
            <span>{Math.round(((stepIdx + 1) / STEPS.length) * 100)}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className="h-full bg-gold-500 transition-all duration-300"
              style={{ width: `${((stepIdx + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          <h2 className="font-serif text-2xl font-bold text-obsidian">{STEPS[stepIdx].question}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STEPS[stepIdx].options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleSelect(opt.val)}
                className="p-4 rounded-xl border border-stone-300 bg-white hover:border-obsidian hover:bg-obsidian hover:text-gold-300 text-left text-sm font-bold transition-all"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
