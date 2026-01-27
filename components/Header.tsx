import React from "react";
import { View, StyleSheet } from "react-native";
import Typo from "./Typo";
import BackButton from "./BackButton";
import { colors, spacing } from "../constants/theme";
import { verticalScale } from "../utils/styling";

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({
  title,
  showBackButton = false,
  leftIcon,
  rightIcon,
}) => {
  // Xác định có icon bên trái hay không để căn chỉnh title
  const hasLeftElement = showBackButton || leftIcon;

  return (
    <View style={styles.container}>
      {/* Left Section */}
      <View style={styles.leftSection}>
        {showBackButton && <BackButton />}
        {leftIcon && !showBackButton && leftIcon}
      </View>

      {/* Title - căn giữa hoặc điều chỉnh width */}
      <View
        style={[
          styles.titleContainer,
          { width: hasLeftElement || rightIcon ? "70%" : "100%" },
        ]}
      >
        <Typo
          size={20}
          fontWeight="600"
          color={colors.text}
          textAlign={hasLeftElement ? "center" : "left"}
        >
          {title}
        </Typo>
      </View>

      {/* Right Section */}
      <View style={styles.rightSection}>{rightIcon && rightIcon}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: verticalScale(12),
  },
  leftSection: {
    width: 40,
    alignItems: "flex-start",
  },
  titleContainer: {
    flex: 1,
  },
  rightSection: {
    width: 40,
    alignItems: "flex-end",
  },
});

export default Header;
