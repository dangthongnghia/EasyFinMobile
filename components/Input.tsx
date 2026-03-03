import React, { RefObject } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from "react-native";
import { colors, radius, spacing } from "../constants/theme";
import { verticalScale, scale } from "../utils/styling";

interface InputProps extends TextInputProps {
  icon?: React.ReactNode;
  inputRef?: RefObject<TextInput>;
  containerStyle?: ViewStyle;
}

const Input: React.FC<InputProps> = ({
  icon,
  inputRef,
  containerStyle,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize = "none",
  onChangeText,
  ...textInputProps
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <TextInput
        ref={inputRef}
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.neutral400}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onChangeText={onChangeText}
        {...textInputProps}
      />
    </View>
  );
};

export default Input;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.neutral200,
    paddingHorizontal: scale(spacing.md),
    height: verticalScale(54),
    gap: scale(12),
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    flex: 1,
    fontSize: verticalScale(16),
    color: colors.text,
    height: "100%",
  },
});
