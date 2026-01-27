import { Dimensions, Platform, View, StyleSheet } from "react-native";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { ScreenWrapperProps } from "../types";
import { colors } from "../constants/theme";
import { verticalScale } from "../utils/styling";

const { height } = Dimensions.get("window");

const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  style,
  bg = colors.background,
}) => {
  // iOS: 6% của chiều cao màn hình, Android: 50px cố định
  const paddingTop = Platform.OS === "ios" ? height * 0.06 : verticalScale(50);

  return (
    <View
      style={[
        styles.container,
        { paddingTop, backgroundColor: bg },
        style,
      ]}
    >
      <StatusBar style="light" />
      {children}
    </View>
  );
};

export default ScreenWrapper;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
