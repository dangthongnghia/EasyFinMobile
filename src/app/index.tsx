import { StatusBar } from "expo-status-bar";
import { StyleSheet, View, Dimensions } from "react-native";
import React, { useEffect } from "react";
import { useRouter } from "expo-router";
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
import { Wallet, ChartLineUp, PiggyBank, Sparkle } from "phosphor-react-native";
import { colors } from "../../constants/theme";

const { width, height } = Dimensions.get("window");

const Index = () => {
  const router = useRouter();

  // Animation values
  const logoScale = useSharedValue(0);
  const logoRotate = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(30);
  const subtitleOpacity = useSharedValue(0);
  const iconsOpacity = useSharedValue(0);
  const iconsScale = useSharedValue(0.5);
  const progressWidth = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    // Logo animation
    logoScale.value = withSpring(1, { damping: 8, stiffness: 100 });
    logoRotate.value = withSequence(
      withTiming(10, { duration: 200 }),
      withSpring(0, { damping: 5 })
    );

    // Glow effect
    glowOpacity.value = withDelay(
      300,
      withSequence(
        withTiming(1, { duration: 800 }),
        withTiming(0.5, { duration: 800 }),
        withTiming(1, { duration: 800 })
      )
    );

    // Title animation
    titleOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    titleTranslateY.value = withDelay(
      400,
      withSpring(0, { damping: 12, stiffness: 100 })
    );

    // Subtitle animation
    subtitleOpacity.value = withDelay(700, withTiming(1, { duration: 600 }));

    // Floating icons animation
    iconsOpacity.value = withDelay(900, withTiming(1, { duration: 500 }));
    iconsScale.value = withDelay(900, withSpring(1, { damping: 10 }));

    // Progress bar animation
    progressWidth.value = withDelay(
      500,
      withTiming(1, { duration: 2000, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
    );

    // Navigate after animation
    const timer = setTimeout(() => {
      router.replace("/(auth)/welcome");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // Animated styles
  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotate.value}deg` },
    ],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
  }));

  const iconsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: iconsOpacity.value,
    transform: [{ scale: iconsScale.value }],
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.primaryDark, "#065F46", colors.primaryDark]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Background decorative elements */}
      <View style={styles.decorativeContainer}>
        <Animated.View style={[styles.glowCircle, glowAnimatedStyle]} />
        <View style={styles.gridPattern} />
      </View>

      {/* Floating Icons */}
      <Animated.View style={[styles.floatingIcons, iconsAnimatedStyle]}>
        <View style={[styles.floatingIcon, styles.iconTopLeft]}>
          <ChartLineUp size={28} color={colors.primary} weight="duotone" />
        </View>
        <View style={[styles.floatingIcon, styles.iconTopRight]}>
          <Sparkle size={24} color={colors.secondary} weight="fill" />
        </View>
        <View style={[styles.floatingIcon, styles.iconBottomLeft]}>
          <PiggyBank size={26} color={colors.rose} weight="duotone" />
        </View>
        <View style={[styles.floatingIcon, styles.iconBottomRight]}>
          <Wallet size={24} color={colors.orange} weight="duotone" />
        </View>
      </Animated.View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Logo */}
        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <LinearGradient
            colors={[colors.primaryDark, colors.primary]}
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
        <Animated.Text style={[styles.title, titleAnimatedStyle]}>
          Easy<Animated.Text style={styles.titleHighlight}>Fin</Animated.Text>
        </Animated.Text>

        {/* Subtitle */}
        <Animated.Text style={[styles.subtitle, subtitleAnimatedStyle]}>
          Quản lý tài chính thông minh
        </Animated.Text>

        {/* Tagline */}
        <Animated.View style={[styles.taglineContainer, subtitleAnimatedStyle]}>
          <View style={styles.taglineDot} />
          <Animated.Text style={styles.tagline}>
            Tiết kiệm • Đầu tư • Tự do tài chính
          </Animated.Text>
          <View style={styles.taglineDot} />
        </Animated.View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <Animated.View style={[styles.progressBar, progressAnimatedStyle]}>
            <LinearGradient
              colors={[colors.primaryLight, colors.white]}
              style={styles.progressGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </Animated.View>
        </View>
        <Animated.Text style={[styles.loadingText, subtitleAnimatedStyle]}>
          Đang khởi động...
        </Animated.Text>
      </View>

      <StatusBar style="light" />
    </View>
  );
};

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryDark,
  },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  decorativeContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  glowCircle: {
    position: "absolute",
    top: height * 0.25,
    left: width * 0.5 - 150,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.primary,
    opacity: 0.15,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 100,
  },
  gridPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.03,
  },
  floatingIcons: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingIcon: {
    position: "absolute",
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  iconTopLeft: {
    top: height * 0.15,
    left: width * 0.1,
  },
  iconTopRight: {
    top: height * 0.2,
    right: width * 0.12,
  },
  iconBottomLeft: {
    bottom: height * 0.25,
    left: width * 0.15,
  },
  iconBottomRight: {
    bottom: height * 0.3,
    right: width * 0.1,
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
    borderColor: "rgba(0, 200, 150, 0.3)",
  },
  logoRingOuter: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: "rgba(0, 200, 150, 0.15)",
  },
  title: {
    fontSize: 48,
    fontWeight: "800",
    color: colors.white,
    letterSpacing: -1,
    marginBottom: 8,
  },
  titleHighlight: {
    color: colors.primary,
  },
  subtitle: {
    fontSize: 18,
    color: colors.neutral300,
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
  progressContainer: {
    position: "absolute",
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 60,
  },
  progressBackground: {
    width: "100%",
    height: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressGradient: {
    flex: 1,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 13,
    color: colors.neutral500,
    fontWeight: "400",
  },
});