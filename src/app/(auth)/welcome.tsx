import { StyleSheet, View, Image, TouchableOpacity } from "react-native";
import React from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import { useRouter } from "expo-router";
import { colors } from "../../../constants/theme";
import { Wallet, ChartLineUp, PiggyBank, Sparkle } from "phosphor-react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withSequence,
  Easing,
  interpolate,
} from "react-native-reanimated";
const Welcome = () => {
  const router = useRouter();

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Center Section - Logo & Text */}
        <View style={styles.content}>
          {/* Logo */}
          <Animated.View style={[styles.logoContainer]}>
            <LinearGradient
              colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
              style={styles.logoGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Wallet size={50} color={colors.white} weight="fill" />
            </LinearGradient>
            <View style={styles.logoRing} />
            <View style={styles.logoRingOuter} />
          </Animated.View>

          {/* Title */}
          <Animated.Text style={[styles.title,]}>
            Easy<Animated.Text style={styles.titleHighlight}>Fin</Animated.Text>
          </Animated.Text>

          {/* Subtitle */}
          <Animated.Text style={[styles.subtitle,]}>
            Quản lý tài chính thông minh
          </Animated.Text>

          {/* Tagline */}
          <Animated.View style={[styles.taglineContainer,]}>
            <View style={styles.taglineDot} />
            <Animated.Text style={styles.tagline}>
              Tiết kiệm • Đầu tư • Tự do tài chính
            </Animated.Text>
            <View style={styles.taglineDot} />
          </Animated.View>
        </View>

        {/* Button Section */}
        <View style={styles.buttonSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/(auth)/register")}
          >
            <Typo size={16} fontWeight="600" color="#FFFFFF">
              Bắt đầu ngay
            </Typo>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/(auth)/login")}
          >
            <Typo size={16} fontWeight="600" color={colors.text}>
              Đã có tài khoản? Đăng nhập
            </Typo>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Welcome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  centerSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
  },
  logoRing: {
    position: "absolute",
    width: 115,
    height: 115,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: "rgba(16, 185, 129, 0.3)",
  },
  logoRingOuter: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.15)",
  },
  title: {
    fontSize: 48,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -1,
    marginBottom: 8,
  },
  titleHighlight: {
    color: colors.primary,
  },
  subtitle: {
    fontSize: 18,
    color: colors.textLight,
    fontWeight: "500",
    marginBottom: 16,
  },
  taglineContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tagline: {
    fontSize: 13,
    color: colors.neutral400,
    fontWeight: "400",
    letterSpacing: 0.5,
  },
  taglineDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  buttonSection: {
    width: "100%",
    gap: 16,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.neutral200,
    backgroundColor: colors.white,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
});