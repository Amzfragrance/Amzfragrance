"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingCart,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { getDbClient } from '@/lib/supabase';
import {
  adminAnswerQuestion,
  adminDeleteBanner,
  adminDeleteBrandLogo,
  adminDeleteCategory,
  adminDeleteCoupon,
  adminDeleteInquiry,
  adminDeleteOrder,
  adminDeleteProduct,
  adminDeleteReview,
  adminFetchCoupons,
  adminFetchInquiries,
  adminFetchOrders,
  adminFetchProducts,
  adminFetchQuestions,
  adminFetchReviews,
  adminSaveBanner,
  adminSaveBrandLogo,
  adminSaveCategory,
  adminSaveCoupon,
  adminSaveSiteSettings,
  adminUpdateInquiryStatus,
  adminUpdateOrder,
  adminUpdateReview,
  buildCategoryTree,
  fetchBanners,
  fetchBrandLogos,
  fetchCategories,
  fetchSiteSettings,
  formatPKR,
} from '@/lib/db';
import { uploadCompressedImage } from '@/lib/image-compress';
import type {
  Banner,
  BrandLogo,
  Category,
  CategoryNode,
  Coupon,
  CustomerInquiry,
  Order,
  Product,
  ProductQuestion,
  ProductReview,
  SiteSettings,
} from '@/lib/types';
import { useStore } from '@/lib/store-context';
import ShimmerImage from '../ShimmerImage';
import ProductFormModal from './ProductFormModal';
import { OrderInvoiceModal, PaymentProofModal } from './OrderInvoiceModal';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'banners'
  | 'orders'
  | 'coupons'
  | 'brands'
  | 'reviews'
  | 'inquiries'
  | 'settings';

