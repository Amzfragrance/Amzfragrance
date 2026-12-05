"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import type { Category, Product, VariationOption } from '@/lib/types';
import { adminSaveProduct } from '@/lib/db';
import { uploadCompressedImage } from '@/lib/image-compress';

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (msg: string) => Promise<void> | void;
  onError: (msg: string) => void;
}

export default function ProductFormModal({
  open,
  editingProduct,
  categories,
  onClose,
  onSaved,
  onError,
}: ProductFormModalProps) {
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [shortTagline, setShortTagline] = useState('');
  const [inspiredBy, setInspiredBy] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [productType, setProductType] = useState('perfume');
  const [gender, setGender] = useState('Unisex');
  const [scentFamily, setScentFamily] = useState('');
  const [season, setSeason] = useState('All Season');
  const [style, setStyle] = useState('Eastern & Western');
  const [concentration, setConcentration] = useState('Extrait de Parfum');
  const [lastingHours, setLastingHours] = useState('10–12 Hours');
  const [projection, setProjection] = useState('Strong');
  const [topNotes, setTopNotes] = useState('');
  const [heartNotes, setHeartNotes] = useState('');
  const [baseNotes, setBaseNotes] = useState('');
  const [ingredientsUsage, setIngredientsUsage] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stock, setStock] = useState('25');

  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState('');

  const [hasSizes, setHasSizes] = useState(true);
  const [sizes, setSizes] = useState<VariationOption[]>([{ name: '50ml', price: 0 }]);
  const [hasColors, setHasColors] = useState(false);
  const [colors, setColors] = useState<VariationOption[]>([]);

  // Raw comma-preserved string so typing ',' never gets stripped on keystroke
  const [tagsText, setTagsText] = useState('');
  const [isFlashDeal, setIsFlashDeal] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const saveLockRef = useRef(false);

  const mainCategories = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);

  // All nested subcategories under the chosen main category (Daraz-style)
  const availableSubcategories = useMemo(() => {
    if (!categoryId) return [];
    const collect = (parentId: string, prefix = ''): Array<{ id: string; label: string }> => {
      const children = categories.filter((c) => c.parent_id === parentId);
      const out: Array<{ id: string; label: string }> = [];
      for (const ch of children) {
        const label = prefix ? `${prefix} › ${ch.name}` : ch.name;
        out.push({ id: ch.id, label });
        out.push(...collect(ch.id, label));
      }
      return out;
    };
    return collect(categoryId);
  }, [categories, categoryId]);

  useEffect(() => {
    if (!open) return;
    saveLockRef.current = false;
    setSaving(false);

    if (editingProduct) {
      setTitle(editingProduct.title || '');
      setSku(editingProduct.sku || '');
      setShortTagline(editingProduct.short_tagline || '');
      setInspiredBy(editingProduct.inspired_by || '');
      setDescription(editingProduct.description || '');
      setCategoryId(editingProduct.category_id || mainCategories[0]?.id || '');
      setSubcategoryId(editingProduct.subcategory_id || '');
      setProductType(editingProduct.product_type || 'perfume');
      setGender(editingProduct.gender || 'Unisex');
      setScentFamily(editingProduct.scent_family || '');
      setSeason(editingProduct.season || 'All Season');
      setStyle(editingProduct.style || 'Eastern & Western');
      setConcentration(editingProduct.concentration || '');
      setLastingHours(editingProduct.lasting_hours || '');
      setProjection(editingProduct.projection || 'Strong');
      setTopNotes(editingProduct.top_notes || '');
      setHeartNotes(editingProduct.heart_notes || '');
      setBaseNotes(editingProduct.base_notes || '');
      setIngredientsUsage(editingProduct.ingredients_usage || '');
      setBasePrice(String(editingProduct.base_price ?? ''));
      setCompareAtPrice(editingProduct.compare_at_price ? String(editingProduct.compare_at_price) : '');
      setStock(String(editingProduct.stock ?? 25));
      setCoverImageUrl(editingProduct.cover_image_url || '');
      setGalleryUrls(editingProduct.gallery_urls || []);
      setVideoUrl(editingProduct.video_url || '');
      setHasSizes(editingProduct.has_sizes ?? false);
      setSizes(editingProduct.sizes?.length ? editingProduct.sizes : [{ name: '50ml', price: 0 }]);
      setHasColors(editingProduct.has_colors ?? false);
      setColors(editingProduct.colors || []);
      setTagsText((editingProduct.tags || []).join(', '));
      setIsFlashDeal(Boolean(editingProduct.is_flash_deal));
      setIsBestSeller(Boolean(editingProduct.is_best_seller));
      setIsFeatured(Boolean(editingProduct.is_featured));
      setIsActive(Boolean(editingProduct.is_active));
    } else {
      setTitle('');
      setSku('');
      setShortTagline('');
      setInspiredBy('');
      setDescription('');
      setCategoryId(mainCategories[0]?.id || '');
      setSubcategoryId('');
      setProductType('perfume');
      setGender('Unisex');
      setScentFamily('');
      setSeason('All Season');
      setStyle('Eastern & Western');
      setConcentration('Extrait de Parfum (30%)');
      setLastingHours('10–12 Hours');
      setProjection('Strong');
      setTopNotes('');
      setHeartNotes('');
      setBaseNotes('');
      setIngredientsUsage('');
      setBasePrice('');
      setCompareAtPrice('');
      setStock('25');
      setCoverImageUrl('');
      setGalleryUrls([]);
      setVideoUrl('');
      setHasSizes(true);
      setSizes([
        { name: '50ml', price: 0 },
        { name: '100ml', price: 1200 },
      ]);
      setHasColors(false);
      setColors([]);
      setTagsText('');
      setIsFlashDeal(false);
      setIsBestSeller(false);
      setIsFeatured(true);
      setIsActive(true);
    }
  }, [editingProduct, mainCategories, open]);

  if (!open) return null;

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const res = await uploadCompressedImage(file, 'products', { maxWidth: 1000, maxHeight: 1000, targetMaxKb: 110 });
      setCoverImageUrl(res.url);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Cover upload failed');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploaded: string[] = [];
      for (const f of files) {
        const res = await uploadCompressedImage(f, 'products', { maxWidth: 1000, maxHeight: 1000, targetMaxKb: 110 });
        uploaded.push(res.url);
      }
      setGalleryUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Gallery upload failed');
    } finally {
      setUploadingGallery(false);
    }
  };

  const buildSubcategoryPath = (): string[] => {
    const path: string[] = [];
    if (categoryId) path.push(categoryId);
    if (subcategoryId) {
      const chain: string[] = [];
      let curr: string | null = subcategoryId;
      while (curr) {
        chain.unshift(curr);
        const found = categories.find((c) => c.id === curr);
        curr = found?.parent_id || null;
      }
      return Array.from(new Set([...path, ...chain]));
    }
    return path;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saveLockRef.current || saving) return;
    if (!title.trim()) {
      onError('Product title is required.');
      return;
    }
    saveLockRef.current = true;
    setSaving(true);
    try {
      const parsedTags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await adminSaveProduct(
        {
          title: title.trim(),
          slug: editingProduct?.slug,
          sku,
          short_tagline: shortTagline,
          inspired_by: inspiredBy,
          description,
          category_id: categoryId || null,
          subcategory_id: subcategoryId || null,
          subcategory_path: buildSubcategoryPath(),
          product_type: productType,
          gender,
          scent_family: scentFamily,
          season,
          style,
          concentration,
          lasting_hours: lastingHours,
          projection,
          top_notes: topNotes,
          heart_notes: heartNotes,
          base_notes: baseNotes,
          ingredients_usage: ingredientsUsage,
          base_price: Math.max(0, Number(basePrice) || 0),
          compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
          stock: Math.max(0, Number(stock) || 0),
          cover_image_url: coverImageUrl || galleryUrls[0] || '',
          gallery_urls: galleryUrls,
          video_url: videoUrl,
          has_sizes: hasSizes,
          sizes: hasSizes ? sizes : [],
          has_colors: hasColors,
          colors: hasColors ? colors : [],
          tags: parsedTags,
          is_flash_deal: isFlashDeal,
          is_best_seller: isBestSeller,
          is_featured: isFeatured,
          is_active: isActive,
        },
        editingProduct?.id
      );
      await onSaved(editingProduct ? 'Product updated in live catalog!' : 'New product published to top of catalog!');
      onClose();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      saveLockRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white text-obsidian w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 bg-obsidian text-white flex items-center justify-between border-b border-gold-400/25">
          <h2 className="font-serif text-lg sm:text-xl font-bold">
            {editingProduct ? `Edit Product — ${editingProduct.title}` : 'Add New Fragrance / Cosmetic'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close modal" className="p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs">
          {/* Basic Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Noir by Amz"
                className="w-full h-10 px-3 rounded-lg border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">SKU / Code</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="AMZ-SIG-001"
                className="w-full h-10 px-3 rounded-lg border border-stone-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Short 3–4 Word Card Tagline</label>
              <input
                type="text"
                value={shortTagline}
                onChange={(e) => setShortTagline(e.target.value)}
                placeholder="10+ Hr Smoky Oud & Amber"
                className="w-full h-10 px-3 rounded-lg border border-stone-300"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Inspired By / Craft Note</label>
              <input
                type="text"
                value={inspiredBy}
                onChange={(e) => setInspiredBy(e.target.value)}
                placeholder="Amz Signature House Original"
                className="w-full h-10 px-3 rounded-lg border border-stone-300"
              />
            </div>
          </div>

          {/* Category & Multi-Level Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200">
            <div>
              <label className="block font-bold mb-1">Main Category *</label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setSubcategoryId('');
                }}
                className="w-full h-10 px-3 rounded-lg border border-stone-300 bg-white"
              >
                <option value="">-- Select Main Category --</option>
                {mainCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Subcategory (Daraz Nested Tree)</label>
              <select
                value={subcategoryId}
                onChange={(e) => setSubcategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-stone-300 bg-white"
              >
                <option value="">-- Optional Subcategory --</option>
                {availableSubcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold mb-1">Base Price (PKR) *</label>
              <input
                type="number"
                required
                min={0}
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="2450"
                className="w-full h-10 px-3 rounded-lg border border-stone-300"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Original / Strikethrough Price</label>
              <input
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="3200"
                className="w-full h-10 px-3 rounded-lg border border-stone-300"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Stock Qty</label>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-stone-300"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Product Type</label>
              <select value={productType} onChange={(e) => setProductType(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-stone-300 bg-white">
                <option value="perfume">Perfume</option>
                <option value="attar">Attar / Oil</option>
                <option value="cosmetic">Cosmetic / Body Mist</option>
                <option value="gift_set">Gift Box</option>
                <option value="tester">Tester Box</option>
              </select>
            </div>
          </div>

          {/* Fragrance Profile Attributes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold mb-1">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-stone-300 bg-white">
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Scent Family (comma allowed)</label>
              <input type="text" value={scentFamily} onChange={(e) => setScentFamily(e.target.value)} placeholder="Woody, Oud, Amber" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
            </div>
            <div>
              <label className="block font-bold mb-1">Season (comma allowed)</label>
              <input type="text" value={season} onChange={(e) => setSeason(e.target.value)} placeholder="All Season, Winter" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
            </div>
            <div>
              <label className="block font-bold mb-1">Style</label>
              <input type="text" value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Arabic / French / Eastern" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
            </div>
            <div>
              <label className="block font-bold mb-1">Concentration</label>
              <input type="text" value={concentration} onChange={(e) => setConcentration(e.target.value)} placeholder="Extrait de Parfum (32%)" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
            </div>
            <div>
              <label className="block font-bold mb-1">Lasting Hours</label>
              <input type="text" value={lastingHours} onChange={(e) => setLastingHours(e.target.value)} placeholder="10–14 Hours" className="w-full h-10 px-3 rounded-lg border border-stone-300" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Projection</label>
              <select value={projection} onChange={(e) => setProjection(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-stone-300 bg-white">
                <option value="Light">Light</option>
                <option value="Medium">Medium</option>
                <option value="Strong">Strong</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Search Tags (including Hinglish, comma-separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="noir, mardana khushboo, sardi, oud, gift"
                className="w-full h-10 px-3 rounded-lg border border-stone-300"
              />
            </div>
          </div>

          {/* Scent Notes Pyramid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200">
            <div>
              <label className="block font-bold mb-1">Top Notes (commas supported)</label>
              <input type="text" value={topNotes} onChange={(e) => setTopNotes(e.target.value)} placeholder="Bergamot, Black Pepper" className="w-full h-9 px-2.5 rounded-lg border border-stone-300 bg-white" />
            </div>
            <div>
              <label className="block font-bold mb-1">Heart Notes</label>
              <input type="text" value={heartNotes} onChange={(e) => setHeartNotes(e.target.value)} placeholder="Agarwood, Cardamom, Cedar" className="w-full h-9 px-2.5 rounded-lg border border-stone-300 bg-white" />
            </div>
            <div>
              <label className="block font-bold mb-1">Base Notes</label>
              <input type="text" value={baseNotes} onChange={(e) => setBaseNotes(e.target.value)} placeholder="Black Amber, Leather, Musk" className="w-full h-9 px-2.5 rounded-lg border border-stone-300 bg-white" />
            </div>
          </div>

          {/* Rich Multi-line Description (Enter adds newline cleanly!) */}
          <div>
            <label className="block font-bold mb-1">Full Description (Press Enter for paragraphs/lines)</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write detailed fragrance story, longevity & feel..."
              className="w-full p-3 rounded-lg border border-stone-300 text-sm"
            />
          </div>

          <div>
            <label className="block font-bold mb-1">Ingredients / Application Usage</label>
            <input type="text" value={ingredientsUsage} onChange={(e) => setIngredientsUsage(e.target.value)} placeholder="Apply 2–3 sprays on pulse points..." className="w-full h-10 px-3 rounded-lg border border-stone-300" />
          </div>

          {/* Image File Uploads (STRICTLY File Upload -> WebP KB Compression, ZERO URL Inputs) */}
          <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 space-y-4">
            <div>
              <label className="block font-bold mb-1.5">Cover Product Image (Auto-compressed to KB WebP)</label>
              <div className="flex items-center gap-3 flex-wrap">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-obsidian text-white font-bold cursor-pointer hover:bg-gold-600 transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingCover ? 'Optimizing...' : 'Upload Cover Image'}</span>
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                </label>
                {coverImageUrl && (
                  <div className="relative">
                    <img src={coverImageUrl} alt="Cover" className="w-16 h-16 rounded-lg object-cover border border-stone-300" />
                    <button type="button" onClick={() => setCoverImageUrl('')} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-crimson-600 text-white flex items-center justify-center">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1.5">Additional Gallery Images (Multiple Upload)</label>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 bg-white font-bold cursor-pointer hover:border-obsidian">
                <Upload className="w-4 h-4 text-gold-700" />
                <span>{uploadingGallery ? 'Compressing images...' : 'Add Gallery Photos'}</span>
                <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="hidden" />
              </label>
              {galleryUrls.length > 0 && (
                <div className="flex flex-wrap gap-2.5 mt-3">
                  {galleryUrls.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative">
                      <img src={url} alt={`Gallery ${idx + 1}`} className="w-16 h-16 rounded-lg object-cover border border-stone-300" />
                      <button
                        type="button"
                        onClick={() => setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-crimson-600 text-white flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* DYNAMIC VARIATION BUILDER 1: Available Sizes & Pricing */}
          <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-obsidian">Available Sizes & Pricing (e.g. 30ml, 50ml, 100ml)</h3>
                <p className="text-[11px] text-stone-500">Toggle OFF to hide size selector on the product page.</p>
              </div>
              <button
                type="button"
                onClick={() => setHasSizes(!hasSizes)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  hasSizes ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600'
                }`}
              >
                {hasSizes ? 'ON' : 'OFF'}
              </button>
            </div>

            {hasSizes && (
              <div className="space-y-2">
                {sizes.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) =>
                        setSizes((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))
                      }
                      placeholder="Size Name (e.g. 100ml)"
                      className="flex-1 h-9 px-2.5 rounded-lg border border-stone-300"
                    />
                    <input
                      type="number"
                      min={0}
                      value={row.price}
                      onChange={(e) =>
                        setSizes((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, price: Math.max(0, Number(e.target.value) || 0) } : r))
                        )
                      }
                      placeholder="+Additional Rs."
                      className="w-36 h-9 px-2.5 rounded-lg border border-stone-300"
                    />
                    <button
                      type="button"
                      aria-label="Delete size option"
                      onClick={() => setSizes((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 rounded-lg text-crimson-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setSizes((prev) => [...prev, { name: '', price: 0 }])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 font-bold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Another Size Option
                </button>
              </div>
            )}
          </div>

          {/* DYNAMIC VARIATION BUILDER 2: Available Colors / Editions & Pricing */}
          <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-obsidian">Available Colors / Editions & Pricing</h3>
                <p className="text-[11px] text-stone-500">For bottle shades, lipstick tints, or gift box editions.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !hasColors;
                  setHasColors(next);
                  if (next && colors.length === 0) {
                    setColors([{ name: 'Standard Bottle', price: 0 }]);
                  }
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  hasColors ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-600'
                }`}
              >
                {hasColors ? 'ON' : 'OFF'}
              </button>
            </div>

            {hasColors && (
              <div className="space-y-2">
                {colors.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) =>
                        setColors((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))
                      }
                      placeholder="Color / Edition Name"
                      className="flex-1 h-9 px-2.5 rounded-lg border border-stone-300"
                    />
                    <input
                      type="number"
                      min={0}
                      value={row.price}
                      onChange={(e) =>
                        setColors((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, price: Math.max(0, Number(e.target.value) || 0) } : r))
                        )
                      }
                      placeholder="+Additional Rs."
                      className="w-36 h-9 px-2.5 rounded-lg border border-stone-300"
                    />
                    <button
                      type="button"
                      aria-label="Delete color option"
                      onClick={() => setColors((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 rounded-lg text-crimson-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setColors((prev) => [...prev, { name: '', price: 0 }])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 font-bold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Another Color / Edition
                </button>
              </div>
            )}
          </div>

          {/* Visibility Flags */}
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input type="checkbox" checked={isFlashDeal} onChange={(e) => setIsFlashDeal(e.target.checked)} />
              Flash Deal
            </label>
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input type="checkbox" checked={isBestSeller} onChange={(e) => setIsBestSeller(e.target.checked)} />
              Best Seller
            </label>
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Featured
            </label>
            <label className="flex items-center gap-2 font-bold cursor-pointer">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              Published (Active)
            </label>
          </div>

          <div className="pt-3 border-t border-stone-200 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="px-4 h-10 rounded-xl border border-stone-300 font-bold">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingCover || uploadingGallery}
              className="px-6 h-10 rounded-xl bg-obsidian text-white font-bold hover:bg-gold-600 disabled:bg-stone-400 transition-colors"
            >
              {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
