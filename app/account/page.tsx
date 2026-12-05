"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, LogOut, Package, Shield, User } from 'lucide-react';
import { getDbClient } from '@/lib/supabase';
import { useStore } from '@/lib/store-context';
import { fetchUserOrders, formatPKR } from '@/lib/db';
import type { Order } from '@/lib/types';

export default function AccountPage() {
  const { user, isAdmin, signOut, showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (!user?.id) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    fetchUserOrders(user.id)
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [user?.id]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const db = getDbClient();
    try {
      if (mode === 'login') {
        const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        showToast('Signed in successfully!');
      } else {
        const { error } = await db.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (error) throw error;
        showToast('Account created! Please check your email or sign in.');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-full bg-obsidian text-gold-300 mx-auto flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-obsidian">
              {mode === 'login' ? 'Sign In to Amz Fragrance' : 'Create Customer Account'}
            </h1>
            <p className="text-xs text-stone-500">Sync your bag, wishlist & orders across devices</p>
          </div>

          <div className="grid grid-cols-2 bg-stone-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-lg ${mode === 'login' ? 'bg-obsidian text-white' : 'text-stone-600'}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`py-2 rounded-lg ${mode === 'signup' ? 'bg-obsidian text-white' : 'text-stone-600'}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 pl-3 pr-10 rounded-xl border border-stone-300 text-sm"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 p-1"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 rounded-xl bg-obsidian text-white font-bold text-sm hover:bg-gold-600 transition-colors"
            >
              {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-8 space-y-6">
      <div className="rounded-2xl bg-obsidian text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-gold-300 font-semibold uppercase tracking-wider">My Account</p>
          <h1 className="font-serif text-2xl font-bold">{user.email}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <Link
              href="/admin/"
              prefetch={false}
              className="px-4 py-2 rounded-xl bg-gold-500 text-obsidian text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Shield className="w-4 h-4" /> Open Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={signOut}
            className="px-4 py-2 rounded-xl border border-white/25 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-serif text-xl font-bold text-obsidian flex items-center gap-2">
          <Package className="w-5 h-5 text-gold-700" /> Your Order History
        </h2>
        {loadingOrders ? (
          <div className="space-y-3">
            {[1, 2].map((n) => (
              <div key={n} className="h-24 rounded-xl amz-shimmer" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-stone-200 p-6 text-center text-xs text-stone-500">
            No orders placed under this account yet.{' '}
            <Link href="/shop/" className="text-gold-700 font-bold underline">Shop now</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-obsidian">{o.order_number}</p>
                  <p className="text-xs text-stone-500">
                    {new Date(o.created_at).toLocaleDateString()} • {o.payment_method} • {o.city}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-gold-100 text-gold-700 text-xs font-bold">
                    {o.order_status}
                  </span>
                  <span className="text-sm font-bold text-crimson-600">{formatPKR(o.total_amount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
