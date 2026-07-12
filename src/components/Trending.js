"use client";
// "Shop by Category" — real, data-driven category tiles (replaces the old
// hardcoded Board/Cars/Dogs/Home grid). A horizontal Swiper row, same
// breakpoints as the product sliders so it scales identically with them
// (no more mismatched sizing at different viewport widths/zoom levels).
// White card + square image, matching the ProductCard family styling.

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import "./ImageSlider.css";
import Link from "next/link";
import Image from "next/image";
import { Box, Typography } from "@mui/material";
import SectionHeading from "@/components/SectionHeading";
import { BRAND, ELEVATION, RADIUS } from "@/theme";

export default function Trending({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <Box component="section" sx={{ py: { xs: 5, md: 8 }, bgcolor: BRAND.gray50 }}>
      <SectionHeading>Shop by Category</SectionHeading>
      <Swiper
        slidesPerView={2.2}
        spaceBetween={16}
        grabCursor
        freeMode
        breakpoints={{
          640: { slidesPerView: 3.5 },
          1024: { slidesPerView: 5.5 },
          1400: { slidesPerView: 6.5 },
        }}
        className="mySwiper"
        style={{ padding: "0 16px 4px" }}
      >
        {categories.map((category) => (
          <SwiperSlide key={category.name} style={{ height: "auto" }}>
            <Box
              component={Link}
              href={`/products?category=${encodeURIComponent(category.name)}`}
              sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                textDecoration: "none",
                bgcolor: "#fff",
                borderRadius: `${RADIUS.md}px`,
                overflow: "hidden",
                border: `1.5px solid ${BRAND.charcoal}`,
                boxShadow: ELEVATION.card,
                transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: ELEVATION.cardHover,
                  borderColor: BRAND.amber,
                },
                "&:hover .category-avatar": { transform: "scale(1.08)" },
              }}
            >
              <Box sx={{ position: "relative", width: "100%", aspectRatio: "1 / 1", overflow: "hidden" }}>
                <Image
                  src={category.image}
                  alt={`Shop ${category.name} products`}
                  fill
                  sizes="(max-width: 600px) 40vw, 220px"
                  className="category-avatar"
                  style={{ objectFit: "cover", transition: "transform 0.4s ease" }}
                />
              </Box>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: "0.85rem", md: "0.95rem" },
                  color: BRAND.charcoal,
                  textAlign: "center",
                  py: 1.25,
                }}
              >
                {category.name}
              </Typography>
            </Box>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
}
