"use client";
import React from "react";
import Link from "next/link";
import { Box, Chip } from "@mui/material";
import { useCategories } from "@/lib/useCategories";
import { BRAND, ELEVATION } from "@/theme";

const Categories = () => {
  const categories = useCategories();
  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 1.25,
        justifyContent: "center",
        px: 2,
        py: { xs: 3, md: 4 },
        bgcolor: "#fff",
      }}
    >
      {categories.map((category) => (
        <Chip
          key={category}
          label={category}
          component={Link}
          href={`/products?category=${category}`}
          clickable
          sx={{
            fontWeight: 700,
            fontSize: "0.875rem",
            letterSpacing: "0.01em",
            height: 40,
            px: 1.25,
            bgcolor: "#fff",
            color: BRAND.charcoal,
            border: `1.5px solid ${BRAND.charcoal}`,
            boxShadow: ELEVATION.card,
            transition: "background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              bgcolor: BRAND.amber,
              borderColor: BRAND.amber,
              color: BRAND.charcoal,
              transform: "translateY(-2px)",
              boxShadow: ELEVATION.cardHover,
            },
          }}
        />
      ))}
    </Box>
  );
};

export default Categories;
