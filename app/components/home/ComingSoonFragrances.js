'use client';

import Image from 'next/image';
import { Container } from '../ui/Container';
import { Pill } from './SectionHeading';
import { headingFont } from './headingFont';
import { useT } from '../../context/LocaleContext';
import { INSTAGRAM_URL } from '@/lib/seo';

// The photo's burgundy (its edges); the photo fades into it top and bottom
const BURGUNDY = '#661b2e';
const GOLD = '#e9c99b';
const FADE = 'linear-gradient(180deg, transparent 0%, #000 14%, #000 86%, transparent 100%)';

/**
 * The new Naya Lumière fragrance line (Timashki, Osaima, Manar), not on sale
 * yet. Replaces the old perfume banner and product row on the homepage.
 * The title is real text (translatable, sharp); the photo carries only the
 * three bottles with their names. The button goes to Instagram for launch
 * news (newsletter sign-ups aren't stored, so there's no "notify me" form).
 */
export function ComingSoonFragrances() {
  const t = useT();
  return (
    <section aria-label={t('New fragrance collection, coming soon')} style={{ background: BURGUNDY }}>
      <Container wide className="pt-10 md:pt-14">
        <div className="grid justify-items-center gap-2.5 text-center">
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em]" style={{ color: GOLD }}>
            {t('Coming soon')}
          </span>
          <h2 className={`latin ${headingFont} text-[26px] md:text-[40px] font-normal uppercase tracking-[0.18em] leading-[1.1]`} style={{ color: GOLD }}>
            Naya Lumière
          </h2>
          <p className="text-[11px] md:text-[12px] uppercase tracking-[0.32em] text-white/70">
            {t('The fragrance collection')}
          </p>
        </div>
      </Container>

      <Image
        src="/home/fragrances-coming-soon.jpg"
        alt={t('Naya Lumière Timashki, Osaima and Manar eaux de parfum, 50 ml, with their boxes')}
        width={2880}
        height={970}
        sizes="100vw"
        className="w-full h-auto"
        style={{ WebkitMaskImage: FADE, maskImage: FADE }}
      />

      <Container wide className="pb-10 md:pb-14">
        <div className="mx-auto grid max-w-[560px] justify-items-center gap-3 text-center">
          <p className="max-w-[44ch] text-[14px] md:text-[15px] leading-relaxed text-white/80">
            {t('Timashki, Osaima and Manar: three new eaux de parfum from Naya Lumière, launching soon.')}
          </p>
          <Pill href={INSTAGRAM_URL} external variant="light" className="mt-1">
            Follow the launch on Instagram
          </Pill>
        </div>
      </Container>
    </section>
  );
}
