import Link from 'next/link';
import { useEffect, useState } from 'react';

const PROMO_STORAGE_KEY = 'shopify-demo-promo-variant';

export default function Home() {
  const [promoNew, setPromoNew] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const storedValue = window.localStorage.getItem(PROMO_STORAGE_KEY);
      if (storedValue) {
        setPromoNew(storedValue === 'new');
        return;
      }

      const variantIsNew = Math.random() < 0.5;
      window.localStorage.setItem(PROMO_STORAGE_KEY, variantIsNew ? 'new' : 'control');
      setPromoNew(variantIsNew);
    } catch (err) {
      console.warn('Promo variant storage unavailable:', err);
      setPromoNew(Math.random() < 0.5);
    }
  }, []);

  const promoMessage =
    promoNew === null
      ? '🚚 Free Shipping Over $50'
      : promoNew
        ? '🎉 Spend $50, get Free Shipping!'
        : '🚚 Free Shipping Over $50';

  const handleToggle = () => {
    setPromoNew((current) => {
      const next = !(current ?? false);
      try {
        window.localStorage.setItem(PROMO_STORAGE_KEY, next ? 'new' : 'control');
      } catch {
        // Ignore storage errors in toggle path
      }
      return next;
    });
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-green-50 via-white to-green-100 text-gray-800">
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-lg shadow-green-100 border border-green-100 p-10 w-[90%] max-w-lg transition-transform hover:scale-[1.01] duration-200">
        <h1 className="text-4xl font-extrabold text-green-700 mb-3 tracking-tight">
          Shopify Demo
        </h1>
        <p className="text-sm text-gray-500 mb-8">
          Shopify + Express full-stack example
        </p>

        <p className="text-lg text-gray-700 mb-8">{promoMessage}</p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleToggle}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold tracking-wide shadow-md hover:shadow-lg transition-all duration-200"
          >
            Toggle Promo
          </button>
          <Link
            href="/dashboard"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold tracking-wide shadow-md hover:shadow-lg transition-all duration-200 text-center"
          >
            View Dashboard
          </Link>
        </div>
      </div>

      <footer className="mt-10 text-xs text-gray-400">
        © {new Date().getFullYear()} Shopify Demo · Built with Next.js + Tailwind
      </footer>
    </main>
  );
}
