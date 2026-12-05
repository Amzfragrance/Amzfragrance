"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FlaskConical,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useStore } from '@/lib/store-context';
import {
  fetchAllPublicReviews,
  fetchBanners,
  fetchBrandLogos,
  fetchHomeFlashProducts,
  fetchHomeLatestProducts,
} from '@/lib/db';
import { getDbClient } from '@/lib/supabase';
import type { Banner, BrandLogo, Product, ProductReview } from '@/lib/types';
import ProductCard, { ProductCardSkeleton } from './ProductCard';
import ShimmerImage from './ShimmerImage';

export default function HomeClient() {
  const { settings, categories } = useStore();

  const [banners, setBanners] = useState<Banner[]>([]);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [loadingBanners, setLoadingBanners] = useState(true);

  const [flashDeals, setFlashDeals] = useState<Product[]>([]);
  const [loadingFlash, setLoadingFlash] = useState(true);

  const [latestProducts, setLatestProducts] = useState<Product[]>([]);
  const [loadingLatest, setLoadingLatest] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');

  const [brandLogos, setBrandLogos] = useState<BrandLogo[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);

  const catScrollerRef = useRef<HTMLDivElement | null>(null);
  const catPausedRef = useRef(false);

  const loadHomeData = async () => {
    try {
      const [b, f, l, bl, rv] = await Promise.all([
        fetchBanners(false),
        fetchHomeFlashProducts(4),
        fetchHomeLatestProducts(24),
        fetchBrandLogos(false),
        fetchAllPublicReviews(6),
      ]);
      setBanners(b);
      setFlashDeals(f);
      setLatestProducts(l);
      setBrandLogos(bl);
      setReviews(rv);
    } finally {
      setLoadingBanners(false);
      setLoadingFlash(false);
      setLoadingLatest(false);
    }
  };

  useEffect(() => {
    loadHomeData();
    const db = getDbClient();
    const ch = db
      .channel('amz-home-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchHomeFlashProducts(4).then(setFlashDeals).catch(() => {});
        fetchHomeLatestProducts(24).then(setLatestProducts).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'banners' }, () => {
        fetchBanners(false).then(setBanners).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'brand_logos' }, () => {
        fetchBrandLogos(false).then(setBrandLogos).catch(() => {});
      })
      .subscribe();
    return () => {
      db.removeChannel(ch);
    };
  }, []);

  // Auto-advance top banners every 5s
  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  const topMainCategories = useMemo(
    () => categories.filter((c) => !c.parent_id && c.show_in_top_categories && c.is_active),
    [categories]
  );

  // Determine whether Top Categories should auto-scroll:
  // Desktop: fixed when <= 4, scrolling when > 4. Mobile: always smoothly scrollable (2.5 visible).
  const shouldAutoScrollDesktop = topMainCategories.length > 4;

  // Smooth touch-friendly rAF auto-scroll for Top Categories (pauses on touch/hover, respects reduced motion)
  useEffect(() => {
    const el = catScrollerRef.current;
    if (!el || topMainCategories.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const step = () => {
      const isDesktop = window.innerWidth >= 1024;
      const shouldRun = !catPausedRef.current && (!isDesktop || shouldAutoScrollDesktop);
      if (shouldRun && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += 0.55;
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft = 0;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [topMainCategories.length, shouldAutoScrollDesktop]);

  const tabbedShowcase = useMemo(() => {
    if (activeTab === 'all') return latestProducts.slice(0, 8);
    return latestProducts
      .filter((p) => {
        if (activeTab === 'mens') return p.gender === 'Men';
        if (activeTab === 'womens') return p.gender === 'Women';
        if (activeTab === 'oud') return p.product_type === 'attar' || p.scent_family.toLowerCase().includes('oud');
        if (activeTab === 'cosmetics') return p.product_type === 'cosmetic';
        if (activeTab === 'gifts') return p.product_type === 'gift_set' || p.product_type === 'tester';
        return true;
      })
      .slice(0, 8);
  }, [activeTab, latestProducts]);

  const activeCategorySlugForTab = useMemo(() => {
    switch (activeTab) {
      case 'mens':
        return 'mens-perfumes';
      case 'womens':
        return 'womens-perfumes';
      case 'oud':
        return 'oud-and-attars';
      case 'cosmetics':
        return 'cosmetics-body-mists';
      case 'gifts':
        return 'luxury-gift-boxes';
      default:
        return '';
    }
  }, [activeTab]);

  return (
    <div className="bg-white">
      {/* 1. IMAGE-ONLY HERO BANNERS (Full image, zero text/buttons overlaid, responsive on mobile & desktop) */}
      <section aria-label="Featured Banners" className="relative w-full bg-obsidian overflow-hidden">
        {loadingBanners ? (
          <div className="w-full aspect-[16/7] sm:aspect-[16/6] amz-shimmer-dark" />
        ) : banners.length === 0 ? (
          <div className="w-full aspect-[16/7] sm:aspect-[16/6] bg-obsidian" />
        ) : (
          <div className="relative w-full aspect-[16/7] sm:aspect-[16/6] max-h-[540px] mx-auto">
            {banners.map((b, idx) => (
              <div
                key={b.id}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === bannerIdx ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
              >
                <img
                  src={b.image_url}
                  alt={b.title || 'Amz Fragrance Featured Collection'}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            ))}

            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous banner"
                  onClick={() => setBannerIdx((prev) => (prev - 1 + banners.length) % banners.length)}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next banner"
                  onClick={() => setBannerIdx((prev) => (prev + 1) % banners.length)}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Banner ${idx + 1}`}
                      onClick={() => setBannerIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === bannerIdx ? 'w-6 bg-gold-400' : 'w-2 bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* Primary Semantic Page Heading + Quick Value Bar */}
      <section className="bg-obsidian text-white py-5 px-4 border-b border-gold-500/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Amz Fragrance — Long-Lasting Perfumes, Oud & Cosmetics in Pakistan
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 mt-1">
              Scent beyond Time. Trademark Registered ® Lahore house offering 10+ hour Extraits, alcohol-free Attars & nationwide delivery.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/shop/"
              className="px-4 py-2.5 rounded-lg bg-gold-500 text-obsidian font-bold text-xs sm:text-sm hover:bg-gold-400 transition-colors inline-flex items-center gap-1.5"
            >
              Shop All <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/quiz/"
              className="px-3.5 py-2.5 rounded-lg border border-gold-400/45 text-gold-200 hover:bg-white/10 text-xs sm:text-sm font-semibold transition-colors"
            >
              Scent Quiz
            </Link>
          </div>
        </div>
      </section>

      {/* 2. EXPLORE TOP MAIN CATEGORIES (Mobile ~2.5 visible smooth touch+auto scroll; Desktop fixed <=4 else auto-scroll) */}
      <section className="py-7 lg:py-11 px-3 sm:px-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian">
              Explore Main Categories
            </h2>
            <p className="text-xs text-stone-500">Tap any collection to browse perfumes, attars & cosmetics</p>
          </div>
          <Link
            href="/shop/"
            className="text-xs font-bold text-gold-700 hover:text-obsidian inline-flex items-center gap-1 shrink-0"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {topMainCategories.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-square rounded-2xl amz-shimmer" />
            ))}
          </div>
        ) : !shouldAutoScrollDesktop ? (
          <>
            {/* Desktop fixed grid when <= 4 categories */}
            <div className="hidden lg:grid lg:grid-cols-4 gap-5">
              {topMainCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop/?category=${encodeURIComponent(cat.slug)}`}
                  className="group rounded-2xl border border-stone-200 bg-white overflow-hidden hover:border-gold-400 transition-all shadow-sm"
                >
                  <ShimmerImage
                    src={cat.image_url}
                    alt={cat.name}
                    aspectClass="aspect-square"
                    className="group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="p-3 text-center">
                    <h3 className="font-serif text-base font-bold text-obsidian">{cat.name}</h3>
                  </div>
                </Link>
              ))}
            </div>

            {/* Mobile ~2.5 visible continuous scrollable strip */}
            <div
              ref={catScrollerRef}
              onMouseEnter={() => { catPausedRef.current = true; }}
              onMouseLeave={() => { catPausedRef.current = false; }}
              onTouchStart={() => { catPausedRef.current = true; }}
              onTouchEnd={() => { setTimeout(() => { catPausedRef.current = false; }, 1600); }}
              className="lg:hidden flex gap-3 overflow-x-auto no-scrollbar pb-1"
            >
              {[...topMainCategories, ...topMainCategories].map((cat, idx) => (
                <Link
                  key={`${cat.id}-${idx}`}
                  href={`/shop/?category=${encodeURIComponent(cat.slug)}`}
                  className="shrink-0 w-[39vw] max-w-[175px] rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm"
                >
                  <ShimmerImage src={cat.image_url} alt={cat.name} aspectClass="aspect-square" />
                  <div className="p-2 text-center">
                    <h3 className="font-serif text-xs sm:text-sm font-bold text-obsidian truncate">
                      {cat.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          /* Desktop (>4 categories) AND Mobile (~2.5 categories) smooth finger-scrollable + auto-scrolling strip */
          <div
            ref={catScrollerRef}
            onMouseEnter={() => { catPausedRef.current = true; }}
            onMouseLeave={() => { catPausedRef.current = false; }}
            onTouchStart={() => { catPausedRef.current = true; }}
            onTouchEnd={() => { setTimeout(() => { catPausedRef.current = false; }, 1800); }}
            className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1"
          >
            {[...topMainCategories, ...topMainCategories].map((cat, idx) => (
              <Link
                key={`${cat.id}-${idx}`}
                href={`/shop/?category=${encodeURIComponent(cat.slug)}`}
                className="group shrink-0 w-[39vw] sm:w-[220px] lg:w-[215px] rounded-2xl border border-stone-200 bg-white overflow-hidden hover:border-gold-400 transition-all shadow-sm"
              >
                <ShimmerImage
                  src={cat.image_url}
                  alt={cat.name}
                  aspectClass="aspect-square"
                  className="group-hover:scale-105 transition-transform duration-300"
                />
                <div className="p-2.5 sm:p-3 text-center">
                  <h3 className="font-serif text-xs sm:text-base font-bold text-obsidian truncate">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. FLASH DEALS SECTION (Top 4 newest flash products + mobile-responsive Flash button) */}
      <section className="py-7 lg:py-11 px-3 sm:px-6 bg-stone-50 border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-crimson-600 text-white flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 fill-current" />
              </span>
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian leading-tight">
                  Flash Deals
                </h2>
                <p className="text-[11px] sm:text-xs text-stone-500">
                  Limited-time signature savings across Pakistan
                </p>
              </div>
            </div>

            <Link
              href="/flash/"
              className="px-3.5 py-2 rounded-lg bg-crimson-600 text-white hover:bg-crimson-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors shadow-sm"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>View All Flash</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {loadingFlash
              ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
              : flashDeals.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>
      </section>

      {/* 4. TABBED COLLECTION SHOWCASE (Strictly 8 products on Home -> Redirects to Category Shop Page) */}
      <section className="py-7 lg:py-12 px-3 sm:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-5">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian">
              Signature Fragrances & Cosmetics
            </h2>
            <p className="text-xs text-stone-500">
              Showing newest 8 creations — tap any category tab or explore the full catalog
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'All Latest' },
              { id: 'mens', label: 'Men' },
              { id: 'womens', label: 'Women' },
              { id: 'oud', label: 'Oud & Attars' },
              { id: 'cosmetics', label: 'Cosmetics' },
              { id: 'gifts', label: 'Gift Sets' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-obsidian text-gold-300 border border-gold-400/50'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {loadingLatest
            ? [1, 2, 3, 4, 5, 6, 7, 8].map((n) => <ProductCardSkeleton key={n} />)
            : tabbedShowcase.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>

        <div className="mt-6 text-center">
          <Link
            href={
              activeCategorySlugForTab
                ? `/shop/?category=${encodeURIComponent(activeCategorySlugForTab)}`
                : '/shop/'
            }
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-obsidian text-white hover:bg-gold-600 text-xs sm:text-sm font-bold transition-colors shadow-sm"
          >
            <span>Explore All Products (8 per page)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 5. "DON'T KNOW WHERE TO START?" HELPER BANNER */}
      <section className="px-3 sm:px-6 max-w-7xl mx-auto mb-7 lg:mb-10">
        <div className="rounded-2xl bg-gradient-to-br from-obsidian via-charcoal to-obsidian text-white p-6 sm:p-9 border border-gold-400/35 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="max-w-xl text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-gold-300 font-bold mb-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Personal Scent Matcher
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Not Sure Which Fragrance Fits You?
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 mt-1.5">
              Answer 5 quick questions about your climate, routine, and mood—or order our 6-vial Tester Box to experience them on skin first.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/tester-box/"
              className="px-5 py-3 rounded-xl bg-white text-obsidian hover:bg-gold-100 text-xs sm:text-sm font-bold transition-colors"
            >
              Try Tester Box
            </Link>
            <Link
              href="/quiz/"
              className="px-5 py-3 rounded-xl bg-gold-500 text-obsidian hover:bg-gold-400 text-xs sm:text-sm font-bold transition-colors"
            >
              Take Scent Quiz
            </Link>
          </div>
        </div>
      </section>

      {/* 6. AUTHORIZED TRUST & QUALITY STRIP (Smooth Continuous Marquee) */}
      <section aria-label="Authorized Quality Promises" className="bg-obsidian text-white py-5 border-y border-gold-500/25 overflow-hidden">
        <div className="amz-marquee-wrap overflow-hidden">
          <div className="amz-marquee-track items-center gap-4 px-2" style={{ ['--marquee-duration' as string]: '24s' }}>
            {[...(brandLogos.length ? brandLogos : []), ...(brandLogos.length ? brandLogos : [])].map((b, i) => (
              <div
                key={`${b.id}-${i}`}
                className="shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-charcoal border border-gold-400/25"
              >
                {b.image_url ? (
                  <img src={b.image_url} alt={b.name} className="w-8 h-8 rounded object-contain bg-white/10 p-1" />
                ) : (
                  <Award className="w-5 h-5 text-gold-400 shrink-0" />
                )}
                <div>
                  <p className="text-xs font-bold text-gold-200 whitespace-nowrap">{b.name}</p>
                  {b.subtitle && <p className="text-[10px] text-stone-400 whitespace-nowrap">{b.subtitle}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. 5-POINT BRAND PROMISE (2-column compact on mobile) */}
      <section className="py-7 lg:py-10 px-3 sm:px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {[
            { icon: Award, title: 'Trademark ®', sub: 'Registered Pakistani House' },
            { icon: Clock, title: '10+ Hr Stay', sub: 'Aged Extrait Concentrates' },
            { icon: FlaskConical, title: 'Safe Formulas', sub: 'Skin-Friendly Cosmetics & Mists' },
            { icon: RefreshCw, title: '15-Day Return', sub: 'Easy Exchange Promise' },
            { icon: Truck, title: 'Free Over Rs.3k', sub: 'Cash on Delivery Nationwide' },
          ].map((item, idx) => (
            <div
              key={item.title}
              className={`rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 flex items-center gap-3 ${
                idx === 4 ? 'col-span-2 lg:col-span-1' : ''
              }`}
            >
              <item.icon className="w-5 h-5 text-gold-700 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-obsidian truncate">{item.title}</p>
                <p className="text-[11px] text-stone-500 leading-snug">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. GOOGLE 4.9★ REVIEWS & LAHORE FLAGSHIP STORE */}
      <section className="py-7 lg:py-12 px-3 sm:px-6 bg-stone-50 border-t border-stone-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Reviews */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-700 uppercase tracking-wider">
                  <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" /> 4.9 / 5 Google Rated
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian">
                  What Pakistani Fragrance Lovers Say
                </h2>
              </div>
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-obsidian underline hover:text-gold-700"
              >
                View Google Reviews
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reviews.slice(0, 4).map((r) => (
                <div key={r.id} className="rounded-xl bg-white border border-stone-200 p-4 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-gold-500">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    {r.is_verified_google && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Google Review
                      </span>
                    )}
                  </div>
                  {r.title && <p className="text-xs font-bold text-obsidian">{r.title}</p>}
                  <p className="text-xs text-stone-600 leading-relaxed">{r.comment}</p>
                  <p className="text-[11px] font-semibold text-stone-500">
                    — {r.author_name}, {r.city}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Lahore Store Card + Nationwide Delivery Table (People-first SEO data table) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-obsidian text-white p-5 sm:p-6 border border-gold-400/35 space-y-3">
              <div className="flex items-center gap-2 text-gold-300 text-xs font-bold uppercase tracking-wider">
                <MapPin className="w-4 h-4" /> Visit Our Lahore Flagship Store
              </div>
              <h3 className="font-serif text-xl font-bold">{settings.store_name} — Ghazi Road</h3>
              <p className="text-xs text-stone-300 leading-relaxed">{settings.store_address}</p>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-300 pt-1">
                <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-gold-300 font-semibold block">Timings</span>
                  8:00 AM – 12:00 AM Daily
                </div>
                <div className="p-2.5 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-gold-300 font-semibold block">Facilities</span>
                  Free Parking • In-Store Pickup
                </div>
              </div>
              <div className="flex gap-2.5 pt-1">
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 rounded-lg bg-gold-500 text-obsidian text-center text-xs font-bold hover:bg-gold-400 transition-colors"
                >
                  Get Directions
                </a>
                <Link
                  href="/visit-store/"
                  className="flex-1 py-2.5 rounded-lg border border-gold-400/40 text-gold-200 text-center text-xs font-semibold hover:bg-white/10 transition-colors"
                >
                  Store Details
                </Link>
              </div>
            </div>

            {/* Nationwide Delivery Timelines & Rates Table */}
            <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
              <div className="px-4 py-2.5 bg-stone-100 border-b border-stone-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gold-700" />
                <h3 className="text-xs font-bold text-obsidian uppercase tracking-wide">
                  Pakistan Delivery Rates & Timelines (Dec 2026)
                </h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="px-3.5 py-2 font-semibold">City / Region</th>
                    <th className="px-3.5 py-2 font-semibold">Est. Time</th>
                    <th className="px-3.5 py-2 font-semibold">Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  <tr>
                    <td className="px-3.5 py-2 font-medium">Lahore (Local)</td>
                    <td className="px-3.5 py-2">Same / Next Day</td>
                    <td className="px-3.5 py-2">Rs. {settings.base_shipping_fee} (Free ≥ 3,000)</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-medium">Karachi, Islamabad, Rawalpindi</td>
                    <td className="px-3.5 py-2">2–3 Working Days</td>
                    <td className="px-3.5 py-2">Rs. {settings.base_shipping_fee} (Free ≥ 3,000)</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-medium">Faisalabad, Multan, Peshawar & All PK</td>
                    <td className="px-3.5 py-2">2–4 Working Days</td>
                    <td className="px-3.5 py-2">Rs. {settings.base_shipping_fee} (Free ≥ 3,000)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
