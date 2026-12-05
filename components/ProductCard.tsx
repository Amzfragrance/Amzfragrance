"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Star, Zap } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatPKR } from '@/lib/db';
import { useStore } from '@/lib/store-context';
import ShimmerImage from './ShimmerImage';

export function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white overflow-hidden flex flex-col">
      <div className="aspect-square w-full amz-shimmer" />
      <div className="p-2.5 sm:p-3.5 space-y-2">
        <div className="h-3 w-2/3 rounded amz-shimmer" />
        <div className="h-4 w-5/6 rounded amz-shimmer" />
        <div className="h-3 w-1/2 rounded amz-shimmer" />
        <div className="h-8 w-full rounded-lg amz-shimmer mt-1" />
      </div>
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlistIds, toggleWishlist, showToast } = useStore();
  const [adding, setAdding] = useState(false);

  const isWished = wishlistIds.includes(product.id);
  const inStock = product.stock > 0;
  const hasDiscount = product.compare_at_price && product.compare_at_price > product.base_price;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_at_price! - product.base_price) / product.compare_at_price!) * 100)
    : 0;

  const productHref = `/product/?slug=${encodeURIComponent(product.slug)}`;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || adding) return;
    setAdding(true);
    try {
      const defaultSize = product.has_sizes && product.sizes.length > 0 ? product.sizes[0] : null;
      const defaultColor = product.has_colors && product.colors.length > 0 ? product.colors[0] : null;
      await addToCart(
        {
          product_id: product.id,
          selected_size: defaultSize?.name || '',
          selected_color: defaultColor?.name || '',
          size_extra: defaultSize?.price || 0,
          color_extra: defaultColor?.price || 0,
          quantity: 1,
          gift_wrap: false,
          gift_card_occasion: '',
          gift_note: '',
          engraving_text: '',
        },
        { openDrawer: true }
      );
    } catch {
      showToast('Could not add item right now');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group rounded-xl border border-stone-200/90 bg-white overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-gold-400/70 hover:shadow-md">
      <div>
        <Link href={productHref} className="block relative overflow-hidden bg-stone-100">
          <ShimmerImage
            src={product.cover_image_url}
            alt={`${product.title} — ${product.short_tagline || 'Amz Fragrance'}`}
            aspectClass="aspect-square"
            className="group-hover:scale-[1.03] transition-transform duration-300"
          />

          <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
            {!inStock ? (
              <span className="px-2 py-0.5 rounded-md bg-stone-900/90 text-white text-[10px] font-semibold uppercase tracking-wide">
                Sold Out
              </span>
            ) : product.is_flash_deal ? (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-crimson-600 text-white text-[10px] font-bold uppercase tracking-wide shadow-sm">
                <Zap className="w-2.5 h-2.5 fill-current" /> Flash
              </span>
            ) : null}
            {inStock && discountPct > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-obsidian/90 text-gold-300 text-[10px] font-bold">
                -{discountPct}%
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label={isWished ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-stone-200 flex items-center justify-center text-stone-700 hover:text-crimson-600 transition-colors shadow-sm"
          >
            <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-crimson-600 text-crimson-600' : ''}`} />
          </button>
        </Link>

        <div className="px-2.5 pt-2 pb-1.5 sm:px-3.5 sm:pt-3">
          <div className="flex items-center justify-between gap-1 text-[11px] text-stone-500">
            <span className="truncate uppercase tracking-wider font-medium text-[10px] text-gold-700">
              {product.gender} • {product.lasting_hours || 'Long Lasting'}
            </span>
            <span className="inline-flex items-center gap-0.5 shrink-0 text-stone-700 font-semibold">
              <Star className="w-3 h-3 fill-gold-400 text-gold-400" />
              {Number(product.rating_avg || 4.9).toFixed(1)}
            </span>
          </div>

          <Link href={productHref} className="block mt-1">
            <h3 className="font-serif text-[15px] sm:text-base font-bold text-obsidian leading-tight line-clamp-1 group-hover:text-gold-700 transition-colors">
              {product.title}
            </h3>
          </Link>

          <p className="text-[11px] sm:text-xs text-stone-500 line-clamp-1 mt-0.5">
            {product.short_tagline || product.scent_family || 'Amz Signature Creation'}
          </p>
        </div>
      </div>

      <div className="px-2.5 pb-2.5 pt-1 sm:px-3.5 sm:pb-3.5">
        <div className="flex items-baseline gap-1.5 mb-2 flex-wrap">
          <span className="text-sm sm:text-base font-bold text-crimson-600">
            {formatPKR(product.base_price)}
          </span>
          {hasDiscount && (
            <span className="text-[11px] text-stone-400 line-through">
              {formatPKR(product.compare_at_price!)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!inStock || adding}
          onClick={handleQuickAdd}
          className="w-full min-h-[38px] rounded-lg bg-obsidian text-white hover:bg-gold-600 disabled:bg-stone-300 disabled:text-stone-500 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors px-2"
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span>{!inStock ? 'Sold Out' : adding ? 'Adding...' : 'Add to Bag'}</span>
        </button>
      </div>
    </article>
  );
}
