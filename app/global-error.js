'use client';

// Last resort when the whole layout fails: no header, footer or fonts, so plain inline styles
export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'Helvetica Neue, Arial, sans-serif', color: '#111114', background: '#fff' }}>
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
          <div style={{ maxWidth: 480 }}>
            <p style={{ letterSpacing: '0.22em', fontSize: 13, margin: '0 0 24px' }}>NAYA LUMIÈRE COSMETICS</p>
            <h1 style={{ fontSize: 28, fontWeight: 500, textTransform: 'uppercase', margin: '0 0 12px' }}>Something went wrong</h1>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: '#4a4a52', margin: '0 0 24px' }}>
              The site didn’t load properly. Please try again in a moment.
            </p>
            <button
              type="button"
              onClick={() => reset()}
              style={{ height: 44, padding: '0 24px', borderRadius: 999, border: 'none', background: '#111114', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              Try again
            </button>
            {/* A full page load on purpose: the app around this page has failed */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <p style={{ marginTop: 16 }}><a href="/" style={{ color: '#111114', fontSize: 13 }}>Go to the homepage</a></p>
          </div>
        </main>
      </body>
    </html>
  );
}
