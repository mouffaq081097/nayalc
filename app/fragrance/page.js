import FragranceComingSoonPage from '../components/FragranceComingSoonPage';

// The new Naya Lumière fragrance line isn't on sale yet: the page announces it
// and collects launch sign-ups. (The old product listing lived in FragranceClient.js,
// removed Dec 2026 — restore it from git when the new line goes on sale.)
export const metadata = {
  title: 'New Naya Lumière Fragrances — Coming Soon',
  description: 'Timashki, Osaima and Manar: three new eaux de parfum from Naya Lumière, coming soon. Join the list to hear first when they launch in the UAE.',
  openGraph: {
    title: 'Naya Lumière fragrance collection — coming soon',
    description: 'Timashki, Osaima and Manar: three new eaux de parfum, launching soon.',
    url: 'https://nayalc.com/fragrance',
    images: [{ url: 'https://nayalc.com/home/fragrances-coming-soon.jpg', width: 2880, height: 970 }],
    type: 'website',
    locale: 'en_AE',
  },
  alternates: {
    canonical: 'https://nayalc.com/fragrance'
  }
};

export default function FragrancePage() {
  return <FragranceComingSoonPage />;
}
