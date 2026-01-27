import { Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

// Guideline sizes are based on standard ~5" screen mobile device
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

/**
 * Scale theo chiều ngang (width)
 * Dùng cho: width, margin horizontal, padding horizontal
 */
export const scale = (size: number): number => {
  return (width / guidelineBaseWidth) * size;
};

/**
 * Scale theo chiều dọc (height)
 * Dùng cho: height, margin vertical, padding vertical, font size
 */
export const verticalScale = (size: number): number => {
  return (height / guidelineBaseHeight) * size;
};

/**
 * Scale vừa phải - dùng cho font size, line height
 * Factor mặc định là 0.5 (scale 50% của sự khác biệt)
 */
export const moderateScale = (size: number, factor: number = 0.5): number => {
  return size + (scale(size) - size) * factor;
};

/**
 * Scale vừa phải theo chiều dọc
 */
export const moderateVerticalScale = (size: number, factor: number = 0.5): number => {
  return size + (verticalScale(size) - size) * factor;
};

export const screenWidth = width;
export const screenHeight = height;
