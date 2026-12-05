import type { Metadata } from 'next';
import HomeClient from '@/components/HomeClient';

export const metadata: Metadata = {
  title: 'Amz Fragrance — Long-Lasting Perfumes, Oud & Cosmetics in Pakistan',
  description:
    'Shop Amz Fragrance (Scent beyond Time) in Lahore and across Pakistan. Long-lasting Extraits like Noir by Amz & Secret for You, alcohol-free Attars, Cosmetics & Gift Sets.',
  alternates: {
    canonical: 'https://amzfragrance.com/',
  },
};

export default function HomePage() {
  return <HomeClient />;
}
