import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions — Perfumes, Longevity & Delivery',
  description:
    'Direct answers about Amz Fragrance lasting power, alcohol-free attars, Cash on Delivery, Lahore store pickup, and our 15-day exchange policy.',
  alternates: { canonical: 'https://amzfragrance.com/faqs/' },
};

const FAQS = [
  {
    q: 'How long do Amz Fragrance Extraits last in Pakistani weather?',
    a: 'Signature Extraits like Noir by Amz and Secret for You carry 28%–34% perfume oil concentration, giving 10 to 14+ hours on fabric and 7 to 10 hours on skin.',
  },
  {
    q: 'Are your Attars 100% alcohol-free?',
    a: 'Yes. Every item in our Oud & Attars collection is a pure alcohol-free concentrated oil formulated for prayer, daily wear, and sensitive skin.',
  },
  {
    q: 'Do you offer Cash on Delivery across Pakistan?',
    a: 'Yes! We ship via COD, JazzCash, EasyPaisa, and Bank Transfer to Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, and nationwide. Orders over Rs. 3,000 qualify for free delivery.',
  },
  {
    q: 'Can I return or exchange a perfume if it is not for me?',
    a: 'We offer a 15-day hassle-free exchange or return on sealed bottles, plus free immediate replacement if a bottle arrives damaged in transit.',
  },
  {
    q: 'Where is your physical store located in Lahore?',
    a: 'Visit us daily from 8:00 AM to 12:00 AM at 30F1 Punjab Cooperative Housing Society, Ghazi Road, Lahore with free parking and card payments.',
  },
];

export default function FaqsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 lg:py-12 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-obsidian">Frequently Asked Questions</h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Clear answers about scent concentration, shipping across Pakistan, and returns.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item) => (
          <article key={item.q} className="rounded-xl border border-stone-200 bg-white p-5 space-y-1.5">
            <h2 className="font-serif text-lg font-bold text-obsidian">{item.q}</h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item.a}</p>
          </article>
        ))}
      </div>

      <div className="rounded-xl bg-stone-50 border border-stone-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs sm:text-sm font-semibold text-obsidian">Still need help choosing a perfume?</p>
        <div className="flex gap-2">
          <Link href="/quiz/" className="px-4 py-2 rounded-lg bg-obsidian text-white text-xs font-bold">Take Scent Quiz</Link>
          <Link href="/ask-perfume/" className="px-4 py-2 rounded-lg border border-stone-300 text-xs font-bold text-obsidian">Ask Specialist</Link>
        </div>
      </div>
    </div>
  );
}
