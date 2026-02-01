import React from "react";
import { View, StyleSheet, Platform, StatusBar } from "react-native";
import { colors, spacing } from "../constants/theme";
import { verticalScale } from "../utils/styling";

interface ModalWrapperProps {
  children: React.ReactNode;
  style?: object;
  backgroundColor?: string;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  children,
  style,
  backgroundColor = colors.neutral900,
}) => {
  // Xử lý padding động tùy theo hệ điều hành
  // iOS cần khoảng cách lớn hơn do tai thỏ và home indicator
  // Android: padding = 0 để giao diện đồng nhất
  const paddingTop = Platform.OS === "ios" ? verticalScale(50) : 0;
  const paddingBottom = Platform.OS === "ios" ? verticalScale(30) : 0;
  const paddingHorizontal = Platform.OS === "ios" ? spacing.lg : spacing.md;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor,
          paddingTop,
          paddingBottom,
          paddingHorizontal,
        },
        style,
      ]}
    >
      <StatusBar barStyle="light-content" />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ModalWrapper;
