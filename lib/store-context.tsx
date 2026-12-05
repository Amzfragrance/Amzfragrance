"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getDbClient } from './supabase';
import {
  DEFAULT_SETTINGS,
  addCartItem as dbAddCartItem,
  buildCategoryTree,
  fetchCartItems,
  fetchCategories,
  fetchSiteSettings,
  fetchWishlistIds,
  removeCartItem as dbRemoveCartItem,
  toggleWishlistItem,
  updateCartQuantity as dbUpdateCartQuantity,
} from './db';
import type { CartItem, Category, CategoryNode, SiteSettings } from './types';

interface StoreContextValue {
  settings: SiteSettings;
  categories: Category[];
  categoryTree: CategoryNode[];
  cart: CartItem[];
  wishlistIds: string[];
  user: User | null;
  isAdmin: boolean;
  loadingInitial: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  refreshStoreMeta: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addToCart: (
    payload: Omit<CartItem, 'id' | 'product'>,
    options?: { openDrawer?: boolean }
  ) => Promise<void>;
  updateCartQty: (itemId: string, qty: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  signOut: () => Promise<void>;
  cartCount: number;
  cartSubtotal: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const refreshStoreMeta = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([fetchSiteSettings(), fetchCategories(false)]);
      setSettings(s);
      setCategories(c);
    } catch {
      // keep safe state
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const [items, wish] = await Promise.all([fetchCartItems(user?.id), fetchWishlistIds(user?.id)]);
      setCart(items);
      setWishlistIds(wish);
    } catch {
      // ignore transient errors
    }
  }, [user?.id]);

  useEffect(() => {
    const db = getDbClient();
    let mounted = true;

    (async () => {
      const { data: sess } = await db.auth.getSession();
      const authUser = sess?.session?.user ?? null;
      if (!mounted) return;
      setUser(authUser);

      try {
        const [s, c, items, wish] = await Promise.all([
          fetchSiteSettings(),
          fetchCategories(false),
          fetchCartItems(authUser?.id),
          fetchWishlistIds(authUser?.id),
        ]);
        if (!mounted) return;
        setSettings(s);
        setCategories(c);
        setCart(items);
        setWishlistIds(wish);
      } finally {
        if (mounted) setLoadingInitial(false);
      }
    })();

    const { data: authSub } = db.auth.onAuthStateChange((_evt, session) => {
      const u = session?.user ?? null;
      setUser(u);
      fetchCartItems(u?.id).then(setCart).catch(() => {});
      fetchWishlistIds(u?.id).then(setWishlistIds).catch(() => {});
    });

    // Real-time cloud sync: changes from Admin reflect live across open sessions
    const channel = db
      .channel('amz-live-store')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => {
        fetchSiteSettings().then(setSettings).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, () => {
        fetchCategories(false).then(setCategories).catch(() => {});
      })
      .subscribe();

    return () => {
      mounted = false;
      authSub.subscription.unsubscribe();
      db.removeChannel(channel);
    };
  }, []);

  const addToCart = useCallback(
    async (payload: Omit<CartItem, 'id' | 'product'>, options?: { openDrawer?: boolean }) => {
      await dbAddCartItem(payload, user?.id);
      await refreshCart();
      if (options?.openDrawer !== false) {
        setIsCartOpen(true);
      }
      showToast('Added to your shopping bag');
    },
    [refreshCart, showToast, user?.id]
  );

  const updateCartQty = useCallback(
    async (itemId: string, qty: number) => {
      setCart((prev) =>
        qty <= 0 ? prev.filter((i) => i.id !== itemId) : prev.map((i) => (i.id === itemId ? { ...i, quantity: qty } : i))
      );
      await dbUpdateCartQuantity(itemId, qty);
      await refreshCart();
    },
    [refreshCart]
  );

  const removeFromCart = useCallback(
    async (itemId: string) => {
      setCart((prev) => prev.filter((i) => i.id !== itemId));
      await dbRemoveCartItem(itemId);
      await refreshCart();
    },
    [refreshCart]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const added = await toggleWishlistItem(productId, user?.id);
      setWishlistIds((prev) => (added ? [...prev, productId] : prev.filter((id) => id !== productId)));
      showToast(added ? 'Saved to wishlist' : 'Removed from wishlist');
    },
    [showToast, user?.id]
  );

  const signOut = useCallback(async () => {
    const db = getDbClient();
    await db.auth.signOut();
    setUser(null);
    await refreshCart();
    showToast('Signed out');
  }, [refreshCart, showToast]);

  const categoryTree = useMemo(() => buildCategoryTree(categories), [categories]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const unit = (item.product?.base_price || 0) + (item.size_extra || 0) + (item.color_extra || 0);
        return sum + unit * item.quantity;
      }, 0),
    [cart]
  );

  const isAdmin = useMemo(() => user?.app_metadata?.role === 'admin', [user]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        categoryTree,
        cart,
        wishlistIds,
        user,
        isAdmin,
        loadingInitial,
        isCartOpen,
        setIsCartOpen,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        toastMessage,
        showToast,
        refreshStoreMeta,
        refreshCart,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        signOut,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[90] px-4 py-2.5 rounded-full bg-obsidian text-white border border-gold-400/50 shadow-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap animate-fade-in"
        >
          <span className="w-2 h-2 rounded-full bg-gold-400" />
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
