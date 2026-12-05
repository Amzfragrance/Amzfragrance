"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  FlaskConical,
  Gift,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Wind,
} from 'lucide-react';
import { useStore } from '@/lib/store-context';
import {
  fetchHomeLatestProducts,
  fetchProductBySlugOrId,
  fetchProductQuestions,
  fetchProductReviews,
  formatPKR,
  formatWhatsAppLink,
  submitProductQuestion,
  submitProductReview,
} from '@/lib/db';
import { getDbClient } from '@/lib/supabase';
import type { Product, ProductQuestion, ProductReview, VariationOption } from '@/lib/types';
import ProductCard from './ProductCard';
import ShimmerImage from './ShimmerImage';

export default function ProductDetailClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slugParam = searchParams.get('slug') || searchParams.get('id') || '';

  const { settings, categories, addToCart, wishlistIds, toggleWishlist, showToast } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const [selectedSize, setSelectedSize] = useState<VariationOption | null>(null);
  const [selectedColor, setSelectedColor] = useState<VariationOption | null>(null);
  const [quantity, setQuantity] = useState(1);

  // Gift & Personalization Add-On
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftOccasion, setGiftOccasion] = useState('Birthday');
  const [giftNote, setGiftNote] = useState('');
  const [engravingText, setEngravingText] = useState('');

  const [activeTab, setActiveTab] = useState<'pyramid' | 'shipping' | 'reviews' | 'qna'>('pyramid');
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [related, setRelated] = useState<Product[]>([]);

  // Review / QnA submission states
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Lahore');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  const [qName, setQName] = useState('');
  const [qText, setQText] = useState('');
  const [submittingQ, setSubmittingQ] = useState(false);
  const [addingToBag, setAddingToBag] = useState(false);

  const loadAll = useCallback(async () => {
    if (!slugParam) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const p = await fetchProductBySlugOrId(slugParam);
      setProduct(p);
      setActiveImageIdx(0);
      if (p) {
        document.title = `${p.title} — ${formatPKR(p.base_price)} | Amz Fragrance`;
        setSelectedSize(p.has_sizes && p.sizes.length > 0 ? p.sizes[0] : null);
        setSelectedColor(p.has_colors && p.colors.length > 0 ? p.colors[0] : null);
        const [rv, qs, rel] = await Promise.all([
          fetchProductReviews(p.id),
          fetchProductQuestions(p.id),
          fetchHomeLatestProducts(8),
        ]);
        setReviews(rv);
        setQuestions(qs);
        setRelated(rel.filter((x) => x.id !== p.id).slice(0, 4));
      }
    } finally {
      setLoading(false);
    }
  }, [slugParam]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!product?.id) return;
    const db = getDbClient();
    const ch = db
      .channel(`amz-pdp-${product.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products', filter: `id=eq.${product.id}` },
        () => {
          loadAll();
        }
      )
      .subscribe();
    return () => {
      db.removeChannel(ch);
    };
  }, [loadAll, product?.id]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [product.cover_image_url, ...(product.gallery_urls || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [product]);

  // Real-Time Price Calculation Formula: Base Price + Selected Size Extra + Selected Color Extra
  const activeUnitPrice = useMemo(() => {
    if (!product) return 0;
    const sizeExtra = product.has_sizes && selectedSize ? Number(selectedSize.price) || 0 : 0;
    const colorExtra = product.has_colors && selectedColor ? Number(selectedColor.price) || 0 : 0;
    return product.base_price + sizeExtra + colorExtra;
  }, [product, selectedColor, selectedSize]);

  const categoryName = useMemo(() => {
    if (!product?.category_id) return '';
    return categories.find((c) => c.id === product.category_id)?.name || '';
  }, [categories, product?.category_id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 aspect-square rounded-2xl amz-shimmer" />
        <div className="lg:col-span-6 space-y-4">
          <div className="h-6 w-1/3 rounded amz-shimmer" />
          <div className="h-10 w-3/4 rounded amz-shimmer" />
          <div className="h-8 w-1/4 rounded amz-shimmer" />
          <div className="h-28 w-full rounded-xl amz-shimmer" />
          <div className="h-12 w-full rounded-xl amz-shimmer" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-obsidian">Product Not Found</h1>
        <p className="text-sm text-stone-500">
          This scent may have been updated or moved. Browse our live catalog below.
        </p>
        <Link
          href="/shop/"
          className="inline-block px-6 py-3 rounded-xl bg-obsidian text-white text-sm font-bold"
        >
          Back to All Perfumes & Cosmetics
        </Link>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const isWished = wishlistIds.includes(product.id);
  const showSizes = product.has_sizes && product.sizes.length > 0;
  const showColors = product.has_colors && product.colors.length > 0;

  const handleAdd = async (goCheckout = false) => {
    if (!inStock || addingToBag) return;
    setAddingToBag(true);
    try {
      await addToCart(
        {
          product_id: product.id,
          selected_size: showSizes && selectedSize ? selectedSize.name : '',
          selected_color: showColors && selectedColor ? selectedColor.name : '',
          size_extra: showSizes && selectedSize ? Number(selectedSize.price) || 0 : 0,
          color_extra: showColors && selectedColor ? Number(selectedColor.price) || 0 : 0,
          quantity,
          gift_wrap: giftWrap,
          gift_card_occasion: giftWrap ? giftOccasion : '',
          gift_note: giftWrap ? giftNote.trim() : '',
          engraving_text: engravingText.trim(),
        },
        { openDrawer: !goCheckout }
      );
      if (goCheckout) {
        router.push('/checkout/');
      }
    } catch {
      showToast('Could not add item to bag');
    } finally {
      setAddingToBag(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim() || submittingRev) return;
    setSubmittingRev(true);
    try {
      await submitProductReview({
        product_id: product.id,
        author_name: revName.trim(),
        city: revCity.trim() || 'Lahore',
        rating: revRating,
        title: revTitle.trim(),
        comment: revComment.trim(),
      });
      setRevName('');
      setRevTitle('');
      setRevComment('');
      const fresh = await fetchProductReviews(product.id);
      setReviews(fresh);
      showToast('Thank you! Your review is live.');
    } finally {
      setSubmittingRev(false);
    }
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qName.trim() || !qText.trim() || submittingQ) return;
    setSubmittingQ(true);
    try {
      await submitProductQuestion({
        product_id: product.id,
        asker_name: qName.trim(),
        question: qText.trim(),
      });
      setQName('');
      setQText('');
      const fresh = await fetchProductQuestions(product.id);
      setQuestions(fresh);
      showToast('Question submitted to our scent specialists.');
    } finally {
      setSubmittingQ(false);
    }
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: gallery,
    description: product.description || product.short_tagline,
    sku: product.sku || product.slug,
    brand: { '@type': 'Brand', name: 'Amz Fragrance' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'PKR',
      price: activeUnitPrice,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `https://amzfragrance.com/product/?slug=${product.slug}`,
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 lg:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-[11px] text-stone-500 flex items-center gap-1.5 flex-wrap mb-4">
        <Link href="/" className="hover:text-obsidian">Home</Link>
        <span>/</span>
        <Link href="/shop/" className="hover:text-obsidian">Shop</Link>
        {categoryName && (
          <>
            <span>/</span>
            <span className="text-stone-700">{categoryName}</span>
          </>
        )}
        <span>/</span>
        <span className="text-obsidian font-semibold">{product.title}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl overflow-hidden border border-stone-200 bg-stone-50">
            <ShimmerImage
              src={gallery[activeImageIdx] || product.cover_image_url}
              alt={product.title}
              aspectClass="aspect-square"
              priority={true}
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    idx === activeImageIdx ? 'border-gold-500 ring-2 ring-gold-300/40' : 'border-stone-200 opacity-75'
                  }`}
                >
                  <img src={imgUrl} alt={`${product.title} view ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Buying Info & Live Variation Pricing */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-700 text-[11px] font-bold uppercase tracking-wider">
                {product.gender} • {product.concentration || product.product_type}
              </span>
              {product.sku && <span className="text-[11px] text-stone-400">SKU: {product.sku}</span>}
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-crimson-600"
            >
              <Heart className={`w-4 h-4 ${isWished ? 'fill-crimson-600 text-crimson-600' : ''}`} />
              <span>{isWished ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          <div>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-obsidian leading-tight">
              {product.title}
            </h1>
            {product.short_tagline && (
              <p className="text-sm text-stone-600 font-medium mt-1">{product.short_tagline}</p>
            )}
            {product.inspired_by && (
              <p className="text-xs text-gold-700 mt-0.5">Craft: {product.inspired_by}</p>
            )}
          </div>

          {/* Rating & Stock */}
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-obsidian">
              <Star className="w-4 h-4 fill-gold-400 text-gold-400" />
              {Number(product.rating_avg || 4.9).toFixed(1)}
            </span>
            <span className="text-stone-500">({Math.max(reviews.length, product.review_count)} reviews)</span>
            <span className="text-stone-300">|</span>
            <span className={`font-bold ${inStock ? 'text-emerald-700' : 'text-crimson-600'}`}>
              {inStock ? `In Stock (${product.stock} ready)` : 'Out of Stock'}
            </span>
          </div>

          {/* Live Calculated Active Price */}
          <div className="flex items-baseline gap-2.5 pt-1">
            <span className="text-3xl font-bold text-crimson-600">{formatPKR(activeUnitPrice)}</span>
            {product.compare_at_price && product.compare_at_price > product.base_price && (
              <span className="text-base text-stone-400 line-through">
                {formatPKR(product.compare_at_price + (activeUnitPrice - product.base_price))}
              </span>
            )}
          </div>

          {/* Dynamic Sizes & Pricing Section */}
          {showSizes && (
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-obsidian">
                Select Size / Volume: <span className="text-gold-700">{selectedSize?.name}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const active = selectedSize?.name === s.name;
                  const extra = Number(s.price) || 0;
                  return (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        active
                          ? 'bg-obsidian text-white border-obsidian ring-2 ring-gold-400/50'
                          : 'bg-white text-obsidian border-stone-300 hover:border-obsidian'
                      }`}
                    >
                      <span>{s.name}</span>
                      {extra > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-400 text-[10px] font-bold">
                          +{formatPKR(extra)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Colors / Edition Pricing Section */}
          {showColors && (
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-obsidian">
                Select Shade / Edition: <span className="text-gold-700">{selectedColor?.name}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const active = selectedColor?.name === c.name;
                  const extra = Number(c.price) || 0;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        active
                          ? 'bg-obsidian text-white border-obsidian ring-2 ring-gold-400/50'
                          : 'bg-white text-obsidian border-stone-300 hover:border-obsidian'
                      }`}
                    >
                      <span>{c.name}</span>
                      {extra > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-400 text-[10px] font-bold">
                          +{formatPKR(extra)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Gift & Personalization Add-On */}
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
            <button
              type="button"
              onClick={() => setGiftOpen(!giftOpen)}
              className="w-full flex items-center justify-between text-xs font-bold text-obsidian"
            >
              <span className="inline-flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-gold-700" />
                Add Gift Wrap, Occasion Card or Bottle Engraving
              </span>
              <span className="text-gold-700">{giftOpen ? 'Hide' : 'Customize'}</span>
            </button>
            {giftOpen && (
              <div className="mt-3 pt-3 border-t border-stone-200 space-y-2.5 text-xs">
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="rounded border-stone-300"
                  />
                  Include Luxury Amz Gift Wrapping & Bag
                </label>

                {giftWrap && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={giftOccasion}
                      onChange={(e) => setGiftOccasion(e.target.value)}
                      className="h-9 px-2.5 rounded-lg border border-stone-300 bg-white text-xs"
                    >
                      <option value="Birthday">Birthday Card</option>
                      <option value="Wedding / Nikah">Wedding / Nikah Card</option>
                      <option value="Eid Mubarak">Eid Mubarak Card</option>
                      <option value="Anniversary">Anniversary Card</option>
                      <option value="Thank You">Thank You Card</option>
                    </select>
                    <input
                      type="text"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Short message on card..."
                      className="h-9 px-2.5 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                )}

                <div>
                  <input
                    type="text"
                    maxLength={20}
                    value={engravingText}
                    onChange={(e) => setEngravingText(e.target.value)}
                    placeholder="Optional Custom Bottle Engraving (max 20 chars)"
                    className="w-full h-9 px-2.5 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                  <p className="text-[10px] text-stone-500 mt-1">
                    Note: Custom-engraved bottles require 1 extra processing day and advance JazzCash/EasyPaisa/Bank confirmation.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quantity + Add to Bag + Buy Now */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <div className="inline-flex items-center justify-between sm:justify-start border border-stone-300 rounded-xl h-12 px-2 bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 flex items-center justify-center text-stone-700 hover:bg-stone-100 rounded-lg"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(product.stock || 20, q + 1))}
                className="w-9 h-9 flex items-center justify-center text-stone-700 hover:bg-stone-100 rounded-lg"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock || addingToBag}
              onClick={() => handleAdd(false)}
              className="flex-1 h-12 rounded-xl bg-obsidian text-white hover:bg-gold-600 disabled:bg-stone-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors px-4"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {!inStock
                  ? 'Sold Out'
                  : addingToBag
                  ? 'Adding...'
                  : `Add to Bag — ${formatPKR(activeUnitPrice * quantity)}`}
              </span>
            </button>

            <button
              type="button"
              disabled={!inStock || addingToBag}
              onClick={() => handleAdd(true)}
              className="h-12 px-5 rounded-xl bg-crimson-600 text-white hover:bg-crimson-700 disabled:bg-stone-300 text-xs sm:text-sm font-bold transition-colors"
            >
              Buy Now
            </button>
          </div>

          {/* Quality & Longevity Strip (2 columns on mobile) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold-700 shrink-0" />
              <div className="text-[11px]">
                <span className="text-stone-400 block">Lasting</span>
                <strong className="text-obsidian">{product.lasting_hours || '10+ Hours'}</strong>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2">
              <Wind className="w-4 h-4 text-gold-700 shrink-0" />
              <div className="text-[11px]">
                <span className="text-stone-400 block">Projection</span>
                <strong className="text-obsidian">{product.projection || 'Strong'}</strong>
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-gold-700 shrink-0" />
              <div className="text-[11px]">
                <span className="text-stone-400 block">Promise</span>
                <strong className="text-obsidian">15-Day Return</strong>
              </div>
            </div>
          </div>

          {/* Multi-line Rich Description (preserves Enter line breaks cleanly!) */}
          {product.description && (
            <div className="pt-2 border-t border-stone-200">
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Details Tabs (Scent Pyramid / Shipping / Reviews / Q&A) */}
      <section className="mt-10 border-t border-stone-200 pt-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar border-b border-stone-200 pb-3">
          {[
            { id: 'pyramid', label: 'Scent Notes & Formula' },
            { id: 'shipping', label: 'Delivery & Voice Help' },
            { id: 'reviews', label: `Customer Reviews (${reviews.length})` },
            { id: 'qna', label: `Questions & Answers (${questions.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-obsidian text-gold-300'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="pt-5">
          {activeTab === 'pyramid' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-stone-200 p-4 bg-stone-50">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-700">Top Notes (Opening)</p>
                <p className="text-sm font-medium text-obsidian mt-1">{product.top_notes || 'Balanced Citrus & Fresh Spice'}</p>
              </div>
              <div className="rounded-xl border border-stone-200 p-4 bg-stone-50">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-700">Heart Notes (Core)</p>
                <p className="text-sm font-medium text-obsidian mt-1">{product.heart_notes || 'Floral & Aromatic Woods'}</p>
              </div>
              <div className="rounded-xl border border-stone-200 p-4 bg-stone-50">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-700">Base Notes (Dry-Down)</p>
                <p className="text-sm font-medium text-obsidian mt-1">{product.base_notes || 'Amber, Musk & Aged Woods'}</p>
              </div>
              <div className="md:col-span-3 rounded-xl border border-stone-200 p-4 bg-white flex flex-wrap gap-6 text-xs">
                <div><span className="text-stone-400 block">Scent Family</span><strong>{product.scent_family || 'Signature'}</strong></div>
                <div><span className="text-stone-400 block">Ideal Season</span><strong>{product.season || 'All Season'}</strong></div>
                <div><span className="text-stone-400 block">Style</span><strong>{product.style || 'Eastern & Western'}</strong></div>
                <div><span className="text-stone-400 block">Care / Usage</span><strong>{product.ingredients_usage || 'Safe dermatological carrier oils'}</strong></div>
              </div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="rounded-xl border border-stone-200 p-5 bg-stone-50 space-y-3 text-xs sm:text-sm text-stone-700">
              <p className="flex items-center gap-2 font-bold text-obsidian">
                <Truck className="w-4 h-4 text-gold-700" />
                Free Nationwide Delivery on orders above {formatPKR(settings.free_shipping_threshold)} (Standard fee: {formatPKR(settings.base_shipping_fee)})
              </p>
              <p>{settings.delivery_policy}</p>
              <p>{settings.return_policy}</p>
              <div className="pt-2">
                <a
                  href={formatWhatsAppLink(
                    settings.whatsapp_number,
                    `Assalam-o-Alaikum, I want voice-note scent help regarding "${product.title}".`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#25D366] text-white text-xs font-bold"
                >
                  <MessageCircle className="w-4 h-4" /> Ask Scent Advice via WhatsApp Voice Note ({settings.whatsapp_number})
                </a>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                {reviews.length === 0 ? (
                  <p className="text-xs text-stone-500">Be the first verified buyer to review {product.title}.</p>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="rounded-xl border border-stone-200 p-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex gap-0.5 text-gold-500">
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
                      <p className="text-xs text-stone-600">{r.comment}</p>
                      <p className="text-[11px] text-stone-400">— {r.author_name}, {r.city}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="lg:col-span-5 rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-obsidian">Write a Review</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Your Name"
                    className="h-9 px-3 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                    placeholder="City (e.g. Lahore)"
                    className="h-9 px-3 rounded-lg border border-stone-300 bg-white text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span>Rating:</span>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRevRating(n)}
                      className={`px-2 py-1 rounded border text-xs font-bold ${
                        revRating === n ? 'bg-obsidian text-gold-300 border-obsidian' : 'bg-white border-stone-300'
                      }`}
                    >
                      {n}★
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Headline (optional)"
                  className="w-full h-9 px-3 rounded-lg border border-stone-300 bg-white text-xs"
                />
                <textarea
                  required
                  rows={3}
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="How long did it last on your clothes or skin?"
                  className="w-full p-3 rounded-lg border border-stone-300 bg-white text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingRev}
                  className="w-full h-10 rounded-lg bg-obsidian text-white text-xs font-bold"
                >
                  {submittingRev ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'qna' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                {questions.length === 0 ? (
                  <p className="text-xs text-stone-500">No questions yet. Ask our team anything about notes or occasions.</p>
                ) : (
                  questions.map((q) => (
                    <div key={q.id} className="rounded-xl border border-stone-200 p-4 space-y-1.5">
                      <p className="text-xs font-bold text-obsidian">Q: {q.question}</p>
                      <p className="text-[11px] text-stone-400">Asked by {q.asker_name}</p>
                      {q.answer ? (
                        <p className="text-xs text-stone-700 bg-gold-50 p-2.5 rounded-lg mt-1">
                          <strong>Amz Specialist:</strong> {q.answer}
                        </p>
                      ) : (
                        <p className="text-[11px] italic text-stone-400">Awaiting specialist reply...</p>
                      )}
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleQuestionSubmit} className="lg:col-span-5 rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-2.5">
                <h3 className="text-sm font-bold text-obsidian">Ask a Question</h3>
                <input
                  type="text"
                  required
                  value={qName}
                  onChange={(e) => setQName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full h-9 px-3 rounded-lg border border-stone-300 bg-white text-xs"
                />
                <textarea
                  required
                  rows={3}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Ask about projection, season, or gifting..."
                  className="w-full p-3 rounded-lg border border-stone-300 bg-white text-xs"
                />
                <button
                  type="submit"
                  disabled={submittingQ}
                  className="w-full h-10 rounded-lg bg-obsidian text-white text-xs font-bold"
                >
                  {submittingQ ? 'Sending...' : 'Ask Question'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-10 pt-6 border-t border-stone-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-obsidian flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold-600" /> You May Also Like
            </h2>
            <Link href="/shop/" className="text-xs font-bold text-gold-700">View All</Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
