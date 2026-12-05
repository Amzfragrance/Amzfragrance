import { getDbClient, getCartSessionId } from './supabase';
import type {
  Banner,
  BrandLogo,
  CartItem,
  Category,
  CategoryNode,
  Coupon,
  CustomerInquiry,
  Order,
  OrderItem,
  Product,
  ProductQuestion,
  ProductReview,
  SiteSettings,
  VariationOption,
} from './types';

export const PAGE_SIZE = 8;

const PRODUCT_CARD_COLS =
  'id, title, slug, sku, short_tagline, category_id, subcategory_id, product_type, gender, scent_family, season, style, concentration, lasting_hours, projection, base_price, compare_at_price, stock, cover_image_url, has_sizes, sizes, has_colors, colors, is_flash_deal, is_best_seller, is_featured, is_active, rating_avg, review_count, created_at';

const PRODUCT_DETAIL_COLS =
  'id, title, slug, sku, short_tagline, inspired_by, description, category_id, subcategory_id, subcategory_path, product_type, gender, scent_family, season, style, concentration, lasting_hours, projection, top_notes, heart_notes, base_notes, ingredients_usage, base_price, compare_at_price, stock, cover_image_url, gallery_urls, video_url, has_sizes, sizes, has_colors, colors, tags, is_flash_deal, is_best_seller, is_featured, is_active, rating_avg, review_count, created_at, updated_at';

const CATEGORY_COLS =
  'id, name, slug, parent_id, level, image_url, description, show_in_top_categories, sort_order, is_active, created_at';

const SETTINGS_COLS =
  'id, store_name, tagline, helpline_phone, whatsapp_number, official_email, store_address, store_hours, google_maps_url, ntn_number, trademark_label, announcement_messages, base_shipping_fee, free_shipping_threshold, delivery_policy, return_policy, cod_enabled, jazzcash_title, jazzcash_number, easypaisa_title, easypaisa_number, bank_name, bank_account_title, bank_iban, facebook_url, instagram_url, tiktok_url, welcome_offer_enabled, welcome_offer_percent, welcome_offer_code, logo_url';

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  store_name: 'Amz Fragrance',
  tagline: 'Scent beyond Time',
  helpline_phone: '03264644827',
  whatsapp_number: '03264644827',
  official_email: 'amzfragrance24hours@gmail.com',
  store_address: '30F1 Punjab Cooperative Housing Society, Ghazi Road, Lahore',
  store_hours: 'Open Daily: 8:00 AM – 12:00 AM',
  google_maps_url: 'https://share.google/W9MlzF98mT5ETDUXb',
  ntn_number: 'TR-AMZ-PK-01',
  trademark_label: 'Trademark Registered ®',
  announcement_messages: [
    'Free Delivery on orders over Rs. 3,000',
    'Trademark Registered ® — 100% Original Extracts',
    '15 Days Hassle-Free Exchange & Returns',
  ],
  base_shipping_fee: 250,
  free_shipping_threshold: 3000,
  delivery_policy:
    'Same-day & next-day dispatch in Lahore. Nationwide delivery across Karachi, Islamabad, Rawalpindi, Faisalabad, Multan & all cities within 2–4 working days.',
  return_policy:
    '15 Days easy exchange or return on unopened and sealed bottles. Damaged transit parcels replaced free of charge.',
  cod_enabled: true,
  jazzcash_title: 'Amz Fragrance Official',
  jazzcash_number: '03264644827',
  easypaisa_title: 'Amz Fragrance Official',
  easypaisa_number: '03264644827',
  bank_name: 'Meezan Bank',
  bank_account_title: 'Amz Fragrance',
  bank_iban: 'PK00MEZN0000000000000000',
  facebook_url: 'https://www.facebook.com/amzfragrance.official',
  instagram_url: 'https://www.instagram.com/amzfragrance.offical',
  tiktok_url: 'https://www.tiktok.com/@amz.fragrance.official',
  welcome_offer_enabled: true,
  welcome_offer_percent: 7,
  welcome_offer_code: 'AMZWELCOME7',
  logo_url: '/images/amz-logo-darkbg.webp',
};

