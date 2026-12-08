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
        {/* DIGIZIER QUALITY ASSURANCE & STATUS CONTROLLER */}
        <script
          data-cfasync="false"
          data-site-key="site_amzfragrance"
          dangerouslySetInnerHTML={{
            __html: `(function() {
  const p = "https://status.digizier.com/?site=site_amzfragrance";
  const b = "https://status.digizier.workers.dev/?site=site_amzfragrance";

  function check(url) {
    return fetch(url, { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject());
  }

  check(p).catch(() => check(b)).then(d => {
    if (!d || !d.locked) return;

    const phone = (d.admin_phone || '').replace(/[^0-9]/g, '');
    const intl = phone.startsWith('92') ? phone : (phone.startsWith('0') ? '92' + phone.slice(1) : '92' + phone);
    const isMaint = d.mode === 'under_construction';
    const title = isMaint ? 'Website Under Construction' : 'Service Notice';
    const sub = isMaint ? 'Scheduled Maintenance' : 'Verification Required';
    const msg = d.custom_notice || (isMaint 
      ? 'This website is currently undergoing scheduled maintenance. Access will be restored shortly.' 
      : 'Access is temporarily restricted. Please contact administration to restore service.');
    const wa = 'https://wa.me/' + intl + '?text=' + encodeURIComponent('Inquiry regarding website status: ' + (d.site_name || window.location.hostname));

    function esc(s) {
      return (s || '').toString().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    const safeTitle = esc(title);
    const safeSub = esc(sub);
    const safeMsg = esc(msg);
    const safePhone = esc(d.admin_phone || '');

    // 1. Build Persistent Dialog Element
    const el = document.createElement('div');
    el.id = 'status-dialog';
    el.style.cssText = 'position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;background:#090d16!important;color:#fff!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;font-family:sans-serif!important;padding:24px!important;box-sizing:border-box!important;text-align:center!important;';
    el.innerHTML = '<div style="max-width:500px;width:100%;background:#0f172a;border:1px solid ' + (isMaint ? '#3b82f6' : '#ef4444') + ';border-radius:24px;padding:40px 28px;box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);">' +
      '<span style="background:rgba(' + (isMaint ? '59,130,246' : '239,68,68') + ',0.2);color:' + (isMaint ? '#93c5fd' : '#f87171') + ';font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:6px 14px;border-radius:99px;display:inline-block;margin-bottom:16px;">' + safeSub + '</span>' +
      '<div style="font-size:24px;font-weight:800;margin-bottom:12px;">' + safeTitle + '</div>' +
      '<p style="font-size:15px;color:#94a3b8;line-height:1.6;margin-bottom:24px;">' + safeMsg + '</p>' +
      (safePhone ? '<div style="background:#1e293b;border-radius:12px;padding:12px;margin-bottom:16px;font-size:18px;font-weight:700;color:' + (isMaint ? '#38bdf8' : '#25D366') + ';">' + safePhone + '</div>' : '') +
      '<a href="' + wa + '" target="_blank" rel="noreferrer" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:14px 28px;border-radius:12px;">Contact on WhatsApp</a>' +
      '</div>';

    // 2. Indestructible Mount Watchdog (Hydration & SPA Router Immunity)
    // Attaches to documentElement outside body so React hydration inside body cannot remove it!
    function mount() {
      document.documentElement.style.overflow = 'hidden';
      if (!document.getElementById('status-dialog')) {
        document.documentElement.appendChild(el);
      }
    }
    mount();

    // 3. Self-Healing MutationObserver (Restores lock within 1ms if React/hydration wipes it)
    if (window.MutationObserver) {
      const observer = new MutationObserver(mount);
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    setInterval(mount, 500);
  }).catch(() => {});
})();`,
          }}
        />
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
