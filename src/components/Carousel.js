"use client";
import HeroCarousel from "@/components/HeroCarousel";

// Purpose-shot fallback artwork is used when no admin campaign is active.
// This prevents square catalog thumbnails from being stretched across the hero.
const CURATED_SLIDES = [
  {
    id: "curated-living",
    image: "/hero/curated-living.png",
    alt: "A warm interior with beautifully arranged everyday essentials",
    eyebrow: "CURATED FOR BETTER LIVING",
    title: "The good stuff, without the endless scroll.",
    subtitle: "Thoughtful finds for your home, your routine, and everything in between.",
    href: "/products",
    ctaLabel: "Explore our picks",
  },
  {
    id: "smart-essentials",
    image: "/hero/smart-essentials.png",
    alt: "Modern technology essentials in a warm charcoal studio",
    eyebrow: "SMARTER EVERYDAY",
    title: "Tech that earns its place in your life.",
    subtitle: "Useful, beautifully designed essentials selected to make every day feel easier.",
    href: "/products?category=Tech",
    ctaLabel: "Discover tech",
  },
  {
    id: "everyday-comfort",
    image: "/hero/everyday-comfort.png",
    alt: "A calm garden room with practical home and outdoor finds",
    eyebrow: "LIVE A LITTLE LIGHTER",
    title: "Small upgrades. Remarkably better days.",
    subtitle: "Explore practical favorites that bring more ease, comfort, and calm to your space.",
    href: "/products",
    ctaLabel: "Shop the edit",
  },
];

export function EmblaCarousel() {
  return <HeroCarousel slides={CURATED_SLIDES} autoplayDelay={6000} />;
}
