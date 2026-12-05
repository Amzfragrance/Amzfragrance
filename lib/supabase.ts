import { createClient, SupabaseClient } from '@supabase/supabase-js';

const FALLBACK_URL = 'https://nknojxkzhafhrkhypqkh.supabase.co';
const FALLBACK_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rbm9qeGt6aGFmaHJraHlwcWtoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NjUyOTgsImV4cCI6MjExMjA0MTI5OH0.96s08u4xMMibdygMLo0tBCbda2qRfCc1ox9anC9rI8s';

const isValidHttpUrl = (url?: string): boolean => {
  if (!url) return false;
  const cleaned = url.trim().replace(/^["']|["']$/g, '');
  return cleaned.startsWith('http://') || cleaned.startsWith('https://');
};

const getValidUrl = (envUrl?: string): string => {
  if (isValidHttpUrl(envUrl)) {
    return envUrl!.trim().replace(/^["']|["']$/g, '');
  }
  return FALLBACK_URL;
};

const getValidKey = (envKey?: string): string => {
  const cleaned = (envKey || '').trim().replace(/^["']|["']$/g, '');
  if (cleaned && cleaned !== 'undefined' && cleaned.length > 20) {
    return cleaned;
  }
  return FALLBACK_ANON_KEY;
};

// Lightweight cookie storage adapter (zero localStorage usage anywhere in app)
const cookieAuthStorage = {
  getItem(key: string): string | null {
    if (typeof document === 'undefined') return null;
    const prefix = `${encodeURIComponent(key)}=`;
    const parts = document.cookie ? document.cookie.split('; ') : [];
    const chunkCountEntry = parts.find((p) => p.startsWith(`${encodeURIComponent(key + '__chunks')}=`));
    if (chunkCountEntry) {
      const count = parseInt(chunkCountEntry.split('=')[1] || '0', 10);
      let joined = '';
      for (let i = 0; i < count; i++) {
        const cPrefix = `${encodeURIComponent(`${key}__${i}`)}=`;
        const hit = parts.find((p) => p.startsWith(cPrefix));
        if (!hit) return null;
        joined += decodeURIComponent(hit.slice(cPrefix.length));
      }
      return joined;
    }
    const found = parts.find((p) => p.startsWith(prefix));
    return found ? decodeURIComponent(found.slice(prefix.length)) : null;
  },
  setItem(key: string, value: string): void {
    if (typeof document === 'undefined') return;
    this.removeItem(key);
    const maxChunk = 3000;
    const secureFlag = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
    if (value.length <= maxChunk) {
      document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; path=/; max-age=604800; SameSite=Lax${secureFlag}`;
      return;
    }
    const chunks = Math.ceil(value.length / maxChunk);
    document.cookie = `${encodeURIComponent(key + '__chunks')}=${chunks}; path=/; max-age=604800; SameSite=Lax${secureFlag}`;
    for (let i = 0; i < chunks; i++) {
      const slice = value.slice(i * maxChunk, (i + 1) * maxChunk);
      document.cookie = `${encodeURIComponent(`${key}__${i}`)}=${encodeURIComponent(slice)}; path=/; max-age=604800; SameSite=Lax${secureFlag}`;
    }
  },
  removeItem(key: string): void {
    if (typeof document === 'undefined') return;
    document.cookie = `${encodeURIComponent(key)}=; path=/; max-age=0; SameSite=Lax`;
    document.cookie = `${encodeURIComponent(key + '__chunks')}=; path=/; max-age=0; SameSite=Lax`;
    for (let i = 0; i < 6; i++) {
      document.cookie = `${encodeURIComponent(`${key}__${i}`)}=; path=/; max-age=0; SameSite=Lax`;
    }
  },
};

export function getCartSessionId(): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(/(?:^|;\s*)amz_sid=([^;]+)/);
  if (match && match[1]) return decodeURIComponent(match[1]);
  const newId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `amz-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  document.cookie = `amz_sid=${encodeURIComponent(newId)}; path=/; max-age=2592000; SameSite=Lax`;
  return newId;
}

let browserClient: SupabaseClient | null = null;

export function getDbClient(): SupabaseClient {
  if (browserClient) return browserClient;

  const url = getValidUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = getValidKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const customFetch: typeof fetch = (input, init = {}) => {
    const sid = getCartSessionId();
    const headers = new Headers(init.headers);
    if (sid) {
      headers.set('x-amz-session', sid);
    }
    return fetch(input, { ...init, headers });
  };

  browserClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storage: cookieAuthStorage,
    },
    global: {
      fetch: customFetch,
    },
  });

  return browserClient;
}
