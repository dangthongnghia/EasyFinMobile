import React from "react";
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from "react-native";
import { CustomButtonProps } from "../types";
import { colors, radius, spacing } from "../constants/theme";
import { verticalScale, scale } from "../utils/styling";
import Typo from "./Typo";
import Loading from "./Loading";

const Button: React.FC<CustomButtonProps> = ({
  onPress,
  title,
  loading = false,
  disabled = false,
  style,
  textStyle,
  variant = "primary",
  size = "md",
  children,
}) => {
  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case "primary":
        return {
          backgroundColor: colors.primary,
        };
      case "secondary":
        return {
          backgroundColor: colors.secondary,
        };
      case "outline":
        return {
          backgroundColor: colors.transparent,
          borderWidth: 1,
          borderColor: colors.neutral200,
        };
      case "ghost":
        return {
          backgroundColor: colors.transparent,
        };
      default:
        return {
          backgroundColor: colors.primary,
        };
    }
  };

  const getSizeStyle = (): ViewStyle => {
    switch (size) {
      case "sm":
        return {
          paddingVertical: verticalScale(8),
          paddingHorizontal: scale(16),
        };
      case "md":
        return {
          paddingVertical: verticalScale(14),
          paddingHorizontal: scale(24),
        };
      case "lg":
        return {
          paddingVertical: verticalScale(18),
          paddingHorizontal: scale(32),
        };
      default:
        return {
          paddingVertical: verticalScale(14),
          paddingHorizontal: scale(24),
        };
    }
  };

  const getTextColor = (): string => {
    if (variant === "outline" || variant === "ghost") {
      return colors.text;
    }
    return colors.white;
  };

  const getFontSize = (): number => {
    switch (size) {
      case "sm":
        return 14;
      case "md":
        return 16;
      case "lg":
        return 18;
      default:
        return 16;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        styles.button,
        getVariantStyle(),
        getSizeStyle(),
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <Loading
          size="small"
          color={variant === "outline" || variant === "ghost" ? colors.primary : colors.white}
        />
      ) : children ? (
        children
      ) : (
        <Typo
          size={getFontSize()}
          fontWeight="600"
          color={getTextColor()}
          style={textStyle}
        >
          {title}
        </Typo>
      )}
    </TouchableOpacity>
  );
};

export default Button;

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    flexDirection: "row",
  },
  disabled: {
    opacity: 0.5,
  },
});
