"use client";
// Shared full-bleed hero carousel — used for both admin-managed promo banners
// (BannerHero) and the trending-product fallback (Carousel) so the two no
// longer maintain near-identical copies of the same Embla/scrim/CTA markup.
//
// Two visual modes:
// - full-bleed (default): admin banners are real wide marketing images, so
//   they're shown edge-to-edge with a scrim + centered text, as before.
// - spotlight: the trending-product fallback has no purpose-shot banner
//   image — blowing up an arbitrary square product photo to fill an 80vh
//   wide hero crops it badly. Instead the product floats in a framed white
//   card over a branded gradient, which looks intentional for any image.

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Box, Typography, Button } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { BRAND } from "@/theme";
import "./Components.css";

// slide: { id, image, alt, title, subtitle, href, external, ctaLabel }
export default function HeroCarousel({ slides = [], autoplayDelay = 4000, spotlight = false }) {
  // Keep one autoplay instance for the lifetime of the carousel. Recreating the
  // plugin on every selected-index render can repeatedly re-initialise Embla.
  const autoplay = useRef(
    Autoplay({ delay: autoplayDelay, stopOnInteraction: false })
  );
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: slides.length > 1 }, [
    autoplay.current,
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (emblaApi) setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  if (!slides.length) return null;

  return (
    <Box
      className={spotlight ? "embla embla--spotlight" : "embla"}
      ref={emblaRef}
      sx={{ overflow: "hidden" }}
    >
      <div className="embla__container">
        {slides.map((slide) => {
          const cta = slide.href && (slide.external ? (
            <Button
              component="a"
              href={slide.href}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              color="primary"
              endIcon={<ArrowForwardIcon />}
              sx={{ mt: spotlight ? 0 : 2 }}
            >
              {slide.ctaLabel || "Shop Now"}
            </Button>
          ) : (
            <Button
              component={Link}
              href={slide.href}
              variant="contained"
              color="primary"
              endIcon={<ArrowForwardIcon />}
              sx={{ mt: spotlight ? 0 : 2 }}
            >
              {slide.ctaLabel || "Shop Now"}
            </Button>
          ));

          const body = spotlight ? (
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: "center",
                justifyContent: "center",
                gap: { xs: 2, md: 6 },
                px: { xs: 3, md: 8 },
                py: { xs: 3, md: 0 },
                background: `linear-gradient(135deg, ${BRAND.charcoal} 0%, ${BRAND.charcoalSoft} 100%)`,
                color: "#fff",
              }}
            >
              <Box
                sx={{
                  order: { xs: 2, md: 1 },
                  textAlign: { xs: "center", md: "left" },
                  flex: 1,
                  maxWidth: 460,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: { xs: "center", md: "flex-start" },
                  gap: 1.25,
                }}
              >
                {slide.title && (
                  <Typography
                    variant="h1"
                    component="h2"
                    sx={{ fontWeight: 800, fontSize: { xs: "1.4rem", md: "2.25rem" }, lineHeight: 1.15 }}
                  >
                    {slide.title}
                  </Typography>
                )}
                {slide.subtitle && (
                  <Typography sx={{ color: "rgba(255,255,255,0.78)" }}>{slide.subtitle}</Typography>
                )}
                {cta}
              </Box>
              <Box
                sx={{
                  order: { xs: 1, md: 2 },
                  position: "relative",
                  width: { xs: 150, sm: 190, md: 230 },
                  height: { xs: 150, sm: 190, md: 230 },
                  flexShrink: 0,
                  bgcolor: "#fff",
                  borderRadius: "20px",
                  boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
                  p: 2,
                }}
              >
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  sizes="230px"
                  priority
                  style={{ objectFit: "contain" }}
                />
              </Box>
            </Box>
          ) : (
            <Box className="embla-product-card">
              <Box className="embla-image-container">
                <Image
                  src={slide.image}
                  fill
                  priority
                  sizes="100vw"
                  alt={slide.alt}
                />
              </Box>
              <Box className="embla-details-overlay">
                {slide.eyebrow && <span className="hero-eyebrow">{slide.eyebrow}</span>}
                {slide.title && (
                  <Typography
                    variant="h1"
                    component="h2"
                    className="embla-product-title"
                    sx={{
                      mb: 1.5,
                      fontWeight: 800,
                      fontSize: {
                        xs: "clamp(2.35rem, 11vw, 3.5rem)",
                        sm: "clamp(3rem, 7vw, 4.5rem)",
                        md: "clamp(3.5rem, 5.5vw, 5.5rem)",
                      },
                    }}
                  >
                    {slide.title}
                  </Typography>
                )}
                {slide.subtitle && (
                  <Typography className="embla-product-title" sx={{ mb: 1 }}>
                    {slide.subtitle}
                  </Typography>
                )}
                {cta}
              </Box>
            </Box>
          );

          return (
            <div className="embla__slide" key={slide.id}>
              {body}
            </div>
          );
        })}
      </div>
      {slides.length > 1 && (
        <div className="hero-dots" aria-label="Hero slides">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={index === selectedIndex ? "hero-dot hero-dot--active" : "hero-dot"}
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === selectedIndex ? "true" : undefined}
            />
          ))}
        </div>
      )}
    </Box>
  );
}
