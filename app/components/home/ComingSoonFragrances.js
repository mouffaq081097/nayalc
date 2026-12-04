'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Container } from '../ui/Container';
import { headingFont } from './headingFont';
import { useLocale } from '../../context/LocaleContext';
import { INSTAGRAM_URL } from '@/lib/seo';

// The photo's burgundy (its edges); the photo fades into it top and bottom
const BURGUNDY = '#661b2e';
const GOLD = '#e9c99b';
const FADE = 'linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)';

// Phones: one bottle per slide, cut from the wide photo (public/home/fragrance-*.jpg)
const BOTTLES = [
  { slug: 'timashki', name: 'Timashki' },
  { slug: 'osaima', name: 'Osaima' },
  { slug: 'manar', name: 'Manar' },
];

/**
 * The new Naya Lumière fragrance line (Timashki, Osaima, Manar), not on sale
 * yet. Replaces the old perfume banner and product row on the homepage, and
 * opens the Fragrance and perfume brand pages. Title as real text; the wide
 * photo on desktop, a one-bottle-at-a-time swipe on phones; a "notify me"
 * form saves the email to the launch list (lib/emailSignups.js, Admin →
 * Customers → Email sign-ups).
 */
export function ComingSoonFragrances({ as: Heading = 'h2' }) {
  const { t, dir } = useLocale();
  const track = useRef(null);
  const [active, setActive] = useState(0);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [message, setMessage] = useState('');

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setActive(Math.round(Math.abs(el.scrollLeft) / el.clientWidth / 0.84));
  };
  const goTo = (i) => {
    const el = track.current;
    if (!el) return;
    const slide = el.children[i];
    if (slide) el.scrollTo({ left: slide.offsetLeft - el.offsetLeft - (el.clientWidth - slide.clientWidth) / 2, behavior: 'smooth' });
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'fragrance-launch' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Something went wrong. Please try again.');
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    }
  };

  return (
    <section aria-label={t('New fragrance collection, coming soon')} style={{ background: BURGUNDY }}>
      <Container wide className="pt-10 md:pt-14">
        <div className="grid justify-items-center gap-2.5 text-center">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: GOLD }}>
            {t('Coming soon')}
          </span>
          <Heading className={`latin ${headingFont} text-[26px] md:text-[40px] font-normal uppercase tracking-[0.18em] leading-[1.1]`} style={{ color: GOLD }}>
            Naya Lumière
          </Heading>
          <p className="text-[11px] md:text-[12px] uppercase tracking-[0.32em] text-white/70">
            {t('The fragrance collection')}
          </p>
        </div>
      </Container>

      {/* Desktop and tablets: the three bottles side by side */}
      <Image
        src="/home/fragrances-coming-soon.jpg"
        alt={t('Naya Lumière Timashki, Osaima and Manar eaux de parfum, 50 ml, with their boxes')}
        width={2880}
        height={970}
        sizes="100vw"
        className="hidden sm:block w-full h-auto"
        style={{ WebkitMaskImage: FADE, maskImage: FADE }}
      />

      {/* Phones: one bottle at a time, the next one peeking in */}
      <div className="sm:hidden pt-6">
        <div
          ref={track}
          onScroll={onScroll}
          dir={dir}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-[8%] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={t('The fragrance collection')}
        >
          {BOTTLES.map((b) => (
            <div key={b.slug} className="w-[84%] shrink-0 snap-center">
              <Image
                src={`/home/fragrance-${b.slug}.jpg`}
                alt={t('Naya Lumière {name} eau de parfum, 50 ml, with its box', { name: b.name })}
                width={880}
                height={900}
                sizes="84vw"
                className="w-full h-auto rounded-xl"
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label={t('Choose a fragrance')}>
          {BOTTLES.map((b, i) => (
            <button
              key={b.slug}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={b.name}
              onClick={() => goTo(i)}
              className="relative h-1.5 rounded-full transition-all after:absolute after:-inset-3"
              style={{ width: active === i ? 22 : 6, background: active === i ? GOLD : 'rgba(255,255,255,0.4)' }}
            />
          ))}
        </div>
      </div>

      <Container wide className="pt-6 pb-10 md:pt-2 md:pb-14">
        <div className="mx-auto grid max-w-[520px] justify-items-center gap-4 text-center">
          <p className="max-w-[44ch] text-[14px] md:text-[15px] leading-relaxed text-white/80">
            {t('Timashki, Osaima and Manar: three new eaux de parfum from Naya Lumière, launching soon.')}
          </p>

          {status === 'done' ? (
            <p className="text-[14px] font-medium" style={{ color: GOLD }} role="status">
              {t('You’re on the list. We’ll email you when they launch.')}
            </p>
          ) : (
            <form onSubmit={submit} className="w-full">
              <label htmlFor="fragrance-email" className="sr-only">{t('Email address')}</label>
              <div className="flex w-full items-center gap-2 rounded-full border border-white/40 bg-white/5 p-1 ps-5 focus-within:border-white">
                <input
                  id="fragrance-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (status === 'error') setStatus('idle'); }}
                  placeholder={t('Your email address')}
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-white placeholder:text-white/55 outline-none"
                  dir="ltr"
                />
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="h-10 shrink-0 rounded-full bg-white px-5 text-[13px] font-semibold text-[#111114] transition-colors hover:bg-[#f1e6d6] disabled:opacity-60"
                >
                  {status === 'sending' ? t('Sending…') : t('Notify me')}
                </button>
              </div>
              {status === 'error' && <p className="mt-2 text-[13px] text-[#ffd2d2]" role="alert">{t(message)}</p>}
            </form>
          )}

          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="text-[13px] text-white/75 underline underline-offset-4 hover:text-white">
            {t('Follow the launch on Instagram')}
          </a>
        </div>
      </Container>
    </section>
  );
}
