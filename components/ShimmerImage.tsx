"use client";

import React, { useState } from 'react';

interface ShimmerImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
  darkSkeleton?: boolean;
}

export default function ShimmerImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-square',
  priority = false,
  fit = 'cover',
  darkSkeleton = false,
}: ShimmerImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const validSrc = src && src.trim().length > 0 ? src.trim() : '';

  return (
    <div className={`relative overflow-hidden ${aspectClass} ${className}`}>
      {(!loaded || !validSrc) && !failed && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${darkSkeleton ? 'amz-shimmer-dark' : 'amz-shimmer'}`}
        />
      )}

      {validSrc && !failed ? (
        <img
          src={validSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
            setLoaded(true);
          }}
          className={`w-full h-full ${fit === 'contain' ? 'object-contain' : 'object-cover'} transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="w-full h-full bg-obsidian flex flex-col items-center justify-center p-3 text-center">
          <span className="font-serif text-lg font-bold tracking-widest text-gold-300">AMZ</span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold-200/70">Fragrance</span>
        </div>
      )}
    </div>
  );
}
