import { ReactNode } from "react";
import { TextStyle, ViewStyle, TextProps } from "react-native";

// ============ Screen Wrapper Types ============
export interface ScreenWrapperProps {
  children: ReactNode;
  style?: ViewStyle;
  bg?: string;
}

// ============ Typography Types ============
export interface TypoProps extends TextProps {
  size?: number;
  color?: string;
  fontWeight?: TextStyle["fontWeight"];
  children?: ReactNode;
  style?: TextStyle;
  textAlign?: "auto" | "left" | "right" | "center" | "justify";
}

// ============ Button Types ============
export interface CustomButtonProps {
  onPress?: () => void;
  title?: string;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  children?: ReactNode;
}

// ============ Loading Types ============
export interface LoadingProps {
  size?: "small" | "large";
  color?: string;
}

// ============ Input Types ============
export interface InputProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  icon?: ReactNode;
  error?: string;
  label?: string;
  containerStyle?: ViewStyle;
}

// ============ User Types ============
export interface User {
  id: string;
  email: string;
  fullName: string;
  avatar?: string;
  createdAt?: Date;
}

// ============ Transaction Types ============
export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  description?: string;
  date: Date;
  createdAt: Date;
}

// ============ Category Types ============
export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: "income" | "expense";
}

// ============ Wallet Types ============
export interface Wallet {
  id: string;
  userId: string;
  name: string;
  balance: number;
  currency: string;
  icon?: string;
  color?: string;
}

// ============ Navigation Types ============
export type RootStackParamList = {
  "(auth)/welcome": undefined;
  "(auth)/login": undefined;
  "(auth)/register": undefined;
  "(tabs)": undefined;
};
