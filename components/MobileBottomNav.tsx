"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, ShoppingBag, User, Zap } from 'lucide-react';
import { useStore } from '@/lib/store-context';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, setIsCartOpen, isMobileMenuOpen, isCartOpen } = useStore();

  // Hide on Admin, or when Mobile Menu / Cart Drawer is open
  if (pathname?.startsWith('/admin') || isMobileMenuOpen || isCartOpen) {
    return null;
  }

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname?.startsWith(path);
  };

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-3 left-3 right-3 z-40 lg:hidden rounded-2xl bg-obsidian/75 backdrop-blur-md border border-gold-400/35 shadow-[0_8px_30px_rgba(0,0,0,0.35)] px-2 py-1.5"
    >
      <div className="grid grid-cols-5 items-center text-[10px] font-semibold">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
            isActive('/') ? 'text-gold-300 bg-white/10' : 'text-stone-300'
          }`}
        >
          <Home className="w-4 h-4 mb-0.5" />
          <span>Home</span>
        </Link>

        <Link
          href="/shop/"
          className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
            isActive('/shop') ? 'text-gold-300 bg-white/10' : 'text-stone-300'
          }`}
        >
          <LayoutGrid className="w-4 h-4 mb-0.5" />
          <span>Shop</span>
        </Link>

        <Link
          href="/flash/"
          className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
            isActive('/flash') ? 'text-red-400 bg-crimson-600/20' : 'text-red-300'
          }`}
        >
          <Zap className="w-4 h-4 mb-0.5 fill-current" />
          <span>Flash</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center min-h-[44px] rounded-xl text-stone-300 hover:text-gold-300 transition-colors"
        >
          <div className="relative">
            <ShoppingBag className="w-4 h-4 mb-0.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-gold-400 text-obsidian text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span>Bag</span>
        </button>

        <Link
          href="/account/"
          prefetch={false}
          className={`flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
            isActive('/account') ? 'text-gold-300 bg-white/10' : 'text-stone-300'
          }`}
        >
          <User className="w-4 h-4 mb-0.5" />
          <span>Account</span>
        </Link>
      </div>
    </nav>
  );
}
