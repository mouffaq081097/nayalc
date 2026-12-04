import { ComingSoonFragrances } from './home/ComingSoonFragrances';
import { BestSellers } from './home/HomeShelves';

/**
 * /fragrance and /brand/naya-lumiere-perfumes while the new fragrance line
 * isn't on sale: the coming-soon band (with its launch list) as the page
 * title, then the best sellers so the visit can still end in a purchase.
 * The old perfumes (DNA, Ousaima, Timashki) are sold out and no longer shown here.
 */
export default function FragranceComingSoonPage() {
  return (
    <div className="bg-white">
      <ComingSoonFragrances as="h1" />
      <BestSellers />
    </div>
  );
}
