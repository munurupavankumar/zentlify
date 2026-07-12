"use client";
import { createTheme } from "@mui/material/styles";

// Zentlify brand theme — "Charcoal & Amber".
// Charcoal #1e1e1e for chrome/text, Amazon-amber #FF9900 as the accent/CTA.
export const BRAND = {
  charcoal: "#1e1e1e",
  charcoalSoft: "#2a2a2a",
  amber: "#FF9900",
  amberDark: "#e08600",
  cream: "#FAFAF8",
  // Neutral gray ramp — replaces the ad hoc grays previously hardcoded
  // per-component (#f9f9f9, #f4f4f4, #777, #5f5f5f, #444, etc.).
  gray50: "#fafafa",
  gray100: "#f4f4f4",
  gray200: "#eeeeee",
  gray300: "#e3e3e3",
  gray400: "#cccccc",
  gray500: "#aaaaaa",
  gray600: "#777777",
  gray700: "#5f5f5f",
  gray800: "#444444",
  gray900: "#2a2a2a", // same value as charcoalSoft
};

// Shared elevation + radius tokens so cards/hero/tiles converge on one
// system instead of mixing MUI elevation ints and raw box-shadow strings.
export const ELEVATION = {
  card: "0 2px 8px rgba(30,30,30,0.08)",
  cardHover: "0 8px 20px rgba(30,30,30,0.14)",
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: BRAND.amber,
      dark: BRAND.amberDark,
      contrastText: BRAND.charcoal, // dark text on amber for readability
    },
    secondary: {
      main: BRAND.charcoal,
      contrastText: "#ffffff",
    },
    background: {
      default: BRAND.cream,
      paper: "#ffffff",
    },
    text: {
      primary: BRAND.charcoal,
      secondary: "#5f5f5f",
    },
  },
  shape: { borderRadius: RADIUS.md },
  typography: {
    fontFamily:
      'var(--font-poppins), system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 700 },
    button: { fontWeight: 700, textTransform: "none" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: RADIUS.sm },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: RADIUS.md },
      },
    },
  },
});

export default theme;
