// Consistent section heading with an amber underline accent. Driven by the
// theme's h2 variant (weight/font) so size/weight live in one place; callers
// no longer need to add their own top/bottom margin around it — vertical
// rhythm between homepage sections comes from each section's own padding.

import { Box, Typography } from "@mui/material";
import { BRAND, RADIUS } from "@/theme";

export default function SectionHeading({ children, align = "center" }) {
  return (
    <Box sx={{ textAlign: align, mb: { xs: 2.5, md: 3.5 } }}>
      <Typography
        variant="h2"
        component="h2"
        sx={{
          display: "inline-block",
          fontSize: { xs: "1.4rem", md: "1.75rem" },
          color: BRAND.charcoal,
        }}
      >
        {children}
        <Box
          sx={{
            width: 56,
            height: 4,
            bgcolor: BRAND.amber,
            borderRadius: `${RADIUS.pill}px`,
            mt: 1,
            mx: align === "center" ? "auto" : 0,
          }}
        />
      </Typography>
    </Box>
  );
}
