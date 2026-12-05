export interface VariationOption {
  name: string;
  price: number;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  sku: string;
  short_tagline: string;
  inspired_by: string;
  description: string;
  category_id: string | null;
  subcategory_id: string | null;
  subcategory_path: string[];
  product_type: 'perfume' | 'cosmetic' | 'attar' | 'gift_set' | 'tester' | string;
  gender: 'Men' | 'Women' | 'Unisex' | string;
  scent_family: string;
  season: string;
  style: string;
  concentration: string;
  lasting_hours: string;
  projection: string;
  top_notes: string;
  heart_notes: string;
  base_notes: string;
  ingredients_usage: string;
  base_price: number;
  compare_at_price: number | null;
  stock: number;
  cover_image_url: string;
  gallery_urls: string[];
  video_url: string;
  has_sizes: boolean;
  sizes: VariationOption[];
  has_colors: boolean;
  colors: VariationOption[];
  tags: string[];
  is_flash_deal: boolean;
  is_best_seller: boolean;
  is_featured: boolean;
  is_active: boolean;
  rating_avg: number;
  review_count: number;
  created_at: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  level: number;
  image_url: string;
  description: string;
  show_in_top_categories: boolean;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface CategoryNode extends Category {
  children: CategoryNode[];
}

export interface Banner {
  id: string;
  title: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface BrandLogo {
  id: string;
  name: string;
  subtitle: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'fixed' | 'percentage';
  discount_value: number;
  min_order_amount: number;
  free_shipping: boolean;
  is_active: boolean;
  created_at?: string;
}

export interface SiteSettings {
  id: number;
  store_name: string;
  tagline: string;
  helpline_phone: string;
  whatsapp_number: string;
  official_email: string;
  store_address: string;
  store_hours: string;
  google_maps_url: string;
  ntn_number: string;
  trademark_label: string;
  announcement_messages: string[];
  base_shipping_fee: number;
  free_shipping_threshold: number;
  delivery_policy: string;
  return_policy: string;
  cod_enabled: boolean;
  jazzcash_title: string;
  jazzcash_number: string;
  easypaisa_title: string;
  easypaisa_number: string;
  bank_name: string;
  bank_account_title: string;
  bank_iban: string;
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
  welcome_offer_enabled: boolean;
  welcome_offer_percent: number;
  welcome_offer_code: string;
  logo_url: string;
}

export interface CartItem {
  id: string;
  product_id: string;
  selected_size: string;
  selected_color: string;
  size_extra: number;
  color_extra: number;
  quantity: number;
  gift_wrap: boolean;
  gift_card_occasion: string;
  gift_note: string;
  engraving_text: string;
  product?: {
    id: string;
    title: string;
    slug: string;
    base_price: number;
    cover_image_url: string;
    stock: number;
  };
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string | null;
  product_title: string;
  product_slug: string;
  product_image: string;
  selected_size: string;
  selected_color: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address_type: string;
  delivery_address: string;
  city: string;
  province: string;
  payment_method: string;
  payment_status: string;
  payment_proof_url: string;
  order_status: string;
  tracking_number: string;
  courier_name: string;
  coupon_code: string;
  discount_amount: number;
  shipping_fee: number;
  subtotal: number;
  total_amount: number;
  gift_details: Record<string, unknown>;
  customer_notes: string;
  admin_notes: string;
  created_at: string;
  order_items?: OrderItem[];
}

export interface ProductReview {
  id: string;
  product_id: string;
  author_name: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  is_verified_google: boolean;
  is_approved: boolean;
  created_at: string;
}

export interface ProductQuestion {
  id: string;
  product_id: string;
  asker_name: string;
  question: string;
  answer: string;
  is_answered: boolean;
  created_at: string;
}

export interface CustomerInquiry {
  id: string;
  inquiry_type: string;
  name: string;
  phone: string;
  email: string;
  order_number: string;
  subject: string;
  details: Record<string, unknown>;
  status: string;
  created_at: string;
}
