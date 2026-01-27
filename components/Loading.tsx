import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { LoadingProps } from "../types";
import { colors } from "../constants/theme";

const Loading: React.FC<LoadingProps> = ({
  size = "large",
  color = colors.primary,
}) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
};

export default Loading;

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
});
