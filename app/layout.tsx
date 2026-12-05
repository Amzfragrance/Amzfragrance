import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/lib/store-context';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import MobileBottomNav from '@/components/MobileBottomNav';
import FloatingSupport from '@/components/FloatingSupport';
import ScrollToTop from '@/components/ScrollToTop';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://amzfragrance.com';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B0B0D',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Amz Fragrance — Long-Lasting Perfumes, Oud & Cosmetics in Pakistan',
    template: '%s | Amz Fragrance',
  },
  description:
    'Shop Amz Fragrance (Scent beyond Time) — Trademark Registered Pakistani perfume, alcohol-free attar, oud & cosmetics house in Lahore. Free delivery over Rs. 3,000.',
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: siteUrl,
    siteName: 'Amz Fragrance',
    title: 'Amz Fragrance — Scent Beyond Time | Perfumes & Cosmetics Pakistan',
    description:
      'Long-lasting Extraits, alcohol-free Attars, Royal Ouds & Cosmetics crafted in Lahore with nationwide Cash on Delivery.',
    images: [{ url: '/images/og-share.webp', width: 1200, height: 630, alt: 'Amz Fragrance — Scent Beyond Time' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Amz Fragrance — Scent Beyond Time',
    description: 'Long-lasting Perfumes, Attars & Cosmetics in Pakistan.',
    images: ['/images/og-share.webp'],
  },
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'HealthAndBeautyBusiness',
    name: 'Amz Fragrance',
    alternateName: 'AMZ Fragrance — Scent Beyond Time',
    url: siteUrl,
    logo: `${siteUrl}/images/amz-logo.webp`,
    image: `${siteUrl}/images/og-share.webp`,
    telephone: '+923264644827',
    email: 'amzfragrance24hours@gmail.com',
    priceRange: 'Rs. 980 - Rs. 6,850',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '30F1 Punjab Cooperative Housing Society, Ghazi Road',
      addressLocality: 'Lahore',
      addressRegion: 'Punjab',
      addressCountry: 'PK',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00',
        closes: '23:59',
      },
    ],
    sameAs: [
      'https://www.facebook.com/amzfragrance.official',
      'https://www.instagram.com/amzfragrance.offical',
      'https://www.tiktok.com/@amz.fragrance.official',
    ],
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'PK',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 15,
      returnMethod: 'https://schema.org/ReturnByMail',
      returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Amz Fragrance',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/shop/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en" className={`${jakarta.variable} ${cormorant.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c'),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body className="font-sans antialiased bg-white text-obsidian min-h-screen flex flex-col">
        <StoreProvider>
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <MobileBottomNav />
          <FloatingSupport />
        </StoreProvider>
      </body>
    </html>
  );
}
