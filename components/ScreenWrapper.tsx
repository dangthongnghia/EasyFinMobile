import { Dimensions, Platform, View, StyleSheet } from "react-native";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { ScreenWrapperProps } from "../types";
import { colors } from "../constants/theme";

const { height: screenHeight } = Dimensions.get("window");

const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  style,
  bg = colors.neutral900,
}) => {
  // Tính toán paddingTop dựa trên platform
  let paddingTop = Platform.OS === "ios" 
    ? screenHeight * 0.06  // iOS: 6% chiều cao màn hình
    : 20;                   // Android: 20px

  return (
    <View
      style={[
        {
          flex: 1,
          paddingTop,
          backgroundColor: bg,
        },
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