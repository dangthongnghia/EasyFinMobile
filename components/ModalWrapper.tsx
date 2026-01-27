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
  const paddingTop = Platform.OS === "ios" ? verticalScale(50) : verticalScale(20);
  const paddingBottom = Platform.OS === "ios" ? verticalScale(30) : verticalScale(20);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor,
          paddingTop,
          paddingBottom,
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
    paddingHorizontal: spacing.lg,
  },
});

export default ModalWrapper;
