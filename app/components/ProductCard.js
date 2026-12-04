import React, { useState, useContext, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CartContext } from '../context/CartContext';
import { Heart, ShoppingBag, Star, Plus, Check, Minus, Truck, ShieldCheck, ArrowRight, Sparkles, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import Modal from './Modal';
import { headingFont } from './home/headingFont';
import { MadeInFranceBadge, FranceFlag } from './MadeInFranceBadge';
import { MadeInUAEBadge, UAEFlag } from './MadeInUAEBadge';
import { getDeliveryInfo, getPreorderInfo, FREE_SHIPPING_FROM } from '../../lib/shipping';
import { isPreorderOnly, leadDays } from '../../lib/backorderRules';
import { formatAED, viewCountLabel } from '../lib/utils';
import { shortBrand } from '@/lib/seo';
import { cardPhoto } from '@/lib/productPhoto';
import { cardName } from './home/HomeProductCard';
import { useSignIn } from '@/app/context/SignInContext';
import { useLocale } from '@/app/context/LocaleContext';
import { isInGuestWishlist, toggleGuestWishlist, GUEST_WISHLIST_EVENT } from '@/lib/guestWishlist';
import { guestSavedToast } from './GuestWishlist';

// warm bronze accent for card badges (rank, best seller, saving)
const ACCENT = '#8a6a3d';

// Live, UAE-cutoff-accurate delivery estimate — the exact same calculation the
// product detail page uses (lib/shipping.getDeliveryInfo), so the two never disagree.
function useDeliveryEstimate() {
  const [info, setInfo] = useState(() => getDeliveryInfo());
  useEffect(() => {
    const id = setInterval(() => setInfo(getDeliveryInfo()), 60_000);
    return () => clearInterval(id);
  }, []);
  return info;
}

const ProductCard = ({ id, slug, name, price, originalPrice, image, imageUrls = [], altText, averageRating, reviewCount, viewCount, isNew, isBestseller, rank, category, brandName, stock_quantity, backorderable = 0, backorder_lead_days, description, size, variant = 'light', concerns = [], initialWishlisted = false, onWishlistChange }) => {
  const { openSignIn } = useSignIn();
  const { t, rich, date } = useLocale();
  const { addToCart } = useContext(CartContext);
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const delivery = useDeliveryEstimate();

  const showComparePrice = originalPrice && originalPrice > price;
  const productUrl = `/product/${slug || id}`;

  // Signed out, the heart shows (and keeps) the wishlist saved in this browser
  useEffect(() => {
    if (isAuthenticated) return undefined;
    const sync = () => setIsWishlisted(isInGuestWishlist(id));
    sync();
    window.addEventListener(GUEST_WISHLIST_EVENT, sync);
    return () => window.removeEventListener(GUEST_WISHLIST_EVENT, sync);
  }, [isAuthenticated, id]);
  const seoAlt = altText || `${name} - ${brandName || 'Luxury Beauty'} | nayalc.com`;
  const isLowStock = stock_quantity > 0 && stock_quantity < 5;
  // Sold out, but it takes pre-orders (lib/backorderRules.js)
  const preorderOnly = isPreorderOnly({ stock_quantity, backorderable });
  const canBuy = stock_quantity > 0 || preorderOnly;
  const preorderShipBy = preorderOnly ? getPreorderInfo(leadDays({ backorder_lead_days })).shipByLabel : '';
  // Stars only for products customers have actually rated — five empty stars read as "rated zero"
  const rating = Number(averageRating) || 0;
  const hasReviews = Number(reviewCount) > 0 && rating > 0;
  const isFrench = !!brandName && /gern[eé]t/i.test(brandName);
  const isEmirati = !!brandName && /naya\s*lumi[eè]?re?\s*perfumes?/i.test(brandName);
  // Trimmed by Cloudinary so every product fills the card the same way (lib/productPhoto.js)
  const displayImage = cardPhoto((isHovered && imageUrls.length > 1) ? imageUrls[1] : (image || (imageUrls.length > 0 ? imageUrls[0] : '/placeholder-image.jpg')));
  const secondImage = imageUrls.length > 1 ? imageUrls[1] : null;

  // One tag, top-right: sold out › pre-order › rank › best seller › new (no discount badge — the old price shows it)
  const tag = !canBuy ? { label: t('Sold out'), muted: true }
    : preorderOnly ? { label: t('Pre-order') }
    : rank ? { label: t('No. {rank}', { rank }) }
    : isBestseller ? { label: t('Best seller'), soft: true }
    : isNew ? { label: t('New') }
    : null;
  const roundBtn = 'relative after:absolute after:-inset-1 w-8 h-8 shrink-0 rounded-full border-[1.2px] border-[#111114] bg-[#f6f5f2] text-[#111114] flex items-center justify-center transition-colors hover:bg-[#111114] hover:text-white';

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: name,
        text: t('Check out this luxury beauty product: {name}', { name }),
        url: window.location.origin + productUrl,
      });
    }
  };

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      // No account needed to save: kept in this browser, moved into the account at sign-in
      const saved = toggleGuestWishlist(id);
      setIsWishlisted(saved);
      onWishlistChange?.(id, saved);
      if (saved) guestSavedToast({ t, rich, openSignIn });
      return;
    }
    try {
      const method = isWishlisted ? 'DELETE' : 'POST';
      const response = await fetch('/api/wishlist', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId: id })
      });
      if (response.ok) {
        setIsWishlisted(!isWishlisted);
        onWishlistChange?.(id, !isWishlisted);
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    }
  };

  const handleAddToCart = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    addToCart({ id, slug, name, price, originalPrice, imageUrl: image, categoryName: category, brand: brandName, stock_quantity, backorderable, backorder_lead_days, size }, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const toggleQuickView = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    setQuantity(1);
    setIsQuickViewOpen(!isQuickViewOpen);
  };

  return (
    <>
      {/* ── Product panel (same design as the homepage's HomeProductCard) ── */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative flex flex-col h-full w-full min-w-0"
      >
        <div className="relative aspect-[2/3] md:aspect-[3/4] bg-[#f6f5f2] flex flex-col p-3 md:p-[18px]">
          {/* The whole panel opens the product; the buttons sit above this link */}
          <Link href={productUrl} aria-label={name} className="absolute inset-0 z-0" />

          <p className="relative pe-14 text-[13.5px] md:text-[15px] font-semibold leading-[1.25] text-[#111114] line-clamp-2 pointer-events-none">
            <bdi>{cardName(name)}</bdi>
          </p>
          {brandName && (
            <p className="relative mt-[3px] flex items-center gap-1.5 text-[11.5px] md:text-[12px] text-[#6b6b73] min-w-0 pointer-events-none">
              <span className="truncate">{shortBrand(brandName)}</span>
              {isFrench && <FranceFlag title={t('Made in France')} />}
              {isEmirati && <UAEFlag title={t('Made in the UAE')} />}
            </p>
          )}
          {/* The Crystal Bar is made by hand */}
          {name && /crystal\s*bar/i.test(name) && (
            <p className="relative mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] pointer-events-none" style={{ color: ACCENT }}>
              {t('Homemade')}
            </p>
          )}
          {tag && (
            <span
              className={`absolute z-10 top-3 end-3 md:top-4 md:end-4 rounded-full px-2 py-[3px] text-[10.5px] font-semibold ${tag.muted ? 'bg-gray-500 text-white' : tag.soft ? 'text-[#5b3fc4]' : 'text-white'}`}
              style={tag.muted ? undefined : { background: tag.soft ? 'rgba(147,104,236,0.14)' : ACCENT }}
            >
              {tag.label}
            </span>
          )}

          <div className="relative flex-1 min-h-0 -mx-1 md:-mx-2 mt-2 mb-2 pointer-events-none">
            {imgError ? (
              <div className="w-full h-full flex items-center justify-center">
                <Sparkles size={30} className="text-gray-300" strokeWidth={1} />
              </div>
            ) : (
              <Image
                key={displayImage}
                src={displayImage}
                alt={seoAlt}
                fill
                sizes="(max-width: 768px) 45vw, (max-width: 1280px) 25vw, 300px"
                className={`object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04] ${canBuy ? '' : 'opacity-55'}`}
                onError={() => setImgError(true)}
              />
            )}
          </div>

          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {canBuy && (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  aria-label={preorderOnly ? t('Pre-order {name}', { name }) : t('Add {name} to bag', { name })}
                  className={`${roundBtn} group-hover:bg-[#111114] group-hover:text-white`}
                >
                  {addedToCart ? <Check size={15} strokeWidth={2} /> : <ShoppingBag size={14} strokeWidth={1.75} />}
                </button>
              )}
              <button
                type="button"
                onClick={handleWishlistToggle}
                aria-label={isWishlisted ? t('Remove from wishlist') : t('Add to wishlist')}
                aria-pressed={isWishlisted}
                className={roundBtn}
              >
                <Heart size={14} strokeWidth={isWishlisted ? 0 : 1.75} className={isWishlisted ? 'fill-[#e63939]' : ''} />
              </button>
              {/* Desktop extras on hover */}
              <button type="button" onClick={toggleQuickView} aria-label={t('Quick view')} className={`${roundBtn} hidden md:flex opacity-0 group-hover:opacity-100 focus-visible:opacity-100`}>
                <Eye size={14} strokeWidth={1.75} />
              </button>
            </div>
            <p className="text-end text-[14px] font-semibold text-[#111114] leading-tight pointer-events-none">
              {formatAED(price)}
              {showComparePrice && <span className="block text-[11.5px] font-normal text-[#6b6b73] line-through">{formatAED(originalPrice)}</span>}
            </p>
          </div>
        </div>

        {/* Live facts, the same as the homepage cards */}
        <div className="pt-2.5 px-0.5 grid gap-0.5 text-[12px] text-[#6b6b73]">
          {hasReviews && (
            <span className="flex items-center gap-1">
              <Star size={12} className="fill-[#f5b301] text-[#f5b301]" />
              {rating.toFixed(1)} <span className="opacity-70">({reviewCount})</span>
            </span>
          )}
          {viewCount >= 5 && <span className="font-medium text-[#15803d]">{t('{views} viewed this month', { views: viewCountLabel(viewCount), n: viewCount })}</span>}
          {stock_quantity > 0 ? (
            <span>{rich('Arrives {date}', { date: <b className="font-semibold text-[#111114]">{date(delivery.rangeLabel)}</b> })}</span>
          ) : preorderOnly ? (
            <span>{rich('Ships by {date}', { date: <b className="font-semibold text-[#111114]">{date(preorderShipBy)}</b> })}</span>
          ) : (
            <span className="font-semibold text-gray-500">{t('Out of stock')}</span>
          )}
          {isLowStock && <span className="font-semibold text-[#b45309]">{t('Only {n} left', { n: stock_quantity })}</span>}
        </div>
      </div>

      {/* ── Quick View Modal ── */}
      <Modal isOpen={isQuickViewOpen} onClose={() => setIsQuickViewOpen(false)} title="" size="max-w-5xl" noBodyPadding>
        <div className="grid md:grid-cols-2 gap-0 relative overflow-hidden bg-white">
          {/* Left: the photo on the warm panel, as on the product page */}
          <div className="aspect-square relative flex items-center justify-center overflow-hidden bg-[#f6f5f2]">
            <Image src={cardPhoto(image || '/placeholder-image.jpg')} alt={seoAlt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-contain p-10" />
            <div className="absolute top-5 start-5 flex flex-col gap-2 z-10">
              {isNew && <span className="rounded-full bg-[#111114] px-3 py-1 text-[11px] font-semibold text-white">{t('New')}</span>}
              {isBestseller && <span className="rounded-full bg-[#111114] px-3 py-1 text-[11px] font-semibold text-white">{t('Best seller')}</span>}
            </div>
          </div>

          {/* Right: the buying panel */}
          <div className="p-7 md:p-10 flex flex-col justify-center">
            <div>
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <p className="text-[13px] text-[#6b6b73]"><bdi>{brandName || 'Naya Lumière Cosmetics'}</bdi></p>
                {brandName && /gern[eé]t/i.test(brandName) && (
                  <MadeInFranceBadge variant="light" />
                )}
                {brandName && /naya\s*lumi[eè]?re?\s*perfumes?/i.test(brandName) && (
                  <MadeInUAEBadge variant="light" />
                )}
              </div>
              <h2 className={`${headingFont} text-[22px] md:text-[28px] font-medium uppercase leading-[1.15] text-[#111114] mb-4`}><bdi>{name}</bdi></h2>

              <div className="flex items-baseline gap-3 mb-5 pb-5 border-b border-[#ececec]">
                <span className="text-[22px] font-semibold text-[#111114]">{formatAED(price)}</span>
                {showComparePrice && <span className="text-[15px] line-through text-[#6b6b73]">{formatAED(originalPrice)}</span>}
              </div>

              {description && (
                <p className="text-[14px] leading-relaxed text-[#4a4a52] mb-6 line-clamp-4" dir="auto">
                  {String(description).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}
                </p>
              )}

              <ul className="flex flex-wrap gap-x-6 gap-y-2 mb-6 text-[13px] text-[#4a4a52]">
                <li className="flex items-center gap-2"><Truck size={16} strokeWidth={1.6} className="text-[#111114]" aria-hidden="true" />{t('Free shipping on {n}+ items', { n: FREE_SHIPPING_FROM })}</li>
                <li className="flex items-center gap-2"><ShieldCheck size={16} strokeWidth={1.6} className="text-[#111114]" aria-hidden="true" />{t('100% authentic')}</li>
              </ul>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center rounded-full border border-[#d9d9de]">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label={t('Decrease quantity')} className="w-11 h-12 flex items-center justify-center text-[#111114]"><Minus size={15} /></button>
                  <span className="w-8 text-center text-[14px] font-semibold text-[#111114]">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} aria-label={t('Increase quantity')} className="w-11 h-12 flex items-center justify-center text-[#111114]"><Plus size={15} /></button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={!canBuy}
                  className="flex-1 h-12 rounded-full bg-[#111114] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2a2a31] disabled:bg-[#c9c9cf]"
                >
                  {addedToCart ? (
                    <span className="flex items-center justify-center gap-2"><Check size={16} /> {t('Added')}</span>
                  ) : (
                    `${preorderOnly ? t('Pre-order') : t('Add to bag')} · ${formatAED(Math.round(price * quantity * 100) / 100)}`
                  )}
                </button>
              </div>

              <Link
                href={productUrl}
                onClick={() => setIsQuickViewOpen(false)}
                className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#111114] underline underline-offset-4"
              >
                {t('View full details')}
                <ArrowRight size={14} className="flip-rtl" />
              </Link>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ProductCard;
