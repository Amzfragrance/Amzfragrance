import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://amzfragrance.com';
  const lastModified = new Date('2026-12-05T12:00:00Z');

  const routes = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' as const },
    { path: '/shop/', priority: 0.9, changeFrequency: 'daily' as const },
    { path: '/flash/', priority: 0.9, changeFrequency: 'daily' as const },
    { path: '/tester-box/', priority: 0.85, changeFrequency: 'weekly' as const },
    { path: '/quiz/', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/visit-store/', priority: 0.85, changeFrequency: 'monthly' as const },
    { path: '/about/', priority: 0.75, changeFrequency: 'monthly' as const },
    { path: '/ask-perfume/', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/corporate-gifts/', priority: 0.75, changeFrequency: 'monthly' as const },
    { path: '/loyalty/', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/track-order/', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/returns/', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/faqs/', priority: 0.75, changeFrequency: 'monthly' as const },
    { path: '/privacy-policy/', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/terms/', priority: 0.3, changeFrequency: 'yearly' as const },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
