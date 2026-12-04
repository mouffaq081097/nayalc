import React from 'react';
import { HeroSection } from './components/HeroSection';
import { FreeShippingNote } from './components/home/FreeShippingNote';
import { CampaignBanner } from './components/home/CampaignBanner';
import { BestSellers, BrandProducts, BuyAgainShelf, RecentlyViewedShelf } from './components/home/HomeShelves';
import { FeatureBanner, BrandPhotoBanner } from './components/home/FeatureBanner';
import { ComingSoonFragrances } from './components/home/ComingSoonFragrances';
import { ShopByConcern } from './components/home/ShopByConcern';
import { CategoryStrip } from './components/home/CategoryStrip';
import { JournalSection } from './components/JournalSection';
import { StoryVideos } from './components/home/StoryVideos';
import { SocialFeed } from './components/SocialFeed';
import { ServiceFacts } from './components/home/ServiceFacts';
import { CustomerReviews } from './components/home/CustomerReviews';
import { RitualSection } from './components/home/RitualSection';
import db from '@/lib/db';
import { getActiveCampaign } from '@/lib/campaigns';
import { getReviewHighlights, MIN_REVIEW_HIGHLIGHTS } from '@/lib/reviewHighlights';

// Rebuilt at most every 10 minutes (each rebuild wakes the database), and at once
// when hero slides or campaigns are saved (refreshHomepage). A scheduled campaign
// starts within 10 minutes without a deploy; the banner hides itself when it ends.
export const revalidate = 600;

async function getHeroSlides() {
    try {
        const { rows } = await db.query('SELECT * FROM hero_slides WHERE is_active = true ORDER BY sort_order ASC, created_at DESC');
        return rows;
    } catch (error) {
        console.error('Error fetching hero slides:', error);
        return [];
    }
}

export default async function HomePage() {
    const [dbSlides, campaign, highlights] = await Promise.all([
        getHeroSlides(),
        getActiveCampaign(),
        getReviewHighlights().catch(() => []),
    ]);
    // Real reviews only appear once there are enough to fill the row
    const reviews = highlights.length >= MIN_REVIEW_HIGHLIGHTS ? highlights : [];

    return (
        // After Pitaka: the GERnétic range right after the hero (returning customers'
        // own rows first); the Zorah photo is followed by its products and the new
        // fragrance line is a "coming soon" band; the GERnétic banner leads into its buyable ritual. The
        // footer (Footer.js) closes with "Glow with Naya Lumière".
        <div className="flex flex-col bg-white min-h-screen">
            <HeroSection dbSlides={dbSlides} />

            {/* Collections at a glance, right under the hero */}
            <CategoryStrip />

            {/* Only with items in the bag */}
            <FreeShippingNote />

            {/* Delivery, returns and Tabby, before anyone opens a product */}
            <ServiceFacts />

            {/* Returning customers: their own products first (each row only when it applies) */}
            <BuyAgainShelf />
            <RecentlyViewedShelf />

            {/* GERnétic first: the brand's range straight after the hero */}
            <BrandProducts brand="gernetic" eyebrow="Made in France" title="Explore GERnétic skincare" cardVariant="gallery" />

            {/* Only while a campaign is live */}
            <CampaignBanner campaign={campaign} />

            <BestSellers />

            {/* Help choosing, then what customers say */}
            <ShopByConcern />
            <CustomerReviews reviews={reviews} />

            {/* GERnétic */}
            <FeatureBanner
                desktopSlot="gernetic_range_desktop"
                mobileSlot="gernetic_range_mobile"
                bg="#f5f1e8"
                mobileBg="#ececec"
                mobileTrimTop={0.22}
                eyebrow="GERnétic · Made in France"
                title="Care for every step of your ritual"
                text="Cleanse, treat, protect: the full GERnétic range, from the cleansing milk to the night cream."
                cta={{ label: 'Shop the range', href: '/brand/gernetic-international' }}
            />
            {/* The banner's three steps, each with a product, to add in one tap */}
            <RitualSection />

            {/* Naya Lumière's new fragrance line (Timashki, Osaima, Manar): coming soon */}
            <ComingSoonFragrances />

            {/* Zorah */}
            <BrandPhotoBanner
                brand="zorah"
                eyebrow="Plant-based skincare"
                title="Zorah Biocosmétiques"
                text="Argan-rich formulas for skin that wants gentle, natural care."
                ctaLabel="Shop Zorah"
            />
            <BrandProducts brand="zorah" />

            {/* Story band with two videos (Admin → Homepage images → Story videos); hidden until one is uploaded */}
            <StoryVideos
                title="The Naya ritual"
                text="Skincare from France and fragrance from the Emirates, chosen to become part of your every day."
                href="/journal"
            />

            <JournalSection />
            <SocialFeed />
        </div>
    );
}
