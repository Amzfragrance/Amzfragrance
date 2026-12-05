"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronRight, Filter, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '@/lib/store-context';
import { PAGE_SIZE, fetchProductsPage } from '@/lib/db';
import { getDbClient } from '@/lib/supabase';
import type { CategoryNode, Product } from '@/lib/types';
import ProductCard, { ProductCardSkeleton } from './ProductCard';

const SCENT_FAMILIES = ['All', 'Oud', 'Woody', 'Floral', 'Citrus', 'Sweet', 'Oriental', 'Fresh'];
const GENDERS = ['All', 'Men', 'Women', 'Unisex'];
const SEASONS = ['All', 'All Season', 'Summer', 'Winter', 'Spring'];
const PROJECTIONS = ['All', 'Light', 'Medium', 'Strong'];

export default function ShopClient({ forcedFlash = false }: { forcedFlash?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { categories, categoryTree, wishlistIds } = useStore();

  const urlCategory = searchParams.get('category') || 'all';
  const urlSub = searchParams.get('sub') || '';
  const urlQuery = searchParams.get('q') || '';
  const urlMaxPrice = Number(searchParams.get('maxPrice') || 0);
  const urlView = searchParams.get('view') || '';
  const urlPage = Math.max(1, Number(searchParams.get('page') || 1));

  const [gender, setGender] = useState('All');
  const [scentFamily, setScentFamily] = useState('All');
  const [season, setSeason] = useState('All');
  const [projection, setProjection] = useState('All');
  const [maxPrice, setMaxPrice] = useState<number>(urlMaxPrice);
  const [sort, setSort] = useState<'newest' | 'best_selling' | 'price_asc' | 'price_desc' | 'az'>('newest');

  // Mobile Filter Drawer local staged state (only applied on Done / Apply)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [stagedCat, setStagedCat] = useState(urlCategory);
  const [stagedSub, setStagedSub] = useState(urlSub);
  const [stagedGender, setStagedGender] = useState('All');
  const [stagedScent, setStagedScent] = useState('All');
  const [stagedSeason, setStagedSeason] = useState('All');
  const [stagedProjection, setStagedProjection] = useState('All');
  const [stagedMaxPrice, setStagedMaxPrice] = useState<number>(urlMaxPrice);

  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMaxPrice(urlMaxPrice);
    setStagedCat(urlCategory);
    setStagedSub(urlSub);
    setStagedMaxPrice(urlMaxPrice);
  }, [urlCategory, urlSub, urlMaxPrice]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchProductsPage({
        page: urlPage,
        pageSize: PAGE_SIZE,
        categorySlug: urlCategory,
        subcategorySlug: urlSub,
        gender,
        scentFamily,
        season,
        projection,
        maxPrice,
        onlyFlash: forcedFlash,
        sort,
        searchQuery: urlQuery,
        allCategories: categories,
      });

      if (urlView === 'wishlist') {
        const wished = res.items.filter((p) => wishlistIds.includes(p.id));
        setProducts(wished);
        setTotalCount(wished.length);
        setTotalPages(1);
      } else {
        setProducts(res.items);
        setTotalCount(res.totalCount);
        setTotalPages(res.totalPages);
      }
    } finally {
      setLoading(false);
    }
  }, [
    categories,
    forcedFlash,
    gender,
    maxPrice,
    projection,
    scentFamily,
    season,
    sort,
    urlCategory,
    urlPage,
    urlQuery,
    urlSub,
    urlView,
    wishlistIds,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const db = getDbClient();
    const ch = db
      .channel('amz-shop-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        loadProducts();
      })
      .subscribe();
    return () => {
      db.removeChannel(ch);
    };
  }, [loadProducts]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === (urlSub || urlCategory)),
    [categories, urlCategory, urlSub]
  );

  const updateRouteParams = (patch: Record<string, string | number | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === '' || v === 'all' || v === 0) next.delete(k);
      else next.set(k, String(v));
    });
    const base = forcedFlash ? '/flash/' : '/shop/';
    const qs = next.toString();
    router.push(qs ? `${base}?${qs}` : base);
  };

  const resetAllFilters = () => {
    setGender('All');
    setScentFamily('All');
    setSeason('All');
    setProjection('All');
    setMaxPrice(0);
    setSort('newest');
    router.push(forcedFlash ? '/flash/' : '/shop/');
  };

  const applyMobileFilters = () => {
    setGender(stagedGender);
    setScentFamily(stagedScent);
    setSeason(stagedSeason);
    setProjection(stagedProjection);
    setMaxPrice(stagedMaxPrice);
    setMobileFilterOpen(false);
    updateRouteParams({
      category: stagedCat === 'all' ? null : stagedCat,
      sub: stagedSub || null,
      maxPrice: stagedMaxPrice || null,
      page: 1,
    });
  };

  const renderDesktopCategoryTree = (nodes: CategoryNode[], depth = 0) =>
    nodes.map((node) => {
      const isSelected = (depth === 0 && urlCategory === node.slug && !urlSub) || urlSub === node.slug;
      return (
        <div key={node.id} className={depth > 0 ? 'pl-3 border-l border-stone-200 ml-1.5 mt-1' : 'mt-1.5'}>
          <Link
            href={depth === 0 ? `/shop/?category=${node.slug}` : `/shop/?sub=${node.slug}`}
            className={`flex items-center justify-between text-xs py-1 px-2 rounded-md transition-colors ${
              isSelected
                ? 'bg-obsidian text-gold-300 font-bold'
                : depth === 0
                ? 'font-semibold text-obsidian hover:bg-stone-100'
                : 'text-stone-600 hover:bg-stone-100 hover:text-obsidian'
            }`}
          >
            <span>{node.name}</span>
            {node.children.length > 0 && <ChevronRight className="w-3 h-3 opacity-50" />}
          </Link>
          {node.children.length > 0 && renderDesktopCategoryTree(node.children, depth + 1)}
        </div>
      );
    });

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 lg:py-8">
      {/* Breadcrumb & Intro */}
      <div className="mb-4 space-y-1.5">
        <nav aria-label="Breadcrumb" className="text-[11px] text-stone-500 flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-obsidian">Home</Link>
          <span>/</span>
          <Link href={forcedFlash ? '/flash/' : '/shop/'} className="hover:text-obsidian">
            {forcedFlash ? 'Flash Deals' : 'Shop'}
          </Link>
          {activeCategoryObj && (
            <>
              <span>/</span>
              <span className="text-obsidian font-semibold">{activeCategoryObj.name}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-obsidian">
              {forcedFlash
                ? 'Flash Deals — Limited Time Fragrance Offers'
                : urlView === 'wishlist'
                ? 'Your Saved Wishlist'
                : urlQuery
                ? `Search Results for "${urlQuery}"`
                : activeCategoryObj?.name || 'All Perfumes, Attars & Cosmetics'}
            </h1>
            <p className="text-xs text-stone-500 mt-0.5 max-w-2xl">
              {activeCategoryObj?.description ||
                'Long-lasting Extraits, alcohol-free Attars, Royal Ouds, and fine Cosmetics crafted for Pakistani climate with nationwide delivery.'}
            </p>
          </div>
          <p className="text-xs font-semibold text-stone-600 shrink-0">
            Showing {products.length} of {totalCount} items (8 per page)
          </p>
        </div>
      </div>

      {/* Quick Category Pills across Top */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4 border-b border-stone-200">
        <Link
          href="/shop/"
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
            urlCategory === 'all' && !urlSub && !maxPrice && !forcedFlash
              ? 'bg-obsidian text-gold-300 border-obsidian'
              : 'bg-white text-stone-700 border-stone-300 hover:border-obsidian'
          }`}
        >
          All Collection
        </Link>
        {categoryTree.map((c) => (
          <Link
            key={c.id}
            href={`/shop/?category=${encodeURIComponent(c.slug)}`}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
              urlCategory === c.slug
                ? 'bg-obsidian text-gold-300 border-obsidian'
                : 'bg-white text-stone-700 border-stone-300 hover:border-obsidian'
            }`}
          >
            {c.name}
          </Link>
        ))}
        <Link
          href="/shop/?maxPrice=2000"
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
            maxPrice === 2000
              ? 'bg-crimson-600 text-white border-crimson-600'
              : 'bg-white text-crimson-600 border-crimson-600/40 hover:bg-red-50'
          }`}
        >
          Under Rs. 2,000
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar (NO max-h-64 scroll trap — expands naturally!) */}
        <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-obsidian flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-gold-700" /> Categories & Filters
            </h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-semibold text-crimson-600 hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Open Nested Categories Tree */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
              Departments
            </p>
            <div className="max-h-none">{renderDesktopCategoryTree(categoryTree)}</div>
          </div>

          {/* Gender */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">Gender</p>
            <div className="flex flex-wrap gap-1.5">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                    gender === g
                      ? 'bg-obsidian text-gold-300 border-obsidian'
                      : 'bg-white text-stone-700 border-stone-300 hover:border-obsidian'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Scent Family */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">Scent Type</p>
            <div className="flex flex-wrap gap-1.5">
              {SCENT_FAMILIES.map((sf) => (
                <button
                  key={sf}
                  type="button"
                  onClick={() => setScentFamily(sf)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                    scentFamily === sf
                      ? 'bg-obsidian text-gold-300 border-obsidian'
                      : 'bg-white text-stone-700 border-stone-300 hover:border-obsidian'
                  }`}
                >
                  {sf}
                </button>
              ))}
            </div>
          </div>

          {/* Season */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">Season</p>
            <div className="flex flex-wrap gap-1.5">
              {SEASONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeason(s)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                    season === s
                      ? 'bg-obsidian text-gold-300 border-obsidian'
                      : 'bg-white text-stone-700 border-stone-300 hover:border-obsidian'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Projection */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">Projection</p>
            <div className="flex flex-wrap gap-1.5">
              {PROJECTIONS.map((pr) => (
                <button
                  key={pr}
                  type="button"
                  onClick={() => setProjection(pr)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                    projection === pr
                      ? 'bg-obsidian text-gold-300 border-obsidian'
                      : 'bg-white text-stone-700 border-stone-300 hover:border-obsidian'
                  }`}
                >
                  {pr}
                </button>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">Budget</p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Any', val: 0 },
                { label: 'Under Rs. 1,500', val: 1500 },
                { label: 'Under Rs. 2,000', val: 2000 },
                { label: 'Under Rs. 3,000', val: 3000 },
              ].map((b) => (
                <button
                  key={b.val}
                  type="button"
                  onClick={() => setMaxPrice(b.val)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                    maxPrice === b.val
                      ? 'bg-obsidian text-gold-300 border-obsidian'
                      : 'bg-white text-stone-700 border-stone-300 hover:border-obsidian'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid + Controls */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl border border-stone-300 bg-white text-xs font-bold text-obsidian"
            >
              <SlidersHorizontal className="w-4 h-4 text-gold-700" />
              <span>Filter</span>
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <label htmlFor="sort-select" className="text-xs font-semibold text-stone-500 hidden sm:inline">
                Sort:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="h-10 px-3 rounded-xl border border-stone-300 bg-white text-xs font-semibold text-obsidian focus:outline-none focus:border-gold-500"
              >
                <option value="newest">Newest First</option>
                <option value="best_selling">Best Selling</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="az">Name: A to Z</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-8 text-center space-y-3">
              <p className="font-serif text-xl font-bold text-obsidian">No matching items found</p>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Try clearing a filter or requesting a bespoke fragrance blend from our Lahore perfumers.
              </p>
              <div className="flex justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2 rounded-lg bg-obsidian text-white text-xs font-semibold"
                >
                  Clear All Filters
                </button>
                <Link
                  href="/ask-perfume/"
                  className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-obsidian"
                >
                  Ask For A Perfume
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Crawlable Numbered Pagination (8 per page: Page 1, 2, 3...) */}
          {totalPages > 1 && (
            <nav aria-label="Catalog pages" className="pt-4 flex items-center justify-center gap-1.5 flex-wrap">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                const next = new URLSearchParams(searchParams.toString());
                next.set('page', String(pageNum));
                const href = `${forcedFlash ? '/flash/' : '/shop/'}?${next.toString()}`;
                return (
                  <Link
                    key={pageNum}
                    href={href}
                    className={`min-w-[40px] h-10 px-3 rounded-lg text-xs font-bold flex items-center justify-center border transition-colors ${
                      pageNum === urlPage
                        ? 'bg-obsidian text-gold-300 border-obsidian'
                        : 'bg-white text-obsidian border-stone-300 hover:border-obsidian'
                    }`}
                  >
                    {pageNum}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer (pure buttons so tapping filters never closes modal prematurely!) */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden flex flex-col justify-end bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-t-2xl max-h-[86vh] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-obsidian">Filter Fragrances</h3>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2 text-stone-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase text-stone-500 mb-2">Main Category</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setStagedCat('all');
                      setStagedSub('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      stagedCat === 'all' && !stagedSub
                        ? 'bg-obsidian text-gold-300 border-obsidian'
                        : 'bg-stone-50 text-stone-700 border-stone-200'
                    }`}
                  >
                    All
                  </button>
                  {categoryTree.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setStagedCat(c.slug);
                        setStagedSub('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        stagedCat === c.slug && !stagedSub
                          ? 'bg-obsidian text-gold-300 border-obsidian'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-stone-500 mb-2">Gender</p>
                <div className="flex flex-wrap gap-1.5">
                  {GENDERS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setStagedGender(g)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        stagedGender === g
                          ? 'bg-obsidian text-gold-300 border-obsidian'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-stone-500 mb-2">Scent Type</p>
                <div className="flex flex-wrap gap-1.5">
                  {SCENT_FAMILIES.map((sf) => (
                    <button
                      key={sf}
                      type="button"
                      onClick={() => setStagedScent(sf)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        stagedScent === sf
                          ? 'bg-obsidian text-gold-300 border-obsidian'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {sf}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-stone-500 mb-2">Season & Projection</p>
                <div className="flex flex-wrap gap-1.5">
                  {SEASONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStagedSeason(s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        stagedSeason === s
                          ? 'bg-obsidian text-gold-300 border-obsidian'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {PROJECTIONS.map((pr) => (
                    <button
                      key={pr}
                      type="button"
                      onClick={() => setStagedProjection(pr)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        stagedProjection === pr
                          ? 'bg-obsidian text-gold-300 border-obsidian'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {pr} Projection
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-stone-500 mb-2">Max Price</p>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 1500, 2000, 3000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setStagedMaxPrice(v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        stagedMaxPrice === v
                          ? 'bg-obsidian text-gold-300 border-obsidian'
                          : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {v === 0 ? 'Any Price' : `Under Rs. ${v}`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-stone-200 bg-stone-50 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setStagedCat('all');
                  setStagedSub('');
                  setStagedGender('All');
                  setStagedScent('All');
                  setStagedSeason('All');
                  setStagedProjection('All');
                  setStagedMaxPrice(0);
                }}
                className="px-4 h-11 rounded-xl border border-stone-300 bg-white text-xs font-bold text-obsidian"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={applyMobileFilters}
                className="flex-1 h-11 rounded-xl bg-obsidian text-white text-xs font-bold"
              >
                Done — Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
