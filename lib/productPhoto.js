/**
 * Product photos on cards: Cloudinary trims each photo's empty border
 * (`e_trim`), so every product fills its card box the same way — a small
 * ampoule shot with lots of white around it no longer looks tiny next to a
 * jar photographed edge to edge. The card's own padding then gives every
 * product the same breathing room. Isomorphic; anything not on our
 * Cloudinary account is returned unchanged.
 */
const UPLOAD = '/image/upload/';

export function cardPhoto(url) {
  if (typeof url !== 'string' || !url.includes('res.cloudinary.com') || !url.includes(UPLOAD)) return url;
  if (url.includes('e_trim')) return url;
  // Tolerance 12: trims plain white / light-grey studio backgrounds and transparent edges
  return url.replace(UPLOAD, `${UPLOAD}e_trim:12/`);
}
