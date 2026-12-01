import localFont from 'next/font/local';

// The storefront's display face: uppercase Montserrat for section titles,
// banner headlines and the closing line, after Pitaka's clean wide sans.
// Its own module (not SectionHeading, a client component) so server
// components can use the class string too.
//
// Self-hosted (Google's Latin variable file, weights 400–600): fetching it from
// Google Fonts at build time broke Vercel builds in Nov–Dec 2026 — Google sent
// a font address without a file ending, and next/font crashes on that.
const montserrat = localFont({
  src: '../../fonts/montserrat-latin.woff2',
  weight: '400 600',
  style: 'normal',
  display: 'swap',
  variable: '--font-montserrat',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

// `.font-heading` (globals.css) is Montserrat, and the Arabic face in Arabic
export const headingFont = `${montserrat.variable} font-heading`;
