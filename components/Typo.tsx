import { Text, StyleSheet } from "react-native";
import React from "react";
import { TypoProps } from "../types";
import { colors } from "../constants/theme";
import { verticalScale } from "../utils/styling";

const Typo: React.FC<TypoProps> = ({
  size = 18,
  color = colors.text,
  fontWeight = "400",
  textAlign,
  children,
  style,
  ...textProps
}) => {
  return (
    <Text
      style={[
        {
          fontSize: verticalScale(size),
          color: color,
          fontWeight: fontWeight,
          textAlign: textAlign,
        },
        style,
      ]}
      {...textProps}
    >
      {children}
    </Text>
  );
};

export default Typo;

const styles = StyleSheet.create({});