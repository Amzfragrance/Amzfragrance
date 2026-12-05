"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { formatPKR, instantSearchProducts } from '@/lib/db';
import type { CategoryNode, Product } from '@/lib/types';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    settings,
    categoryTree,
    cartCount,
    wishlistIds,
    setIsCartOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  } = useStore();

  const [annIndex, setAnnIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [supportMenuOpen, setSupportMenuOpen] = useState(false);
  const [expandedCatIds, setExpandedCatIds] = useState<Record<string, boolean>>({});
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    const msgs = settings.announcement_messages;
    if (!msgs || msgs.length <= 1) return;
    const timer = setInterval(() => {
      setAnnIndex((prev) => (prev + 1) % msgs.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [settings.announcement_messages]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const res = await instantSearchProducts(searchQuery, 6);
        setSearchResults(res);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShopMenuOpen(false);
    setSupportMenuOpen(false);
    setShowDropdown(false);
  }, [pathname, setIsMobileMenuOpen]);

  if (isAdminRoute) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setShowDropdown(false);
    router.push(`/shop/?q=${encodeURIComponent(q)}`);
  };

  const toggleMobileCat = (id: string) => {
    setExpandedCatIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderMobileSubtree = (nodes: CategoryNode[], depth = 0) =>
    nodes.map((node) => {
      const hasChildren = node.children && node.children.length > 0;
      const isOpen = !!expandedCatIds[node.id];
      return (
        <div key={node.id} className={depth > 0 ? 'pl-3 border-l border-gold-400/20 ml-2' : ''}>
          <div className="flex items-center justify-between py-2">
            <Link
              href={depth === 0 ? `/shop/?category=${node.slug}` : `/shop/?sub=${node.slug}`}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`text-sm ${depth === 0 ? 'font-semibold text-white' : 'text-stone-300'} hover:text-gold-300`}
            >
              {node.name}
            </Link>
            {hasChildren && (
              <button
                type="button"
                aria-label={`Toggle ${node.name} subcategories`}
                onClick={() => toggleMobileCat(node.id)}
                className="p-1.5 text-gold-300"
              >
                <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
              </button>
            )}
          </div>
          {hasChildren && isOpen && <div className="pb-1">{renderMobileSubtree(node.children, depth + 1)}</div>}
        </div>
      );
    });

  const announcements = settings.announcement_messages?.length
    ? settings.announcement_messages
    : ['Free Delivery on orders over Rs. 3,000'];

  return (
    <header className="sticky top-0 z-50 bg-obsidian text-white border-b border-gold-500/25 shadow-md">
      {/* Top Announcement Strip */}
      <div className="bg-black text-gold-200 text-[11px] sm:text-xs py-1.5 px-3 flex items-center justify-center gap-2 border-b border-gold-500/20 font-medium tracking-wide">
        <span className="truncate">{announcements[annIndex % announcements.length]}</span>
        {settings.welcome_offer_enabled && (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('amz-open-offer'))}
            className="shrink-0 px-2 py-0.5 rounded-full bg-crimson-600 text-white text-[10px] font-bold hover:bg-crimson-700 transition-colors"
          >
            Get {settings.welcome_offer_percent}% Off
          </button>
        )}
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Mobile Hamburger + Desktop Search */}
        <div className="flex items-center gap-2 lg:w-[34%]">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setIsMobileMenuOpen(true)}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-gold-400/30 text-gold-200 hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop Search Box */}
          <div ref={searchWrapRef} className="hidden lg:block relative w-full max-w-sm">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder="Search perfumes, attar, oud, gift..."
                aria-label="Search fragrances and cosmetics"
                className="w-full h-10 pl-3.5 pr-10 rounded-full bg-white/10 border border-gold-400/30 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:border-gold-400 focus:bg-charcoal"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-gold-300 hover:bg-gold-500/20"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {showDropdown && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-12 bg-white text-obsidian rounded-xl shadow-2xl border border-stone-200 overflow-hidden z-[60]">
                {searching ? (
                  <div className="p-3 space-y-2">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-11 rounded-lg amz-shimmer" />
                    ))}
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-4 text-xs text-stone-500 text-center">
                    No matching scent found. Try &ldquo;oud&rdquo;, &ldquo;men&rdquo;, &ldquo;women&rdquo;, or{' '}
                    <Link href="/ask-perfume/" className="text-gold-700 font-semibold underline">
                      Request a Perfume
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
                    {searchResults.map((p) => (
                      <Link
                        key={p.id}
                        href={`/product/?slug=${encodeURIComponent(p.slug)}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 p-2.5 hover:bg-gold-50 transition-colors"
                      >
                        <img
                          src={p.cover_image_url}
                          alt={p.title}
                          className="w-11 h-11 rounded-lg object-cover bg-stone-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-obsidian truncate">{p.title}</p>
                          <p className="text-[11px] text-stone-500 truncate">{p.short_tagline}</p>
                        </div>
                        <span className="text-xs font-bold text-crimson-600 shrink-0">
                          {formatPKR(p.base_price)}
                        </span>
                      </Link>
                    ))}
                    <Link
                      href={`/shop/?q=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => setShowDropdown(false)}
                      className="block p-2.5 text-center text-xs font-semibold text-gold-700 bg-stone-50 hover:bg-gold-50"
                    >
                      View all results for &ldquo;{searchQuery.trim()}&rdquo;
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Center Brand Logo */}
        <Link href="/" className="flex items-center justify-center shrink-0" aria-label="Amz Fragrance Home">
          <img
            src="/images/amz-logo-darkbg.webp"
            alt="AMZ Fragrance — Scent Beyond Time"
            width={150}
            height={54}
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </Link>

        {/* Right Actions */}
        <div className="flex items-center justify-end gap-1 sm:gap-2 lg:w-[34%]">
          <Link
            href="/account/"
            prefetch={false}
            aria-label="My Account"
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-stone-200 hover:text-gold-300 hover:bg-white/10 transition-colors"
          >
            <User className="w-5 h-5" />
          </Link>

          <Link
            href="/shop/?view=wishlist"
            prefetch={false}
            aria-label="Wishlist"
            className="hidden sm:flex relative min-w-[44px] min-h-[44px] rounded-full items-center justify-center text-stone-200 hover:text-gold-300 hover:bg-white/10 transition-colors"
          >
            <Heart className="w-5 h-5" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-gold-500 text-obsidian text-[10px] font-bold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping bag"
            className="relative min-w-[44px] min-h-[44px] px-2.5 rounded-full bg-gold-500/15 border border-gold-400/35 flex items-center justify-center gap-1.5 text-gold-200 hover:bg-gold-500 hover:text-obsidian transition-colors"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs font-bold">{cartCount}</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="lg:hidden px-3 pb-2.5 relative">
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            placeholder="Search perfume, attar, mardana, ladies, gift..."
            aria-label="Search fragrances on mobile"
            className="w-full h-10 pl-3.5 pr-10 rounded-full bg-white/10 border border-gold-400/30 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:border-gold-400"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-gold-300"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {showDropdown && searchQuery.trim().length >= 2 && (
          <div className="absolute left-3 right-3 top-11 bg-white text-obsidian rounded-xl shadow-2xl border border-stone-200 overflow-hidden z-[60]">
            {searching ? (
              <div className="p-3 space-y-2">
                {[1, 2].map((n) => (
                  <div key={n} className="h-11 rounded-lg amz-shimmer" />
                ))}
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-3.5 text-xs text-stone-500 text-center">
                No match found. Try &ldquo;Noir&rdquo;, &ldquo;Oud&rdquo;, or &ldquo;Mist&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto">
                {searchResults.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/?slug=${encodeURIComponent(p.slug)}`}
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-2.5 p-2.5 hover:bg-gold-50"
                  >
                    <img src={p.cover_image_url} alt={p.title} className="w-10 h-10 rounded-md object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-obsidian truncate">{p.title}</p>
                      <p className="text-[11px] text-stone-500 truncate">{p.short_tagline}</p>
                    </div>
                    <span className="text-xs font-bold text-crimson-600 shrink-0">{formatPKR(p.base_price)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Desktop Navigation Menu Bar */}
      <nav aria-label="Main navigation" className="hidden lg:block border-t border-white/10 bg-charcoal/95">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-center gap-6 text-xs font-semibold tracking-wide uppercase">
          {/* Shop Mega Dropdown (Daraz-style nested tree) */}
          <div
            className="relative"
            onMouseEnter={() => setShopMenuOpen(true)}
            onMouseLeave={() => setShopMenuOpen(false)}
          >
            <Link
              href="/shop/"
              className="py-3 inline-flex items-center gap-1 text-gold-300 hover:text-white transition-colors"
            >
              Shop All <ChevronDown className="w-3.5 h-3.5" />
            </Link>
            {shopMenuOpen && (
              <div className="absolute left-0 top-full w-[680px] bg-white text-obsidian rounded-b-xl shadow-2xl border border-stone-200 p-5 grid grid-cols-3 gap-4 z-50 normal-case tracking-normal">
                {categoryTree.map((main) => (
                  <div key={main.id} className="space-y-1.5">
                    <Link
                      href={`/shop/?category=${main.slug}`}
                      className="text-sm font-bold text-obsidian hover:text-gold-700 block border-b border-stone-100 pb-1"
                    >
                      {main.name}
                    </Link>
                    {main.children.map((sub) => (
                      <div key={sub.id} className="pl-1 space-y-1">
                        <Link
                          href={`/shop/?sub=${sub.slug}`}
                          className="text-xs font-medium text-stone-700 hover:text-gold-700 block"
                        >
                          {sub.name}
                        </Link>
                        {sub.children.map((sub2) => (
                          <Link
                            key={sub2.id}
                            href={`/shop/?sub=${sub2.slug}`}
                            className="text-[11px] text-stone-500 hover:text-gold-700 block pl-2"
                          >
                            • {sub2.name}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link href="/shop/?category=cosmetics-body-mists" className="py-3 text-stone-200 hover:text-gold-300">
            Cosmetics
          </Link>
          <Link href="/shop/?category=luxury-gift-boxes" className="py-3 text-stone-200 hover:text-gold-300">
            Gift Boxes
          </Link>
          <Link href="/shop/?maxPrice=2000" className="py-3 text-stone-200 hover:text-gold-300">
            Under Rs. 2,000
          </Link>
          <Link href="/shop/?category=oud-and-attars" className="py-3 text-stone-200 hover:text-gold-300">
            Oud & Attars
          </Link>
          <Link href="/flash/" className="py-3 text-crimson-500 hover:text-red-400 inline-flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-current" /> Flash Deals
          </Link>
          <Link href="/tester-box/" className="py-3 text-stone-200 hover:text-gold-300">
            Tester Box
          </Link>
          <Link href="/quiz/" className="py-3 text-stone-200 hover:text-gold-300">
            Scent Quiz
          </Link>
          <Link href="/loyalty/" className="py-3 text-stone-200 hover:text-gold-300">
            Loyalty
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setSupportMenuOpen(true)}
            onMouseLeave={() => setSupportMenuOpen(false)}
          >
            <button
              type="button"
              className="py-3 inline-flex items-center gap-1 text-stone-200 hover:text-gold-300 uppercase"
            >
              Contact & Care <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {supportMenuOpen && (
              <div className="absolute right-0 top-full w-56 bg-white text-obsidian rounded-b-xl shadow-2xl border border-stone-200 py-2 z-50 normal-case tracking-normal text-xs font-medium">
                <Link href="/visit-store/" className="block px-4 py-2 hover:bg-gold-50">
                  Visit Our Lahore Store
                </Link>
                <Link href="/track-order/" className="block px-4 py-2 hover:bg-gold-50">
                  Track Your Order
                </Link>
                <Link href="/returns/" className="block px-4 py-2 hover:bg-gold-50">
                  Return & Exchange Form
                </Link>
                <Link href="/ask-perfume/" className="block px-4 py-2 hover:bg-gold-50">
                  Ask For A Perfume
                </Link>
                <Link href="/corporate-gifts/" className="block px-4 py-2 hover:bg-gold-50">
                  Wedding & Corporate Gifts
                </Link>
                <Link href="/about/" className="block px-4 py-2 hover:bg-gold-50">
                  About Amz Fragrance
                </Link>
                <Link href="/faqs/" className="block px-4 py-2 hover:bg-gold-50">
                  FAQs
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Slide-Out Navigation Drawer (hides bottom mobile nav when open) */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[84%] max-w-sm bg-obsidian text-white h-full overflow-y-auto p-4 flex flex-col justify-between border-r border-gold-400/25">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <img src="/images/amz-logo-darkbg.webp" alt="Amz Fragrance" className="h-9 w-auto" />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-stone-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-[11px] uppercase tracking-widest text-gold-400 font-bold mb-2">
                  Shop Categories
                </p>
                {renderMobileSubtree(categoryTree)}
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-2 text-xs font-semibold">
                <Link
                  href="/flash/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-crimson-600/20 border border-crimson-600/40 text-red-300 flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" /> Flash Deals
                </Link>
                <Link
                  href="/shop/?maxPrice=2000"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-gold-200"
                >
                  Under Rs. 2,000
                </Link>
                <Link
                  href="/tester-box/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10"
                >
                  Tester Box
                </Link>
                <Link
                  href="/quiz/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10"
                >
                  Scent Quiz
                </Link>
                <Link
                  href="/track-order/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10"
                >
                  Track Order
                </Link>
                <Link
                  href="/visit-store/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10"
                >
                  Lahore Store
                </Link>
                <Link
                  href="/ask-perfume/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10"
                >
                  Ask Perfume
                </Link>
                <Link
                  href="/corporate-gifts/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-white/5 border border-white/10"
                >
                  Wedding Gifts
                </Link>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-white/10 text-[11px] text-stone-400">
              <p className="text-gold-300 font-semibold">{settings.store_name}</p>
              <p>{settings.store_hours}</p>
              <p>{settings.helpline_phone}</p>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