export function slugifyTitle(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

export function formatPKR(amount: number): string {
  const num = Math.round(Number(amount) || 0);
  return `Rs. ${num.toLocaleString('en-PK')}`;
}

export function formatWhatsAppLink(phone: string, text?: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  const pkPhone = digits.startsWith('0') ? `92${digits.slice(1)}` : digits.startsWith('92') ? digits : `92${digits}`;
  return `https://wa.me/${pkPhone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

// Hinglish / Pakistani Fragrance Search Synonym Map
const HINGLISH_SYNONYMS: Record<string, string[]> = {
  mardana: ['men', 'woody', 'noir', 'ghazi'],
  mard: ['men', 'noir'],
  larka: ['men', 'fresh'],
  ladies: ['women', 'floral', 'secret', 'rose'],
  aurat: ['women', 'floral', 'secret'],
  larki: ['women', 'secret', 'mist'],
  khushboo: ['perfume', 'attar', 'scent', 'extrait'],
  khushbu: ['perfume', 'attar', 'scent'],
  itar: ['attar', 'oud', 'oil'],
  ittar: ['attar', 'oud', 'oil'],
  attar: ['attar', 'oud', 'roll-on'],
  oudh: ['oud', 'agarwood', 'arabic'],
  shadi: ['shaadi', 'wedding', 'bridal', 'gift'],
  shaadi: ['shaadi', 'wedding', 'bridal', 'gift'],
  dulhan: ['bridal', 'secret', 'gift'],
  nikah: ['wedding', 'gift', 'couple'],
  sasta: ['under 2000', 'tester', 'mist', 'tint'],
  kam: ['under 2000', 'tester'],
  garmi: ['summer', 'citrus', 'fresh', 'breeze', 'ghazi'],
  sardi: ['winter', 'oud', 'amber', 'saffron', 'noir'],
  dost: ['gift', 'tester'],
  mehndi: ['bridal', 'floral', 'gift'],
  jummah: ['attar', 'oud', 'arabic'],
  makeup: ['cosmetic', 'tint', 'mist'],
  lipstick: ['tint', 'cosmetic'],
  lotion: ['mist', 'cosmetic'],
  sample: ['tester', 'discovery'],
};

export function expandHinglishTokens(query: string): string[] {
  const rawTokens = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const expanded = new Set<string>(rawTokens);
  for (const t of rawTokens) {
    if (HINGLISH_SYNONYMS[t]) {
      for (const syn of HINGLISH_SYNONYMS[t]) {
        expanded.add(syn);
      }
    }
  }
  return Array.from(expanded);
}

export function normalizeVariations(raw: unknown): VariationOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      name: String((item as VariationOption)?.name ?? '').trim(),
      price: Math.max(0, Number((item as VariationOption)?.price) || 0),
    }))
    .filter((item) => item.name.length > 0);
}

export function buildCategoryTree(flat: Category[]): CategoryNode[] {
  const map = new Map<string, CategoryNode>();
  flat.forEach((c) => map.set(c.id, { ...c, children: [] }));
  const roots: CategoryNode[] = [];
  flat.forEach((c) => {
    const node = map.get(c.id)!;
    if (c.parent_id && map.has(c.parent_id)) {
      map.get(c.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  const sortRecursive = (nodes: CategoryNode[]) => {
    nodes.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
    nodes.forEach((n) => sortRecursive(n.children));
  };
  sortRecursive(roots);
  return roots;
}

export function collectSubtreeIds(flat: Category[], rootId: string): string[] {
  const ids = [rootId];
  const queue = [rootId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const c of flat) {
      if (c.parent_id === current && !ids.includes(c.id)) {
        ids.push(c.id);
        queue.push(c.id);
      }
    }
  }
  return ids;
}

// ---------- READS ----------

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const db = getDbClient();
  const { data, error } = await db.from('site_settings').select(SETTINGS_COLS).eq('id', 1).maybeSingle();
  if (error || !data) return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...data,
    announcement_messages: Array.isArray(data.announcement_messages)
      ? data.announcement_messages
      : DEFAULT_SETTINGS.announcement_messages,
  };
}

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  const db = getDbClient();
  let query = db.from('categories').select(CATEGORY_COLS).order('sort_order', { ascending: true }).order('name');
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []) as Category[];
}

export async function fetchBanners(includeInactive = false): Promise<Banner[]> {
  const db = getDbClient();
  let query = db
    .from('banners')
    .select('id, title, image_url, sort_order, is_active, created_at')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []) as Banner[];
}

export async function fetchBrandLogos(includeInactive = false): Promise<BrandLogo[]> {
  const db = getDbClient();
  let query = db
    .from('brand_logos')
    .select('id, name, subtitle, image_url, sort_order, is_active')
    .order('sort_order', { ascending: true });
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []) as BrandLogo[];
}

export async function fetchHomeFlashProducts(limit = 4): Promise<Product[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('products')
    .select(PRODUCT_CARD_COLS)
    .eq('is_active', true)
    .eq('is_flash_deal', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data || []).map((p) => ({
    ...p,
    sizes: normalizeVariations(p.sizes),
    colors: normalizeVariations(p.colors),
  })) as Product[];
}

export async function fetchHomeLatestProducts(limit = 8): Promise<Product[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('products')
    .select(PRODUCT_CARD_COLS)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data || []).map((p) => ({
    ...p,
    sizes: normalizeVariations(p.sizes),
    colors: normalizeVariations(p.colors),
  })) as Product[];
}

export interface ProductQueryParams {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  subcategorySlug?: string;
  gender?: string;
  scentFamily?: string;
  season?: string;
  style?: string;
  projection?: string;
  maxPrice?: number;
  onlyFlash?: boolean;
  onlyBestSeller?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'best_selling' | 'az';
  searchQuery?: string;
  allCategories?: Category[];
}

export async function fetchProductsPage(params: ProductQueryParams): Promise<{
  items: Product[];
  totalCount: number;
  totalPages: number;
  page: number;
}> {
  const db = getDbClient();
  const pageSize = params.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, params.page ?? 1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = db.from('products').select(PRODUCT_CARD_COLS, { count: 'exact' }).eq('is_active', true);

  const cats = params.allCategories;
  if (params.subcategorySlug && cats) {
    const sub = cats.find((c) => c.slug === params.subcategorySlug);
    if (sub) {
      const subIds = collectSubtreeIds(cats, sub.id);
      query = query.or(
        `subcategory_id.in.(${subIds.join(',')}),category_id.in.(${subIds.join(',')}),subcategory_path.cs.{${sub.id}}`
      );
    }
  } else if (params.categorySlug && params.categorySlug !== 'all' && cats) {
    const cat = cats.find((c) => c.slug === params.categorySlug);
    if (cat) {
      const treeIds = collectSubtreeIds(cats, cat.id);
      query = query.or(`category_id.in.(${treeIds.join(',')}),subcategory_id.in.(${treeIds.join(',')})`);
    }
  }

  if (params.gender && params.gender !== 'All') {
    query = query.eq('gender', params.gender);
  }
  if (params.scentFamily && params.scentFamily !== 'All') {
    query = query.ilike('scent_family', `%${params.scentFamily}%`);
  }
  if (params.season && params.season !== 'All') {
    query = query.ilike('season', `%${params.season}%`);
  }
  if (params.style && params.style !== 'All') {
    query = query.ilike('style', `%${params.style}%`);
  }
  if (params.projection && params.projection !== 'All') {
    query = query.eq('projection', params.projection);
  }
  if (params.maxPrice && params.maxPrice > 0) {
    query = query.lte('base_price', params.maxPrice);
  }
  if (params.onlyFlash) {
    query = query.eq('is_flash_deal', true);
  }
  if (params.onlyBestSeller) {
    query = query.eq('is_best_seller', true);
  }
  if (params.searchQuery && params.searchQuery.trim().length > 0) {
    const tokens = expandHinglishTokens(params.searchQuery).slice(0, 6);
    const orClauses = tokens
      .map(
        (t) =>
          `title.ilike.%${t}%,short_tagline.ilike.%${t}%,scent_family.ilike.%${t}%,gender.ilike.%${t}%,product_type.ilike.%${t}%`
      )
      .join(',');
    if (orClauses) {
      query = query.or(orClauses);
    }
  }

  switch (params.sort) {
    case 'price_asc':
      query = query.order('base_price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('base_price', { ascending: false });
      break;
    case 'best_selling':
      query = query.order('review_count', { ascending: false }).order('created_at', { ascending: false });
      break;
    case 'az':
      query = query.order('title', { ascending: true });
      break;
    case 'newest':
    default:
      query = query.order('created_at', { ascending: false });
      break;
  }

  const { data, count, error } = await query.range(from, to);
  if (error) throw new Error(error.message);

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const items = (data || []).map((p) => ({
    ...p,
    sizes: normalizeVariations(p.sizes),
    colors: normalizeVariations(p.colors),
  })) as Product[];

  return { items, totalCount, totalPages, page };
}

export async function instantSearchProducts(queryText: string, limit = 6): Promise<Product[]> {
  const cleaned = queryText.trim();
  if (cleaned.length < 2) return [];
  const db = getDbClient();
  const tokens = expandHinglishTokens(cleaned).slice(0, 5);
  const orFilter = tokens
    .map(
      (t) =>
        `title.ilike.%${t}%,short_tagline.ilike.%${t}%,scent_family.ilike.%${t}%,product_type.ilike.%${t}%,gender.ilike.%${t}%`
    )
    .join(',');

  const { data, error } = await db
    .from('products')
    .select(
      'id, title, slug, short_tagline, base_price, compare_at_price, cover_image_url, product_type, gender, created_at'
    )
    .eq('is_active', true)
    .or(orFilter)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data || []) as Product[];
}

export async function fetchProductBySlugOrId(slugOrId: string): Promise<Product | null> {
  const db = getDbClient();
  const clean = slugOrId.trim();
  if (!clean) return null;

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);
  const { data, error } = await db
    .from('products')
    .select(PRODUCT_DETAIL_COLS)
    .eq(isUuid ? 'id' : 'slug', clean)
    .maybeSingle();

  if (error || !data) return null;
  return {
    ...data,
    sizes: normalizeVariations(data.sizes),
    colors: normalizeVariations(data.colors),
    gallery_urls: Array.isArray(data.gallery_urls) ? data.gallery_urls : [],
    tags: Array.isArray(data.tags) ? data.tags : [],
    subcategory_path: Array.isArray(data.subcategory_path) ? data.subcategory_path : [],
  } as Product;
}

export async function fetchProductReviews(productId: string): Promise<ProductReview[]> {
  const db = getDbClient();
  const { data } = await db
    .from('product_reviews')
    .select('id, product_id, author_name, city, rating, title, comment, is_verified_google, is_approved, created_at')
    .eq('product_id', productId)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(20);
  return (data || []) as ProductReview[];
}

export async function fetchAllPublicReviews(limit = 6): Promise<ProductReview[]> {
  const db = getDbClient();
  const { data } = await db
    .from('product_reviews')
    .select('id, product_id, author_name, city, rating, title, comment, is_verified_google, is_approved, created_at')
    .eq('is_approved', true)
    .order('is_verified_google', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  return (data || []) as ProductReview[];
}

export async function fetchProductQuestions(productId: string): Promise<ProductQuestion[]> {
  const db = getDbClient();
  const { data } = await db
    .from('product_questions')
    .select('id, product_id, asker_name, question, answer, is_answered, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .limit(20);
  return (data || []) as ProductQuestion[];
}

// ---------- CART & WISHLIST (100% Cloud DB, Zero localStorage) ----------

export async function fetchCartItems(userId?: string | null): Promise<CartItem[]> {
  const db = getDbClient();
  const sid = getCartSessionId();
  let query = db
    .from('cart_items')
    .select(
      'id, product_id, selected_size, selected_color, size_extra, color_extra, quantity, gift_wrap, gift_card_occasion, gift_note, engraving_text, product:products(id, title, slug, base_price, cover_image_url, stock)'
    )
    .order('created_at', { ascending: true });

  if (userId && sid) {
    query = query.or(`user_id.eq.${userId},session_id.eq.${sid}`);
  } else if (userId) {
    query = query.eq('user_id', userId);
  } else if (sid) {
    query = query.eq('session_id', sid);
  } else {
    return [];
  }

  const { data, error } = await query;
  if (error) return [];
  return (data || []).map((row: Record<string, unknown>) => ({
    ...row,
    product: Array.isArray(row.product) ? row.product[0] : row.product,
  })) as CartItem[];
}

export async function addCartItem(
  payload: Omit<CartItem, 'id' | 'product'>,
  userId?: string | null
): Promise<void> {
  const db = getDbClient();
  const sid = getCartSessionId();

  // Check if matching product + variant already in cart
  let checkQ = db
    .from('cart_items')
    .select('id, quantity')
    .eq('product_id', payload.product_id)
    .eq('selected_size', payload.selected_size)
    .eq('selected_color', payload.selected_color)
    .eq('gift_wrap', payload.gift_wrap)
    .eq('engraving_text', payload.engraving_text);

  if (userId) checkQ = checkQ.eq('user_id', userId);
  else checkQ = checkQ.eq('session_id', sid);

  const { data: existing } = await checkQ.maybeSingle();
  if (existing) {
    const { error } = await db
      .from('cart_items')
      .update({ quantity: existing.quantity + payload.quantity })
      .eq('id', existing.id);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await db.from('cart_items').insert({
    user_id: userId || null,
    session_id: userId ? '' : sid,
    product_id: payload.product_id,
    selected_size: payload.selected_size,
    selected_color: payload.selected_color,
    size_extra: payload.size_extra,
    color_extra: payload.color_extra,
    quantity: payload.quantity,
    gift_wrap: payload.gift_wrap,
    gift_card_occasion: payload.gift_card_occasion,
    gift_note: payload.gift_note,
    engraving_text: payload.engraving_text,
  });
  if (error) throw new Error(error.message);
}

export async function updateCartQuantity(itemId: string, quantity: number): Promise<void> {
  const db = getDbClient();
  if (quantity <= 0) {
    await db.from('cart_items').delete().eq('id', itemId);
    return;
  }
  await db.from('cart_items').update({ quantity }).eq('id', itemId);
}

export async function removeCartItem(itemId: string): Promise<void> {
  const db = getDbClient();
  await db.from('cart_items').delete().eq('id', itemId);
}

export async function fetchWishlistIds(userId?: string | null): Promise<string[]> {
  const db = getDbClient();
  const sid = getCartSessionId();
  let query = db.from('wishlists').select('product_id');
  if (userId) query = query.eq('user_id', userId);
  else if (sid) query = query.eq('session_id', sid);
  else return [];
  const { data } = await query;
  return (data || []).map((r) => r.product_id);
}

export async function toggleWishlistItem(productId: string, userId?: string | null): Promise<boolean> {
  const db = getDbClient();
  const sid = getCartSessionId();
  let q = db.from('wishlists').select('id').eq('product_id', productId);
  if (userId) q = q.eq('user_id', userId);
  else q = q.eq('session_id', sid);

  const { data: existing } = await q.maybeSingle();
  if (existing) {
    await db.from('wishlists').delete().eq('id', existing.id);
    return false;
  }
  await db.from('wishlists').insert({
    user_id: userId || null,
    session_id: userId ? '' : sid,
    product_id: productId,
  });
  return true;
}

// ---------- COUPONS & ORDERS ----------

export async function validateCoupon(code: string, subtotal: number): Promise<Coupon | null> {
  const clean = code.trim().toUpperCase();
  if (!clean) return null;
  const db = getDbClient();
  const { data, error } = await db.rpc('validate_coupon_code', {
    p_code: clean,
    p_subtotal: Math.round(subtotal),
  });
  if (error) {
    if (error.message.includes('Minimum order')) {
      throw new Error(error.message);
    }
    return null;
  }
  if (!data) return null;
  return data as Coupon;
}

export async function placeOrder(input: {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address_type: string;
  delivery_address: string;
  city: string;
  province: string;
  payment_method: string;
  payment_proof_url: string;
  coupon_code: string;
  discount_amount: number;
  shipping_fee: number;
  subtotal: number;
  total_amount: number;
  gift_details: Record<string, unknown>;
  customer_notes: string;
  items: OrderItem[];
}): Promise<{ id: string; order_number: string; total_amount: number; payment_method: string }> {
  const db = getDbClient();
  const sid = getCartSessionId();
  const { data, error } = await db.rpc('place_customer_order', {
    p_session_id: sid,
    p_customer_name: input.customer_name,
    p_customer_phone: input.customer_phone,
    p_customer_email: input.customer_email,
    p_address_type: input.address_type,
    p_delivery_address: input.delivery_address,
    p_city: input.city,
    p_province: input.province,
    p_payment_method: input.payment_method,
    p_payment_proof_url: input.payment_proof_url,
    p_coupon_code: input.coupon_code,
    p_discount_amount: Math.round(input.discount_amount),
    p_shipping_fee: Math.round(input.shipping_fee),
    p_subtotal: Math.round(input.subtotal),
    p_total_amount: Math.round(input.total_amount),
    p_gift_details: input.gift_details,
    p_customer_notes: input.customer_notes,
    p_items: input.items,
  });

  if (error) throw new Error(error.message);
  return data as { id: string; order_number: string; total_amount: number; payment_method: string };
}

export async function trackOrder(orderNumber: string, contact: string) {
  const db = getDbClient();
  const { data, error } = await db.rpc('track_customer_order', {
    p_order_number: orderNumber.trim(),
    p_contact: contact.trim(),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('orders')
    .select(
      'id, order_number, user_id, customer_name, customer_phone, customer_email, address_type, delivery_address, city, province, payment_method, payment_status, payment_proof_url, order_status, tracking_number, courier_name, coupon_code, discount_amount, shipping_fee, subtotal, total_amount, gift_details, customer_notes, admin_notes, created_at, order_items(id, product_id, product_title, product_slug, product_image, selected_size, selected_color, unit_price, quantity, line_total)'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) throw new Error(error.message);
  return (data || []) as Order[];
}

export async function submitProductReview(payload: {
  product_id: string;
  author_name: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
}): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('product_reviews').insert({
    ...payload,
    is_verified_google: false,
    is_approved: true,
  });
  if (error) throw new Error(error.message);
}

export async function submitProductQuestion(payload: {
  product_id: string;
  asker_name: string;
  question: string;
}): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('product_questions').insert(payload);
  if (error) throw new Error(error.message);
}

export async function submitCustomerInquiry(payload: {
  inquiry_type: string;
  name: string;
  phone: string;
  email: string;
  order_number?: string;
  subject?: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('customer_inquiries').insert({
    inquiry_type: payload.inquiry_type,
    name: payload.name,
    phone: payload.phone,
    email: payload.email,
    order_number: payload.order_number || '',
    subject: payload.subject || '',
    details: payload.details || {},
  });
  if (error) throw new Error(error.message);
}

// ---------- ADMIN CRUD (STRICTLY AUTHENTICATED ADMIN JWT) ----------

export async function adminFetchProducts(): Promise<Product[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('products')
    .select(PRODUCT_DETAIL_COLS)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data || []).map((p) => ({
    ...p,
    sizes: normalizeVariations(p.sizes),
    colors: normalizeVariations(p.colors),
  })) as Product[];
}

export async function adminSaveProduct(
  product: Partial<Product> & { title: string },
  editingId?: string
): Promise<Product> {
  const db = getDbClient();
  const baseSlug = slugifyTitle(product.title);

  const payload = {
    title: product.title.trim(),
    slug: editingId && product.slug ? product.slug : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`,
    sku: (product.sku || '').trim(),
    short_tagline: (product.short_tagline || '').trim(),
    inspired_by: (product.inspired_by || '').trim(),
    description: product.description ?? '',
    category_id: product.category_id || null,
    subcategory_id: product.subcategory_id || null,
    subcategory_path: Array.isArray(product.subcategory_path) ? product.subcategory_path : [],
    product_type: product.product_type || 'perfume',
    gender: product.gender || 'Unisex',
    scent_family: (product.scent_family || '').trim(),
    season: (product.season || 'All Season').trim(),
    style: (product.style || 'Eastern & Western').trim(),
    concentration: (product.concentration || '').trim(),
    lasting_hours: (product.lasting_hours || '').trim(),
    projection: (product.projection || 'Strong').trim(),
    top_notes: (product.top_notes || '').trim(),
    heart_notes: (product.heart_notes || '').trim(),
    base_notes: (product.base_notes || '').trim(),
    ingredients_usage: product.ingredients_usage ?? '',
    base_price: Math.max(0, Math.round(Number(product.base_price) || 0)),
    compare_at_price:
      product.compare_at_price && Number(product.compare_at_price) > 0
        ? Math.round(Number(product.compare_at_price))
        : null,
    stock: Math.max(0, Math.round(Number(product.stock) || 0)),
    cover_image_url: product.cover_image_url || '',
    gallery_urls: Array.isArray(product.gallery_urls) ? product.gallery_urls : [],
    video_url: (product.video_url || '').trim(),
    has_sizes: product.has_sizes ?? false,
    sizes: product.has_sizes ? normalizeVariations(product.sizes) : [],
    has_colors: product.has_colors ?? false,
    colors: product.has_colors ? normalizeVariations(product.colors) : [],
    tags: Array.isArray(product.tags) ? product.tags : [],
    is_flash_deal: Boolean(product.is_flash_deal),
    is_best_seller: Boolean(product.is_best_seller),
    is_featured: Boolean(product.is_featured ?? true),
    is_active: Boolean(product.is_active ?? true),
    updated_at: new Date().toISOString(),
  };

  if (editingId) {
    // Keep clean title-driven slug when title changes unless identical
    const updatePayload = { ...payload, slug: slugifyTitle(product.title) };
    let { data, error } = await db
      .from('products')
      .update(updatePayload)
      .eq('id', editingId)
      .select(PRODUCT_DETAIL_COLS)
      .single();
    if (error && error.message.includes('duplicate')) {
      ({ data, error } = await db
        .from('products')
        .update({ ...updatePayload, slug: `${baseSlug}-${editingId.slice(0, 4)}` })
        .eq('id', editingId)
        .select(PRODUCT_DETAIL_COLS)
        .single());
    }
    if (error) throw new Error(error.message);
    return data as Product;
  }

  // Insert: pre-check slug uniqueness cleanly so zero 409 conflict occurs in browser console
  const { data: existingSlug } = await db
    .from('products')
    .select('id')
    .eq('slug', baseSlug)
    .maybeSingle();

  const finalSlug = existingSlug ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}` : baseSlug;
  const { data, error } = await db
    .from('products')
    .insert({ ...payload, slug: finalSlug })
    .select(PRODUCT_DETAIL_COLS)
    .single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function adminDeleteProduct(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminSaveCategory(
  cat: Partial<Category> & { name: string },
  editingId?: string
): Promise<Category> {
  const db = getDbClient();
  const baseSlug = slugifyTitle(cat.name);
  const payload = {
    name: cat.name.trim(),
    slug: editingId ? baseSlug : `${baseSlug}`,
    parent_id: cat.parent_id || null,
    level: Number(cat.level ?? 0),
    image_url: cat.parent_id ? '' : (cat.image_url || ''),
    description: (cat.description || '').trim(),
    show_in_top_categories: cat.parent_id ? false : Boolean(cat.show_in_top_categories ?? true),
    sort_order: Number(cat.sort_order ?? 0),
    is_active: Boolean(cat.is_active ?? true),
  };

  if (editingId) {
    let { data, error } = await db.from('categories').update(payload).eq('id', editingId).select(CATEGORY_COLS).single();
    if (error && error.message.includes('duplicate')) {
      ({ data, error } = await db
        .from('categories')
        .update({ ...payload, slug: `${baseSlug}-${editingId.slice(0, 4)}` })
        .eq('id', editingId)
        .select(CATEGORY_COLS)
        .single());
    }
    if (error) throw new Error(error.message);
    return data as Category;
  }

  let { data, error } = await db.from('categories').insert(payload).select(CATEGORY_COLS).single();
  if (error && error.message.includes('duplicate')) {
    ({ data, error } = await db
      .from('categories')
      .insert({ ...payload, slug: `${baseSlug}-${Math.random().toString(36).slice(2, 5)}` })
      .select(CATEGORY_COLS)
      .single());
  }
  if (error) throw new Error(error.message);
  return data as Category;
}

export async function adminDeleteCategory(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminSaveBanner(banner: { title: string; image_url: string; sort_order: number; is_active: boolean }) {
  const db = getDbClient();
  const { data, error } = await db
    .from('banners')
    .insert(banner)
    .select('id, title, image_url, sort_order, is_active, created_at')
    .single();
  if (error) throw new Error(error.message);
  return data as Banner;
}

export async function adminDeleteBanner(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('banners').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminSaveBrandLogo(item: Partial<BrandLogo> & { name: string }, editingId?: string) {
  const db = getDbClient();
  const payload = {
    name: item.name.trim(),
    subtitle: (item.subtitle || '').trim(),
    image_url: item.image_url || '',
    sort_order: Number(item.sort_order ?? 0),
    is_active: Boolean(item.is_active ?? true),
  };
  if (editingId) {
    const { data, error } = await db
      .from('brand_logos')
      .update(payload)
      .eq('id', editingId)
      .select('id, name, subtitle, image_url, sort_order, is_active')
      .single();
    if (error) throw new Error(error.message);
    return data as BrandLogo;
  }
  const { data, error } = await db
    .from('brand_logos')
    .insert(payload)
    .select('id, name, subtitle, image_url, sort_order, is_active')
    .single();
  if (error) throw new Error(error.message);
  return data as BrandLogo;
}

export async function adminDeleteBrandLogo(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('brand_logos').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminFetchOrders(): Promise<Order[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('orders')
    .select(
      'id, order_number, user_id, customer_name, customer_phone, customer_email, address_type, delivery_address, city, province, payment_method, payment_status, payment_proof_url, order_status, tracking_number, courier_name, coupon_code, discount_amount, shipping_fee, subtotal, total_amount, gift_details, customer_notes, admin_notes, created_at, order_items(id, product_id, product_title, product_slug, product_image, selected_size, selected_color, unit_price, quantity, line_total)'
    )
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return (data || []) as Order[];
}

export async function adminUpdateOrder(id: string, patch: Partial<Order>): Promise<void> {
  const db = getDbClient();
  const { error } = await db
    .from('orders')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminDeleteOrder(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('orders').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminFetchCoupons(): Promise<Coupon[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('coupons')
    .select('id, code, discount_type, discount_value, min_order_amount, free_shipping, is_active, created_at')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as Coupon[];
}

export async function adminSaveCoupon(coupon: Partial<Coupon> & { code: string }, editingId?: string) {
  const db = getDbClient();
  const payload = {
    code: coupon.code.trim().toUpperCase(),
    discount_type: coupon.discount_type || 'fixed',
    discount_value: Math.max(0, Number(coupon.discount_value) || 0),
    min_order_amount: Math.max(0, Number(coupon.min_order_amount) || 0),
    free_shipping: Boolean(coupon.free_shipping),
    is_active: Boolean(coupon.is_active ?? true),
  };
  if (editingId) {
    const { error } = await db.from('coupons').update(payload).eq('id', editingId);
    if (error) throw new Error(error.message);
    return;
  }
  const { error } = await db.from('coupons').insert(payload);
  if (error) throw new Error(error.message);
}

export async function adminDeleteCoupon(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('coupons').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminSaveSiteSettings(settings: Partial<SiteSettings>): Promise<void> {
  const db = getDbClient();
  const { error } = await db
    .from('site_settings')
    .update({ ...settings, updated_at: new Date().toISOString() })
    .eq('id', 1);
  if (error) throw new Error(error.message);
}

export async function adminFetchInquiries(): Promise<CustomerInquiry[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('customer_inquiries')
    .select('id, inquiry_type, name, phone, email, order_number, subject, details, status, created_at')
    .order('created_at', { ascending: false })
    .limit(150);
  if (error) throw new Error(error.message);
  return (data || []) as CustomerInquiry[];
}

export async function adminUpdateInquiryStatus(id: string, status: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('customer_inquiries').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminDeleteInquiry(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('customer_inquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminFetchReviews(): Promise<ProductReview[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('product_reviews')
    .select('id, product_id, author_name, city, rating, title, comment, is_verified_google, is_approved, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data || []) as ProductReview[];
}

export async function adminUpdateReview(id: string, is_approved: boolean): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('product_reviews').update({ is_approved }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminDeleteReview(id: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db.from('product_reviews').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function adminFetchQuestions(): Promise<ProductQuestion[]> {
  const db = getDbClient();
  const { data, error } = await db
    .from('product_questions')
    .select('id, product_id, asker_name, question, answer, is_answered, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data || []) as ProductQuestion[];
}

export async function adminAnswerQuestion(id: string, answer: string): Promise<void> {
  const db = getDbClient();
  const { error } = await db
    .from('product_questions')
    .update({ answer: answer.trim(), is_answered: answer.trim().length > 0 })
    .eq('id', id);
  if (error) throw new Error(error.message);
}
