import { getDbClient } from './supabase';

export interface UploadResult {
  url: string;
  sizeKb: number;
  width: number;
  height: number;
}

/**
 * Automatically resizes and compresses ANY browser-uploaded image (JPG, PNG, GIF, HEIC/WebP, etc.)
 * into lightweight KB-sized WebP format before uploading directly to cloud object storage.
 * Zero Base64 is ever stored in the database.
 */
export async function compressToWebpBlob(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; targetMaxKb?: number } = {}
): Promise<{ blob: Blob; width: number; height: number }> {
  const maxWidth = options.maxWidth ?? 1200;
  const maxHeight = options.maxHeight ?? 1200;
  const targetMaxBytes = (options.targetMaxKb ?? 140) * 1024;

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unsupported or corrupted image format'));
    el.src = dataUrl;
  });

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  const ratio = Math.min(1, maxWidth / width, maxHeight / height);
  width = Math.max(1, Math.round(width * ratio));
  height = Math.max(1, Math.round(height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.84;
  let blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', quality));

  while (blob && blob.size > targetMaxBytes && quality > 0.38) {
    quality -= 0.1;
    blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', quality));
  }

  if (!blob) throw new Error('WebP compression failed');
  return { blob, width, height };
}

export async function uploadCompressedImage(
  file: File,
  folder: 'products' | 'categories' | 'banners' | 'brands' | 'payment-proofs' | 'misc',
  options?: { maxWidth?: number; maxHeight?: number; targetMaxKb?: number }
): Promise<UploadResult> {
  const { blob, width, height } = await compressToWebpBlob(file, options);
  const safeBase = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 42) || 'image';

  const filePath = `${folder}/${safeBase}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.webp`;
  const db = getDbClient();

  const { error } = await db.storage.from('amz-media').upload(filePath, blob, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: folder !== 'payment-proofs',
  });

  if (error) {
    throw new Error(error.message || 'Image upload failed');
  }

  const { data } = db.storage.from('amz-media').getPublicUrl(filePath);
  return {
    url: data.publicUrl,
    sizeKb: Math.round((blob.size / 1024) * 10) / 10,
    width,
    height,
  };
}
