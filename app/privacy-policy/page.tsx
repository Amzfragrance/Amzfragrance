import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Amz Fragrance',
  description: 'How Amz Fragrance protects your order details, delivery addresses, and contact information.',
  alternates: { canonical: 'https://amzfragrance.com/privacy-policy/' },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 lg:py-12 space-y-4 text-sm text-stone-700 leading-relaxed">
      <h1 className="font-serif text-3xl font-bold text-obsidian">Privacy Policy</h1>
      <p>
        Amz Fragrance respects your privacy. Details collected during checkout, custom perfume inquiries, or newsletter signup (such as your name, mobile number, email, and delivery address) are used strictly to fulfill orders, verify advance payments, and coordinate nationwide courier delivery.
      </p>
      <p>
        We never sell or rent customer contact lists to third-party marketers. Payment proof screenshots uploaded for JazzCash, EasyPaisa, or Bank Transfer verification are accessible only to authorized Amz Fragrance billing staff.
      </p>
      <p className="text-xs text-stone-500">
        For data deletion or privacy requests, email amzfragrance24hours@gmail.com or call 03264644827.
      </p>
    </div>
  );
}
