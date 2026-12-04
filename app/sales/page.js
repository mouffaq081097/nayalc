'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Truck, ShieldCheck, Tag } from 'lucide-react';
import StoreHeader from '../components/StoreHeader';
import StoreCategoryNav from '../components/StoreCategoryNav';
import ProductCard from '../components/ProductCard';
import { headingFont } from '@/app/components/home/headingFont';
import { FREE_SHIPPING_FROM } from '@/lib/shipping';

// Plain facts only: the clinic partnership caps public discounts, so this page
// never promises a percentage — it shows the real reductions that exist today.
const FACTS = [
  { Icon: Tag, title: 'Real reductions', text: 'Every product here is cheaper than its usual price right now.' },
  { Icon: Truck, title: 'Free delivery', text: `On orders of ${FREE_SHIPPING_FROM} items or more, across the UAE.` },
  { Icon: ShieldCheck, title: '100% authentic', text: 'Official stock from GERnétic and Zorah.' },
];

const Placeholder = () => <div className="aspect-[3/4] rounded-2xl bg-[#f6f5f2] animate-pulse" aria-hidden="true" />;

/**
 * Offers (/sales): every product with a real reduction (price below its
 * compared price), biggest saving first. English only (left out of the Arabic
 * version on purpose).
 */
export default function SalePage() {
  const [saleProducts, setSaleProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState('idle'); // idle | sending | done | error
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();
        // Keep only real reductions, with the old price under the name ProductCard expects
        setSaleProducts(
          (Array.isArray(data) ? data : [])
            .map((p) => ({ ...p, price: Number(p.price), originalPrice: p.comparedprice ? Number(p.comparedprice) : null }))
            .filter((p) => p.originalPrice > p.price)
        );
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // Biggest saving first
  const sorted = useMemo(
    () => [...saleProducts].sort((a, b) => (1 - b.price / b.originalPrice) - (1 - a.price / a.originalPrice)),
    [saleProducts]
  );

  const join = async (e) => {
    e.preventDefault();
    setJoined('sending');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'newsletter' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Something went wrong. Please try again.');
      setJoined('done');
    } catch (err) {
      setJoined('error');
      setJoinError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-16">
      <StoreHeader title="Offers" subtitle="Every product with a reduced price right now." />
      <StoreCategoryNav />

      <section className="mx-auto max-w-[2400px] px-4 sm:px-6 lg:px-10 2xl:px-[4%] py-8 md:py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className={`${headingFont} text-[22px] md:text-[30px] font-medium uppercase leading-[1.1] text-[#111114]`}>All offers</h2>
          {!isLoading && sorted.length > 0 && (
            <p className="text-[13px] text-[#6b6b73]">{sorted.length} {sorted.length === 1 ? 'product' : 'products'}</p>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {Array.from({ length: 8 }, (_, i) => <Placeholder key={i} />)}
          </div>
        ) : sorted.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-4 md:gap-y-10">
            {sorted.map((product) => <ProductCard key={product.id} {...product} image={product.imageUrl} />)}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#f6f5f2] px-6 py-12 text-center">
            <p className="text-[16px] font-medium text-[#111114]">There are no offers right now.</p>
            <p className="mt-2 text-[14px] text-[#4a4a52]">New reductions appear here first — have a look at our best sellers in the meantime.</p>
            <Link href="/all-products" className="mt-5 inline-flex h-11 items-center rounded-full bg-[#111114] px-6 text-[13px] font-semibold text-white hover:bg-[#2a2a31]">
              Shop all products
            </Link>
          </div>
        )}
      </section>

      <section className="border-t border-[#ececec]">
        <ul className="mx-auto grid max-w-7xl grid-cols-1 sm:grid-cols-3 gap-6 px-4 py-10 sm:px-6 lg:px-8">
          {FACTS.map(({ Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <Icon size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[#111114]" aria-hidden="true" />
              <div>
                <p className="text-[14px] font-semibold text-[#111114]">{title}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[#6b6b73]">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mx-auto max-w-7xl px-4 pb-10 text-[13px] text-[#6b6b73] sm:px-6 lg:px-8">
          Offers last while stock lasts.{' '}
          <Link href="/shipping-returns#returns" className="underline underline-offset-4 hover:text-[#111114]">Returns and refunds</Link> work as for any order.
        </p>
      </section>

      <section className="bg-[#f6f5f2]">
        <div className="mx-auto grid max-w-[560px] justify-items-center gap-3 px-4 py-12 text-center">
          <h2 className={`${headingFont} text-[22px] md:text-[28px] font-medium uppercase leading-[1.1] text-[#111114]`}>Hear about offers first</h2>
          <p className="text-[14px] text-[#4a4a52]">New reductions and launches, straight to your inbox. No spam.</p>
          {joined === 'done' ? (
            <p className="mt-2 text-[14px] font-medium text-[#111114]" role="status">You’re subscribed. Please check your inbox.</p>
          ) : (
            <form onSubmit={join} className="mt-2 w-full">
              <label htmlFor="offers-email" className="sr-only">Email address</label>
              <div className="flex w-full items-center gap-2 rounded-full border border-[#111114]/25 bg-white p-1 ps-5 focus-within:border-[#111114]">
                <input
                  id="offers-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (joined === 'error') setJoined('idle'); }}
                  placeholder="Your email address"
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-[#111114] placeholder:text-[#6b6b73] outline-none"
                />
                <button type="submit" disabled={joined === 'sending'} className="h-10 shrink-0 rounded-full bg-[#111114] px-5 text-[13px] font-semibold text-white hover:bg-[#2a2a31] disabled:opacity-60">
                  {joined === 'sending' ? 'Sending…' : 'Subscribe'}
                </button>
              </div>
              {joined === 'error' && <p className="mt-2 text-[13px] text-[#b42318]" role="alert">{joinError}</p>}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
