export const colors = {
  // Primary colors
  primary: "#22C55E", // Green
  primaryLight: "#4ADE80",
  primaryDark: "#16A34A",

  // Secondary colors
  secondary: "#3B82F6", // Blue
  secondaryLight: "#60A5FA",
  secondaryDark: "#2563EB",

  // Accent colors
  rose: "#F43F5E",
  roseLight: "#FB7185",
  roseDark: "#E11D48",

  orange: "#F97316",
  orangeLight: "#FB923C",
  orangeDark: "#EA580C",

  purple: "#A855F7",
  purpleLight: "#C084FC",
  purpleDark: "#9333EA",

  cyan: "#06B6D4",
  cyanLight: "#22D3EE",
  cyanDark: "#0891B2",

  yellow: "#FACC15",
  yellowLight: "#FDE047",
  yellowDark: "#EAB308",

  pink: "#EC4899",
  pinkLight: "#F472B6",
  pinkDark: "#DB2777",

  teal: "#14B8A6",
  tealLight: "#2DD4BF",
  tealDark: "#0D9488",

  indigo: "#6366F1",
  indigoLight: "#818CF8",
  indigoDark: "#4F46E5",

  // Neutral colors
  neutral50: "#FAFAFA",
  neutral100: "#F5F5F5",
  neutral200: "#E5E5E5",
  neutral300: "#D4D4D4",
  neutral400: "#A3A3A3",
  neutral500: "#737373",
  neutral600: "#525252",
  neutral700: "#404040",
  neutral800: "#262626",
  neutral900: "#171717",

  // Background
  background: "#171717",
  surface: "#262626",
  surfaceLight: "#404040",

  // Text
  text: "#FFFFFF",
  textLight: "#A3A3A3",
  textDark: "#171717",

  // Semantic colors
  success: "#22C55E",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",

  // Others
  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
};

export const spacing = {
  // Horizontal spacing (padding/margin X)
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 40,
  "3xl": 48,

  // Screen padding
  screenPaddingX: 16,
  screenPaddingY: 24,
};

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  full: 9999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
};

export const fontWeight = {
  normal: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
  extrabold: "800" as const,
};

const theme = {
  colors,
  spacing,
  radius,
  fontSize,
  fontWeight,
};

export default theme;