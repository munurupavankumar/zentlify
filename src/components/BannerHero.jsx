"use client";
// Homepage promo-banner carousel (admin-managed). Used when banners exist;
// otherwise the home page falls back to the trending product carousel.

import HeroCarousel from "@/components/HeroCarousel";

export default function BannerHero({ banners = [] }) {
  const slides = banners.map((b) => ({
    id: b.id,
    image: b.image,
    alt: b.headline || "Promotion",
    title: b.headline,
    subtitle: b.subtext,
    href: b.link || null,
    external: Boolean(b.link) && !b.link.startsWith("/"),
    ctaLabel: "Shop Now",
  }));

  return <HeroCarousel slides={slides} autoplayDelay={4000} />;
}
