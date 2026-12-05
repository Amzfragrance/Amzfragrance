import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
      <p className="text-xs font-bold uppercase tracking-widest text-gold-700">404 — Page Not Found</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-obsidian">
        This Page Could Not Be Found
      </h1>
      <p className="text-sm text-stone-500">
        Explore our live catalog of long-lasting perfumes, pure attars, and cosmetics instead.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link href="/" className="px-5 py-2.5 rounded-xl bg-obsidian text-white text-xs font-bold">
          Go Home
        </Link>
        <Link href="/shop/" className="px-5 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-obsidian">
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
