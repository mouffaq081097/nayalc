'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { Container } from './ui/Container';
import { headingFont } from './home/headingFont';
import { BestSellers } from './home/HomeShelves';

const PILL = 'inline-flex items-center justify-center h-11 px-6 rounded-full border-[1.5px] text-[13px] font-semibold transition-colors';

/**
 * The storefront's "page not found" (app/not-found.js) and the body of the
 * error page (app/error.js): a plain title, a search field, ways back into the
 * shop and the best sellers, so a dead link still leads somewhere.
 */
export default function NotFoundContent({ title = 'We can’t find that page', text, actions }) {
  const router = useRouter();
  const [q, setQ] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : '/all-products');
  };

  return (
    <div className="bg-white">
      <Container className="py-14 md:py-20">
        <div className="mx-auto grid max-w-[560px] justify-items-center gap-4 text-center">
          <h1 className={`${headingFont} text-[26px] md:text-[38px] font-medium uppercase leading-[1.1] text-[#111114] text-balance`}>
            {title}
          </h1>
          <p className="text-[15px] leading-relaxed text-[#4a4a52]">
            {text || 'The link may be old or the product may have moved. Try a search, or start from one of these.'}
          </p>

          <form onSubmit={submit} role="search" className="mt-2 flex w-full items-center gap-3 border-b border-[#111114] pb-2">
            <Search size={18} strokeWidth={1.6} className="shrink-0 text-[#111114]" aria-hidden="true" />
            <label htmlFor="nf-search" className="sr-only">Search the shop</label>
            <input
              id="nf-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products, brands or skin concerns"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-[#111114] placeholder:text-[#6b6b73] outline-none"
            />
            <button type="submit" className="text-[13px] font-semibold text-[#111114] underline underline-offset-4">Search</button>
          </form>

          <div className="mt-3 flex flex-wrap justify-center gap-3">
            {actions || (
              <>
                <Link href="/" className={`${PILL} border-[#111114] bg-[#111114] text-white hover:bg-[#2a2a31]`}>Go to the homepage</Link>
                <Link href="/all-products" className={`${PILL} border-[#111114] text-[#111114] hover:bg-[#111114] hover:text-white`}>Shop all products</Link>
              </>
            )}
          </div>
          <Link href="/contact" className="text-[13px] text-[#6b6b73] underline underline-offset-4 hover:text-[#111114]">Need help? Contact us</Link>
        </div>
      </Container>
      <BestSellers />
    </div>
  );
}