export default function AdminDashboardClient() {
  const { user, isAdmin, settings: liveSettings, refreshStoreMeta, showToast } = useStore();

  // Auth Login State
  const [loginEmail, setLoginEmail] = useState('amzfragrance24hours@gmail.com');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin Workspace State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [loadingData, setLoadingData] = useState(false);

  // Datasets
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [brands, setBrands] = useState<BrandLogo[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(liveSettings);

  // Custom Confirm Delete Modal (Zero native localhost confirm/alert!)
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Product Hub controls
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Categories form controls
  const [catName, setCatName] = useState('');
  const [catParentId, setCatParentId] = useState<string | null>(null);
  const [catLevel, setCatLevel] = useState(0);
  const [catImageUrl, setCatImageUrl] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catShowTop, setCatShowTop] = useState(true);
  const [catSortOrder, setCatSortOrder] = useState(0);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [uploadingCatImg, setUploadingCatImg] = useState(false);

  // Banners Hub
  const [uploadingBanner, setUploadingBanner] = useState(false);

  // Orders Hub
  const [orderFilter, setOrderFilter] = useState('All');
  const [proofModal, setProofModal] = useState<{ url: string; num: string } | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Coupons Hub
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'fixed' | 'percentage'>('fixed');
  const [couponVal, setCouponVal] = useState('500');
  const [couponMin, setCouponMin] = useState('1500');
  const [couponFreeShip, setCouponFreeShip] = useState(false);

  // Brands Hub
  const [brandName, setBrandName] = useState('');
  const [brandSub, setBrandSub] = useState('');
  const [brandImg, setBrandImg] = useState('');

  // Q&A Answer drafts
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});

  const loadAllAdminData = useCallback(async (silent = false) => {
    if (!isAdmin) return;
    if (!silent) setLoadingData(true);
    try {
      const [p, c, b, o, cp, br, rv, qs, inq, st] = await Promise.all([
        adminFetchProducts(),
        fetchCategories(true),
        fetchBanners(true),
        adminFetchOrders(),
        adminFetchCoupons(),
        fetchBrandLogos(true),
        adminFetchReviews(),
        adminFetchQuestions(),
        adminFetchInquiries(),
        fetchSiteSettings(),
      ]);
      setProducts(p);
      setCategories(c);
      setBanners(b);
      setOrders(o);
      setCoupons(cp);
      setBrands(br);
      setReviews(rv);
      setQuestions(qs);
      setInquiries(inq);
      setSettingsForm(st);
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch (err) {
      if (!silent) showToast(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      if (!silent) setLoadingData(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (isAdmin) {
      loadAllAdminData(false);
    }
  }, [isAdmin, loadAllAdminData]);

  // Silent 30-second Auto-Sync (data only, never reloads page or switches tab)
  useEffect(() => {
    if (!isAdmin || !autoSync) return;
    const timer = setInterval(() => {
      loadAllAdminData(true);
    }, 30000);
    return () => clearInterval(timer);
  }, [autoSync, isAdmin, loadAllAdminData]);

  const categoryTree = useMemo(() => buildCategoryTree(categories), [categories]);
  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c.name])), [categories]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const db = getDbClient();
      const { data, error } = await db.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPass,
      });
      if (error) throw error;
      if (data.user?.app_metadata?.role !== 'admin') {
        await db.auth.signOut();
        throw new Error('This account does not have administrator access.');
      }
      setLoginPass('');
      showToast('Admin Console unlocked');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setLoggingIn(false);
    }
  };

  // CSV Export for Products Hub (all fields + cover & gallery URLs + categories)
  const handleDownloadCsv = () => {
    const headers = [
      'ID',
      'Title',
      'Slug',
      'SKU',
      'Short Tagline',
      'Main Category',
      'Subcategory',
      'Product Type',
      'Gender',
      'Scent Family',
      'Season',
      'Style',
      'Concentration',
      'Lasting Hours',
      'Projection',
      'Top Notes',
      'Heart Notes',
      'Base Notes',
      'Base Price (PKR)',
      'Compare Price (PKR)',
      'Stock',
      'Cover Image URL',
      'Gallery URLs',
      'Has Sizes',
      'Sizes JSON',
      'Has Colors',
      'Colors JSON',
      'Flash Deal',
      'Best Seller',
      'Active',
      'Description',
    ];

    const esc = (val: unknown) => {
      const s = String(val ?? '').replace(/"/g, '""');
      return `"${s}"`;
    };

    const rows = products.map((p) => [
      p.id,
      p.title,
      p.slug,
      p.sku,
      p.short_tagline,
      p.category_id ? catMap[p.category_id] || '' : '',
      p.subcategory_id ? catMap[p.subcategory_id] || '' : '',
      p.product_type,
      p.gender,
      p.scent_family,
      p.season,
      p.style,
      p.concentration,
      p.lasting_hours,
      p.projection,
      p.top_notes,
      p.heart_notes,
      p.base_notes,
      p.base_price,
      p.compare_at_price ?? '',
      p.stock,
      p.cover_image_url,
      (p.gallery_urls || []).join(' | '),
      p.has_sizes,
      JSON.stringify(p.sizes || []),
      p.has_colors,
      JSON.stringify(p.colors || []),
      p.is_flash_deal,
      p.is_best_seller,
      p.is_active,
      p.description,
    ]);

    const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `amz-fragrance-products-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Complete catalog CSV downloaded!');
  };

  // Filtered products & orders
  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = prodCatFilter === 'all' || p.category_id === prodCatFilter;
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.short_tagline.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [prodCatFilter, prodSearch, products]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders;
    return orders.filter((o) => o.order_status === orderFilter);
  }, [orderFilter, orders]);

  const totalRevenue = useMemo(
    () => orders.filter((o) => o.order_status !== 'Cancelled').reduce((s, o) => s + o.total_amount, 0),
    [orders]
  );

  // ---------- AUTH GATE UI ----------
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-charcoal border border-gold-400/35 p-6 sm:p-8 text-white shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <img
              src="/images/amz-logo-darkbg.webp"
              alt="Amz Fragrance Admin"
              className="h-14 w-auto mx-auto object-contain"
            />
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-gold-300 font-bold">
              <Lock className="w-3.5 h-3.5" /> Secured Management Console
            </div>
            <h1 className="font-serif text-2xl font-bold">Admin Sign In</h1>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-obsidian border border-gold-400/30 text-sm text-white focus:outline-none focus:border-gold-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-300 mb-1">Admin Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-obsidian border border-gold-400/30 text-sm text-white focus:outline-none focus:border-gold-400"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-gold-300 p-1"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && <p className="text-xs text-red-400 font-semibold">{loginError}</p>}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full h-11 rounded-xl bg-gold-500 text-obsidian font-bold text-sm hover:bg-gold-400 transition-colors"
            >
              {loggingIn ? 'Verifying...' : 'Unlock Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------- CATEGORY TREE RENDERER ----------
  const renderAdminCategoryNodes = (nodes: CategoryNode[], depth = 0) =>
    nodes.map((node) => (
      <div key={node.id} className={`${depth > 0 ? 'ml-4 sm:ml-7 pl-3 border-l-2 border-gold-300/60 mt-2' : 'mt-2.5'}`}>
        <div className="rounded-xl border border-stone-200 bg-white p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {depth === 0 && node.image_url && (
              <img src={node.image_url} alt={node.name} className="w-11 h-11 rounded-lg object-cover border border-stone-200 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-sm text-obsidian">{node.name}</p>
                <span className="px-2 py-0.5 rounded bg-stone-100 text-[10px] font-semibold text-stone-600">
                  {depth === 0 ? 'Main Category' : `Sub Level ${depth}`}
                </span>
                {depth === 0 && node.show_in_top_categories && (
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Shown in Home Top Strip
                  </span>
                )}
              </div>
              {node.description && <p className="text-[11px] text-stone-500 line-clamp-1">{node.description}</p>}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <button
              type="button"
              onClick={() => {
                setEditingCatId(null);
                setCatName('');
                setCatParentId(node.id);
                setCatLevel(node.level + 1);
                setCatImageUrl('');
                setCatDesc('');
                setCatShowTop(false);
                setCatSortOrder(0);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-gold-50 text-gold-700 hover:bg-gold-100 font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Subcategory
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingCatId(node.id);
                setCatName(node.name);
                setCatParentId(node.parent_id);
                setCatLevel(node.level);
                setCatImageUrl(node.image_url || '');
                setCatDesc(node.description || '');
                setCatShowTop(node.show_in_top_categories);
                setCatSortOrder(node.sort_order);
              }}
              className="p-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-obsidian"
              aria-label={`Edit ${node.name}`}
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setConfirmDelete({
                  title: 'Delete Category',
                  message: `Permanently delete "${node.name}" and any nested subcategories inside it?`,
                  onConfirm: async () => {
                    await adminDeleteCategory(node.id);
                    await loadAllAdminData(true);
                    await refreshStoreMeta();
                    showToast('Category deleted permanently');
                  },
                })
              }
              className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-crimson-600"
              aria-label={`Delete ${node.name}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {node.children.length > 0 && renderAdminCategoryNodes(node.children, depth + 1)}
      </div>
    ));

  const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Product Hub', icon: Package },
    { id: 'categories', label: 'Categories & Subs', icon: FolderTree },
    { id: 'banners', label: 'Banners Hub', icon: ImageIcon },
    { id: 'orders', label: 'Order Manager', icon: ShoppingCart },
    { id: 'coupons', label: 'Coupon Codes', icon: Tag },
    { id: 'brands', label: 'Trust & Brands', icon: Award },
    { id: 'reviews', label: 'Reviews & Q&A', icon: MessageSquare },
    { id: 'inquiries', label: 'Inquiries & Leads', icon: Inbox },
    { id: 'settings', label: 'Store Settings', icon: Settings },
  ];

  const SidebarBody = () => (
    <div className="flex flex-col h-full justify-between p-4 bg-obsidian text-white">
      <div className="space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <img src="/images/amz-logo-darkbg.webp" alt="Amz Fragrance" className="h-10 w-auto object-contain" />
          <button type="button" onClick={() => setMobileNavOpen(false)} className="lg:hidden p-1 text-stone-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  active ? 'bg-gold-500 text-obsidian font-bold' : 'text-stone-300 hover:bg-white/10'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-2 px-3 rounded-lg bg-white/10 text-center font-semibold hover:bg-white/15"
        >
          Open Live Storefront ↗
        </a>
        <button
          type="button"
          onClick={() => getDbClient().auth.signOut()}
          className="w-full py-2 px-3 rounded-lg border border-white/15 text-stone-300 hover:text-white flex items-center justify-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100 text-obsidian flex">
      {/* FIXED / STICKY LEFT SIDEBAR (Never scrolls away when right side scrolls!) */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen overflow-y-auto border-r border-gold-500/20">
        <SidebarBody />
      </aside>

      {/* Mobile Admin Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[85] lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative w-64 h-full overflow-y-auto z-10">
            <SidebarBody />
          </aside>
        </div>
      )}

      {/* RIGHT SCROLLABLE WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Control Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-stone-200 px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-stone-200"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-serif text-lg sm:text-xl font-bold text-obsidian">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setAutoSync(!autoSync)}
              className={`px-3 py-1.5 rounded-full font-bold border flex items-center gap-1.5 ${
                autoSync
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-stone-100 text-stone-500 border-stone-200'
              }`}
              title="Silently refreshes data every 30 seconds without leaving this view"
            >
              <span className={`w-2 h-2 rounded-full ${autoSync ? 'bg-emerald-500 animate-pulse' : 'bg-stone-400'}`} />
              <span className="hidden sm:inline">Auto-Sync 30s:</span> {autoSync ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={() => loadAllAdminData(false)}
              className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 font-semibold inline-flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{lastSyncedAt ? `Synced ${lastSyncedAt}` : 'Sync Now'}</span>
            </button>
          </div>
        </header>

        <div className="p-3 sm:p-6 space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: 'Total Revenue', val: formatPKR(totalRevenue) },
                  { label: 'Orders', val: String(orders.length) },
                  { label: 'Active Products', val: String(products.filter((p) => p.is_active).length) },
                  { label: 'Categories & Subs', val: String(categories.length) },
                ].map((k) => (
                  <div key={k.label} className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
                    <p className="text-xs text-stone-500 font-semibold">{k.label}</p>
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-obsidian mt-1">{k.val}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-white border border-stone-200 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold">Recent Orders</h2>
                  <button type="button" onClick={() => setActiveTab('orders')} className="text-xs font-bold text-gold-700">
                    Manage All Orders →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-stone-200 text-stone-500">
                      <tr>
                        <th className="py-2 pr-3">Order #</th>
                        <th className="py-2 pr-3">Customer</th>
                        <th className="py-2 pr-3">City</th>
                        <th className="py-2 pr-3">Payment</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {orders.slice(0, 8).map((o) => (
                        <tr key={o.id}>
                          <td className="py-2.5 pr-3 font-bold">{o.order_number}</td>
                          <td className="py-2.5 pr-3">{o.customer_name}</td>
                          <td className="py-2.5 pr-3">{o.city}</td>
                          <td className="py-2.5 pr-3">{o.payment_method}</td>
                          <td className="py-2.5 pr-3">
                            <span className="px-2 py-0.5 rounded-full bg-gold-100 text-gold-700 font-bold">
                              {o.order_status}
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-bold">{formatPKR(o.total_amount)}</td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-stone-400">
                            No orders placed yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCT HUB */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200">
                <div className="flex flex-1 gap-2 flex-wrap">
                  <input
                    type="search"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Search title, SKU, notes..."
                    className="h-10 px-3 rounded-xl border border-stone-300 text-xs flex-1 min-w-[180px]"
                  />
                  <select
                    value={prodCatFilter}
                    onChange={(e) => setProdCatFilter(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-stone-300 text-xs bg-white"
                  >
                    <option value="all">All Categories</option>
                    {categories
                      .filter((c) => !c.parent_id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="px-3.5 h-10 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4 text-gold-700" /> Export All CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setProductModalOpen(true);
                    }}
                    className="px-4 h-10 rounded-xl bg-obsidian text-white hover:bg-gold-600 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Add Product
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredProducts.map((p) => (
                  <div key={p.id} className="rounded-2xl bg-white border border-stone-200 p-3.5 flex gap-3 shadow-sm">
                    <ShimmerImage
                      src={p.cover_image_url}
                      alt={p.title}
                      aspectClass="aspect-square"
                      className="w-20 h-20 rounded-xl bg-stone-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif font-bold text-sm text-obsidian truncate">{p.title}</h3>
                          {p.is_flash_deal && (
                            <span className="px-1.5 py-0.5 rounded bg-crimson-600 text-white text-[10px] font-bold shrink-0">
                              FLASH
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500 truncate">
                          {p.category_id ? catMap[p.category_id] : 'Uncategorized'} • Stock: {p.stock}
                        </p>
                        <p className="text-sm font-bold text-crimson-600 mt-0.5">{formatPKR(p.base_price)}</p>
                      </div>

                      <div className="flex items-center justify-end gap-1.5 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(p);
                            setProductModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              title: 'Delete Product',
                              message: `Permanently delete "${p.title}" from your live catalog?`,
                              onConfirm: async () => {
                                await adminDeleteProduct(p.id);
                                await loadAllAdminData(true);
                                showToast('Product deleted permanently');
                              },
                            })
                          }
                          className="px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-50 text-crimson-600 text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. CATEGORIES & DARAZ-STYLE MULTI-SUBCATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!catName.trim()) return;
                  try {
                    await adminSaveCategory(
                      {
                        name: catName,
                        parent_id: catParentId,
                        level: catLevel,
                        image_url: catParentId ? '' : catImageUrl,
                        description: catDesc,
                        show_in_top_categories: catParentId ? false : catShowTop,
                        sort_order: catSortOrder,
                      },
                      editingCatId || undefined
                    );
                    setEditingCatId(null);
                    setCatName('');
                    setCatParentId(null);
                    setCatLevel(0);
                    setCatImageUrl('');
                    setCatDesc('');
                    setCatShowTop(true);
                    await loadAllAdminData(true);
                    await refreshStoreMeta();
                    showToast(editingCatId ? 'Category updated!' : 'Category created!');
                  } catch (err) {
                    showToast(err instanceof Error ? err.message : 'Save failed');
                  }
                }}
                className="lg:col-span-4 rounded-2xl bg-white border border-stone-200 p-4 space-y-3 text-xs sticky top-20"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-base font-bold">
                    {editingCatId
                      ? 'Edit Category'
                      : catParentId
                      ? `New Subcategory under "${catMap[catParentId] || 'Parent'}"`
                      : 'Add Main Category'}
                  </h2>
                  {(editingCatId || catParentId) && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setCatParentId(null);
                        setCatLevel(0);
                        setCatName('');
                        setCatImageUrl('');
                        setCatDesc('');
                      }}
                      className="text-crimson-600 font-bold"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Category or Subcategory Name *"
                  className="w-full h-10 px-3 rounded-lg border border-stone-300"
                />

                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="SEO intro / short description"
                  className="w-full p-2.5 rounded-lg border border-stone-300"
                />

                <input
                  type="number"
                  value={catSortOrder}
                  onChange={(e) => setCatSortOrder(Number(e.target.value) || 0)}
                  placeholder="Sort Order (0, 1, 2...)"
                  className="w-full h-10 px-3 rounded-lg border border-stone-300"
                />

                {/* Only Main Categories (no parent_id) have Images and Home Top Strip toggle */}
                {!catParentId && (
                  <>
                    <label className="flex items-center gap-2 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={catShowTop}
                        onChange={(e) => setCatShowTop(e.target.checked)}
                      />
                      Show in &ldquo;Top Categories&rdquo; on Home Page
                    </label>

                    <div>
                      <p className="font-bold mb-1">Main Category Image (Auto-compressed WebP)</p>
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-300 cursor-pointer hover:bg-stone-50 font-semibold">
                        <Upload className="w-4 h-4 text-gold-700" />
                        <span>{uploadingCatImg ? 'Compressing...' : 'Upload Category Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setUploadingCatImg(true);
                            try {
                              const r = await uploadCompressedImage(f, 'categories', { maxWidth: 800, maxHeight: 800, targetMaxKb: 80 });
                              setCatImageUrl(r.url);
                            } finally {
                              setUploadingCatImg(false);
                            }
                          }}
                        />
                      </label>
                      {catImageUrl && (
                        <img src={catImageUrl} alt="Preview" className="mt-2 w-20 h-20 rounded-lg object-cover border" />
                      )}
                    </div>
                  </>
                )}

                {catParentId && (
                  <p className="text-[11px] text-stone-500 bg-stone-50 p-2 rounded-lg">
                    Subcategories do not require an image—keeping your Daraz-style nested navigation super fast.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={uploadingCatImg}
                  className="w-full h-10 rounded-xl bg-obsidian text-white font-bold hover:bg-gold-600 transition-colors"
                >
                  {editingCatId ? 'Update Category' : 'Save Category'}
                </button>
              </form>

              <div className="lg:col-span-8 space-y-2">
                {renderAdminCategoryNodes(categoryTree)}
              </div>
            </div>
          )}

          {/* 4. BANNERS HUB (Image-only + exact dimensions) */}
          {activeTab === 'banners' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-lg font-bold">Image-Only Homepage Banners</h2>
                    <p className="text-xs text-stone-600">
                      Recommended Exact Size: <strong className="text-obsidian">1600 × 600 px</strong> (16:6 wide, keep bottles centered so mobile &amp; desktop display full artwork without cropped edges). Automatically compressed to KB WebP.
                    </p>
                  </div>
                  <label className="px-4 py-2.5 rounded-xl bg-obsidian text-white hover:bg-gold-600 text-xs font-bold inline-flex items-center gap-2 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingBanner ? 'Compressing & Uploading...' : 'Upload New Banner Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploadingBanner(true);
                        try {
                          const res = await uploadCompressedImage(f, 'banners', {
                            maxWidth: 1600,
                            maxHeight: 900,
                            targetMaxKb: 110,
                          });
                          await adminSaveBanner({
                            title: f.name.replace(/\.[^.]+$/, ''),
                            image_url: res.url,
                            sort_order: banners.length + 1,
                            is_active: true,
                          });
                          await loadAllAdminData(true);
                          showToast(`Banner published (${res.sizeKb} KB WebP)!`);
                        } catch (err) {
                          showToast(err instanceof Error ? err.message : 'Banner upload failed');
                        } finally {
                          setUploadingBanner(false);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b, idx) => (
                  <div key={b.id} className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm">
                    <img src={b.image_url} alt={b.title} className="w-full aspect-[16/6] object-cover" />
                    <div className="p-3 flex items-center justify-between text-xs">
                      <span className="font-bold">Banner #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            title: 'Delete Banner',
                            message: 'Remove this banner from the homepage permanently?',
                            onConfirm: async () => {
                              await adminDeleteBanner(b.id);
                              await loadAllAdminData(true);
                              showToast('Banner removed');
                            },
                          })
                        }
                        className="px-3 py-1 rounded-lg border border-red-200 text-crimson-600 font-bold hover:bg-red-50 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. ORDER MANAGER */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {['All', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                      orderFilter === st ? 'bg-obsidian text-gold-300' : 'bg-white border border-stone-200 text-stone-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredOrders.map((o) => (
                  <div key={o.id} className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3 shadow-sm text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
                      <div>
                        <span className="font-serif text-base font-bold text-obsidian mr-2">{o.order_number}</span>
                        <span className="text-stone-500">{new Date(o.created_at).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {o.payment_proof_url && (
                          <button
                            type="button"
                            onClick={() => setProofModal({ url: o.payment_proof_url, num: o.order_number })}
                            className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> View Payment Proof
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(o)}
                          className="px-3 py-1.5 rounded-lg bg-gold-50 border border-gold-300 text-obsidian font-bold inline-flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" /> Invoice / PDF
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              title: 'Delete Order',
                              message: `Permanently delete order ${o.order_number}?`,
                              onConfirm: async () => {
                                await adminDeleteOrder(o.id);
                                await loadAllAdminData(true);
                                showToast('Order deleted');
                              },
                            })
                          }
                          className="p-1.5 rounded-lg border border-red-200 text-crimson-600 hover:bg-red-50"
                          aria-label="Delete order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <p className="font-bold text-obsidian">{o.customer_name} • {o.customer_phone}</p>
                        <p className="text-stone-600">{o.delivery_address}, {o.city} ({o.address_type})</p>
                      </div>
                      <div>
                        <p><strong>Method:</strong> {o.payment_method} ({o.payment_status})</p>
                        <p><strong>Items:</strong> {(o.order_items || []).map((i) => `${i.product_title}×${i.quantity}`).join(', ')}</p>
                      </div>
                      <div className="md:text-right">
                        <p className="text-base font-bold text-crimson-600">{formatPKR(o.total_amount)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
                      <select
                        value={o.order_status}
                        onChange={async (e) => {
                          await adminUpdateOrder(o.id, { order_status: e.target.value });
                          await loadAllAdminData(true);
                          showToast('Order status updated');
                        }}
                        className="h-9 px-2.5 rounded-lg border border-stone-300 bg-white font-semibold"
                      >
                        {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>

                      <select
                        value={o.payment_status}
                        onChange={async (e) => {
                          await adminUpdateOrder(o.id, { payment_status: e.target.value });
                          await loadAllAdminData(true);
                          showToast('Payment status updated');
                        }}
                        className="h-9 px-2.5 rounded-lg border border-stone-300 bg-white font-semibold"
                      >
                        {['Pending', 'Verification Needed', 'Paid', 'Refunded'].map((s) => (
                          <option key={s} value={s}>Payment: {s}</option>
                        ))}
                      </select>

                      <input
                        type="text"
                        defaultValue={o.courier_name}
                        placeholder="Courier (e.g. TCS / Leopards)"
                        onBlur={async (e) => {
                          if (e.target.value !== o.courier_name) {
                            await adminUpdateOrder(o.id, { courier_name: e.target.value });
                            showToast('Courier saved');
                          }
                        }}
                        className="h-9 px-2.5 rounded-lg border border-stone-300"
                      />

                      <input
                        type="text"
                        defaultValue={o.tracking_number}
                        placeholder="Tracking # (auto-saves on blur)"
                        onBlur={async (e) => {
                          if (e.target.value !== o.tracking_number) {
                            await adminUpdateOrder(o.id, { tracking_number: e.target.value });
                            showToast('Tracking # saved');
                          }
                        }}
                        className="h-9 px-2.5 rounded-lg border border-stone-300"
                      />
                    </div>
                  </div>
                ))}
                {filteredOrders.length === 0 && (
                  <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-stone-400">
                    No orders in this status.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. COUPONS */}
          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!couponCode.trim()) return;
                  await adminSaveCoupon({
                    code: couponCode,
                    discount_type: couponType,
                    discount_value: Number(couponVal) || 0,
                    min_order_amount: Number(couponMin) || 0,
                    free_shipping: couponFreeShip,
                    is_active: true,
                  });
                  setCouponCode('');
                  await loadAllAdminData(true);
                  showToast('Coupon saved!');
                }}
                className="lg:col-span-4 rounded-2xl bg-white border border-stone-200 p-4 space-y-3 text-xs"
              >
                <h2 className="font-serif text-base font-bold">Create Discount Coupon</h2>
                <input type="text" required value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Code (e.g. EID10)" className="w-full h-10 px-3 rounded-lg border border-stone-300 uppercase" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={couponType} onChange={(e) => setCouponType(e.target.value as 'fixed' | 'percentage')} className="h-10 px-2.5 rounded-lg border border-stone-300 bg-white">
                    <option value="fixed">Fixed PKR Off</option>
                    <option value="percentage">Percentage % Off</option>
                  </select>
                  <input type="number" value={couponVal} onChange={(e) => setCouponVal(e.target.value)} placeholder="Amount" className="h-10 px-2.5 rounded-lg border border-stone-300" />
                </div>
                <input type="number" value={couponMin} onChange={(e) => setCouponMin(e.target.value)} placeholder="Min Order Amount (PKR)" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                <label className="flex items-center gap-2 font-bold">
                  <input type="checkbox" checked={couponFreeShip} onChange={(e) => setCouponFreeShip(e.target.checked)} />
                  Includes Free Shipping
                </label>
                <button type="submit" className="w-full h-10 rounded-xl bg-obsidian text-white font-bold">Add Coupon</button>
              </form>

              <div className="lg:col-span-8 space-y-2.5">
                {coupons.map((cp) => (
                  <div key={cp.id} className="rounded-xl bg-white border border-stone-200 p-3.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-sm text-obsidian">{cp.code}</p>
                      <p className="text-stone-500">
                        {cp.discount_type === 'percentage' ? `${cp.discount_value}% Off` : `${formatPKR(cp.discount_value)} Off`} • Min {formatPKR(cp.min_order_amount)} {cp.free_shipping ? '• Free Shipping' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          title: 'Delete Coupon',
                          message: `Delete promo code "${cp.code}"?`,
                          onConfirm: async () => {
                            await adminDeleteCoupon(cp.id);
                            await loadAllAdminData(true);
                            showToast('Coupon deleted');
                          },
                        })
                      }
                      className="p-2 rounded-lg border border-red-200 text-crimson-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. BRANDS / TRUST MARQUEE */}
          {activeTab === 'brands' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!brandName.trim()) return;
                  await adminSaveBrandLogo({ name: brandName, subtitle: brandSub, image_url: brandImg, sort_order: brands.length + 1 });
                  setBrandName('');
                  setBrandSub('');
                  setBrandImg('');
                  await loadAllAdminData(true);
                  showToast('Trust badge added to marquee!');
                }}
                className="lg:col-span-4 rounded-2xl bg-white border border-stone-200 p-4 space-y-3 text-xs"
              >
                <h2 className="font-serif text-base font-bold">Add Trust / Brand Strip Card</h2>
                <input type="text" required value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Title (e.g. IFRA Certified)" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                <input type="text" value={brandSub} onChange={(e) => setBrandSub(e.target.value)} placeholder="Subtitle" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-300 cursor-pointer font-semibold">
                  <Upload className="w-4 h-4 text-gold-700" />
                  <span>Optional Icon/Logo Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadCompressedImage(f, 'brands', { maxWidth: 400, maxHeight: 400, targetMaxKb: 40 });
                      setBrandImg(res.url);
                    }}
                  />
                </label>
                <button type="submit" className="w-full h-10 rounded-xl bg-obsidian text-white font-bold">Add to Marquee</button>
              </form>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {brands.map((b) => (
                  <div key={b.id} className="rounded-xl bg-white border border-stone-200 p-3.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-obsidian">{b.name}</p>
                      <p className="text-stone-500">{b.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          title: 'Delete Badge',
                          message: `Delete "${b.name}" from marquee?`,
                          onConfirm: async () => {
                            await adminDeleteBrandLogo(b.id);
                            await loadAllAdminData(true);
                            showToast('Removed');
                          },
                        })
                      }
                      className="p-2 rounded-lg border border-red-200 text-crimson-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. REVIEWS & QNA */}
          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <h2 className="font-serif text-lg font-bold">Customer Reviews ({reviews.length})</h2>
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-xl bg-white border border-stone-200 p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <strong>{r.author_name} ({r.city}) • {r.rating}★</strong>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminUpdateReview(r.id, !r.is_approved);
                            await loadAllAdminData(true);
                          }}
                          className={`px-2 py-1 rounded font-bold ${r.is_approved ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}
                        >
                          {r.is_approved ? 'Approved' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              title: 'Delete Review',
                              message: 'Remove this review permanently?',
                              onConfirm: async () => {
                                await adminDeleteReview(r.id);
                                await loadAllAdminData(true);
                              },
                            })
                          }
                          className="p-1 text-crimson-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-stone-600">{r.comment}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h2 className="font-serif text-lg font-bold">Customer Questions ({questions.length})</h2>
                {questions.map((q) => (
                  <div key={q.id} className="rounded-xl bg-white border border-stone-200 p-4 space-y-2 text-xs">
                    <p className="font-bold">Q ({q.asker_name}): {q.question}</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={answerDrafts[q.id] ?? q.answer}
                        onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="Type staff answer..."
                        className="flex-1 h-9 px-2.5 rounded-lg border border-stone-300"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await adminAnswerQuestion(q.id, answerDrafts[q.id] ?? q.answer);
                          await loadAllAdminData(true);
                          showToast('Answer published!');
                        }}
                        className="px-3 h-9 rounded-lg bg-obsidian text-white font-bold"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. INQUIRIES & LEADS */}
          {activeTab === 'inquiries' && (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div key={inq.id} className="rounded-xl bg-white border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-obsidian text-gold-300 font-bold uppercase text-[10px]">
                        {inq.inquiry_type.replace('_', ' ')}
                      </span>
                      <span className="text-stone-400">{new Date(inq.created_at).toLocaleString()}</span>
                    </div>
                    <p className="font-bold text-sm">{inq.name} • {inq.phone} {inq.email ? `• ${inq.email}` : ''}</p>
                    {inq.subject && <p className="text-stone-700 font-semibold">{inq.subject}</p>}
                    {inq.order_number && <p className="text-crimson-600 font-bold">Order #: {inq.order_number}</p>}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={inq.status}
                      onChange={async (e) => {
                        await adminUpdateInquiryStatus(inq.id, e.target.value);
                        await loadAllAdminData(true);
                        showToast('Status updated');
                      }}
                      className="h-9 px-2.5 rounded-lg border border-stone-300 bg-white font-semibold"
                    >
                      <option value="New">New</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          title: 'Delete Inquiry',
                          message: 'Delete this submission permanently?',
                          onConfirm: async () => {
                            await adminDeleteInquiry(inq.id);
                            await loadAllAdminData(true);
                          },
                        })
                      }
                      className="p-2 rounded-lg border border-red-200 text-crimson-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 10. STORE & FINANCIAL SETTINGS */}
          {activeTab === 'settings' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminSaveSiteSettings(settingsForm);
                await refreshStoreMeta();
                showToast('Store settings saved & reflected live everywhere!');
              }}
              className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 space-y-5 text-xs max-w-4xl"
            >
              <h2 className="font-serif text-xl font-bold">Global Store, Shipping & Payment Accounts</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Store Name</label>
                  <input type="text" value={settingsForm.store_name} onChange={(e) => setSettingsForm({ ...settingsForm, store_name: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Tagline</label>
                  <input type="text" value={settingsForm.tagline} onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Helpline / WhatsApp Number</label>
                  <input type="text" value={settingsForm.whatsapp_number} onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value, helpline_phone: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Official Email</label>
                  <input type="email" value={settingsForm.official_email} onChange={(e) => setSettingsForm({ ...settingsForm, official_email: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1">Lahore Store / Dispatch Address</label>
                  <input type="text" value={settingsForm.store_address} onChange={(e) => setSettingsForm({ ...settingsForm, store_address: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Base Shipping Fee (PKR)</label>
                  <input type="number" value={settingsForm.base_shipping_fee} onChange={(e) => setSettingsForm({ ...settingsForm, base_shipping_fee: Number(e.target.value) || 0 })} className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Free Shipping Threshold (PKR)</label>
                  <input type="number" value={settingsForm.free_shipping_threshold} onChange={(e) => setSettingsForm({ ...settingsForm, free_shipping_threshold: Number(e.target.value) || 0 })} className="w-full h-10 px-3 rounded-lg border border-stone-300" />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                <h3 className="font-bold text-sm">Payment Accounts (Auto-synced to Checkout & Invoices)</h3>
                <label className="flex items-center gap-2 font-bold">
                  <input type="checkbox" checked={settingsForm.cod_enabled} onChange={(e) => setSettingsForm({ ...settingsForm, cod_enabled: e.target.checked })} />
                  Enable Cash on Delivery (COD)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" value={settingsForm.jazzcash_title} onChange={(e) => setSettingsForm({ ...settingsForm, jazzcash_title: e.target.value })} placeholder="JazzCash Account Title" className="h-9 px-3 rounded-lg border border-stone-300 bg-white" />
                  <input type="text" value={settingsForm.jazzcash_number} onChange={(e) => setSettingsForm({ ...settingsForm, jazzcash_number: e.target.value })} placeholder="JazzCash Number" className="h-9 px-3 rounded-lg border border-stone-300 bg-white" />
                  <input type="text" value={settingsForm.easypaisa_title} onChange={(e) => setSettingsForm({ ...settingsForm, easypaisa_title: e.target.value })} placeholder="EasyPaisa Account Title" className="h-9 px-3 rounded-lg border border-stone-300 bg-white" />
                  <input type="text" value={settingsForm.easypaisa_number} onChange={(e) => setSettingsForm({ ...settingsForm, easypaisa_number: e.target.value })} placeholder="EasyPaisa Number" className="h-9 px-3 rounded-lg border border-stone-300 bg-white" />
                  <input type="text" value={settingsForm.bank_name} onChange={(e) => setSettingsForm({ ...settingsForm, bank_name: e.target.value })} placeholder="Bank Name" className="h-9 px-3 rounded-lg border border-stone-300 bg-white" />
                  <input type="text" value={settingsForm.bank_account_title} onChange={(e) => setSettingsForm({ ...settingsForm, bank_account_title: e.target.value })} placeholder="Bank Account Title" className="h-9 px-3 rounded-lg border border-stone-300 bg-white" />
                  <input type="text" value={settingsForm.bank_iban} onChange={(e) => setSettingsForm({ ...settingsForm, bank_iban: e.target.value })} placeholder="Bank IBAN / Account #" className="sm:col-span-2 h-9 px-3 rounded-lg border border-stone-300 bg-white" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">Facebook URL</label>
                  <input type="url" value={settingsForm.facebook_url} onChange={(e) => setSettingsForm({ ...settingsForm, facebook_url: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-stone-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">Instagram URL</label>
                  <input type="url" value={settingsForm.instagram_url} onChange={(e) => setSettingsForm({ ...settingsForm, instagram_url: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-stone-300" />
                </div>
                <div>
                  <label className="block font-bold mb-1">TikTok URL</label>
                  <input type="url" value={settingsForm.tiktok_url} onChange={(e) => setSettingsForm({ ...settingsForm, tiktok_url: e.target.value })} className="w-full h-9 px-3 rounded-lg border border-stone-300" />
                </div>
              </div>

              <button type="submit" className="px-6 h-11 rounded-xl bg-obsidian text-white font-bold hover:bg-gold-600 inline-flex items-center gap-2 transition-colors">
                <CheckCircle2 className="w-4 h-4" /> Save All Store Settings
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Modals */}
      <ProductFormModal
        open={productModalOpen}
        editingProduct={editingProduct}
        categories={categories}
        onClose={() => setProductModalOpen(false)}
        onSaved={async (msg) => {
          await loadAllAdminData(true);
          showToast(msg);
        }}
        onError={(msg) => showToast(msg)}
      />

      <PaymentProofModal
        imageUrl={proofModal?.url || null}
        orderNumber={proofModal?.num || ''}
        onClose={() => setProofModal(null)}
      />

      <OrderInvoiceModal
        order={invoiceOrder}
        settings={settingsForm}
        onClose={() => setInvoiceOrder(null)}
      />

      {/* Styled Custom Delete Confirmation Modal (Zero native localhost confirm) */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-obsidian">{confirmDelete.title}</h3>
            <p className="text-xs text-stone-600 leading-relaxed">{confirmDelete.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="px-4 h-10 rounded-xl border border-stone-300 text-xs font-bold"
              >
                No, Keep It
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    await confirmDelete.onConfirm();
                    setConfirmDelete(null);
                  } catch (err) {
                    showToast(err instanceof Error ? err.message : 'Delete failed');
                  } finally {
                    setDeleting(false);
                  }
                }}
                className="px-4 h-10 rounded-xl bg-crimson-600 text-white text-xs font-bold hover:bg-crimson-700"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
