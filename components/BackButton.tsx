import React from "react";
import { TouchableOpacity, StyleSheet, ViewStyle } from "react-native";
import { useRouter } from "expo-router";
import { CaretLeft } from "phosphor-react-native";
import { colors, radius } from "../constants/theme";
import { scale, verticalScale } from "../utils/styling";

interface BackButtonProps {
  style?: ViewStyle;
  iconColor?: string;
  iconSize?: number;
}

const BackButton: React.FC<BackButtonProps> = ({
  style,
  iconColor = colors.white,
  iconSize = 24,
}) => {
  const router = useRouter();

  return (
    <TouchableOpacity
      onPress={() => router.back()}
      activeOpacity={0.7}
      style={[styles.button, style]}
    >
      <CaretLeft size={verticalScale(iconSize)} color={iconColor} weight="bold" />
    </TouchableOpacity>
  );
};

export default BackButton;

const styles = StyleSheet.create({
  button: {
    width: scale(40),
    height: scale(40),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: colors.neutral600,
  },
});
