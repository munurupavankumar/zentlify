"use client";
// Fades + rises a section into view on scroll, once. Same primitive
// (react-intersection-observer) already used on the About page.

import { useInView } from "react-intersection-observer";
import { Box } from "@mui/material";

export default function Reveal({ children }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.12 });

  return (
    <Box
      ref={ref}
      sx={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 0.6s ease, transform 0.6s ease",
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
          transform: "none",
          opacity: 1,
        },
      }}
    >
      {children}
    </Box>
  );
}
