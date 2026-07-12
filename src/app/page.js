// Homepage — a Server Component. Product/category data is fetched on the
// server and passed into the (client) carousels/sliders, so product names
// and links are in the initial HTML for SEO, and each query runs once
// instead of being fetched separately by every component in the browser.

import { EmblaCarousel } from "@/components/Carousel";
import BannerHero from "@/components/BannerHero";
import Categories from "@/components/Categories";
import Bestseller from "@/components/Bestseller";
import ImageSlider from "@/components/ImageSlider";
import Trending from "@/components/Trending";
import IntroOverlay from "@/components/IntroOverlay";
import Reveal from "@/components/Reveal";
import {
  getProductsByCategory,
  getPopularProducts,
  getAllProducts,
} from "@/lib/products";
import { getActiveBanners } from "@/lib/banners";
import { getCategories } from "@/lib/categories";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zentlify.com";

export const metadata = {
  title: {
    absolute: "Zentlify — Trending & Best-Selling Picks on Amazon",
  },
  description:
    "Hand-picked trending and best-selling products across tech, home, pets, cars and more — curated daily with direct links to buy on Amazon.",
  alternates: { canonical: "/" },
};

// Pairs each browse category with one real representative product image
// (instead of the old hardcoded Board/Cars/Dogs/Home placeholders).
function buildCategoryShowcase(categories, allProducts) {
  return categories
    .map((name) => {
      const match = allProducts.find((p) => p.image && p.categories?.includes(name));
      return match ? { name, image: match.image } : null;
    })
    .filter(Boolean);
}

export default async function Home() {
  const [banners, trending, popular, categories, allProducts] = await Promise.all([
    getActiveBanners(),
    getProductsByCategory("Trending"),
    getPopularProducts(10),
    getCategories(),
    getAllProducts(),
  ]);

  const categoryShowcase = buildCategoryShowcase(categories, allProducts);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "Zentlify",
        url: siteUrl,
        logo: `${siteUrl}/logo.jpg`,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Zentlify",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <IntroOverlay />
      {banners.length > 0 ? (
        <BannerHero banners={banners} />
      ) : (
        <EmblaCarousel />
      )}
      <Categories />
      <Reveal>
        <ImageSlider products={trending} />
      </Reveal>
      <Reveal>
        <Trending categories={categoryShowcase} />
      </Reveal>
      <Reveal>
        <Bestseller products={popular} />
      </Reveal>
    </>
  );
}
