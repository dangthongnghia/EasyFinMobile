import React from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Header from "../../../components/Header";
import Typo from "../../../components/Typo";
import { colors, spacing, radius } from "../../../constants/theme";
import { verticalScale, scale } from "../../../utils/styling";
import {
  User,
  Gear,
  ShieldCheck,
  SignOut,
  CaretRight,
  PencilSimpleLine,
} from "phosphor-react-native";
import { useAuth } from "../../../context/authContext";
import { getProfileImage } from "../../../services/imageService";

// Định nghĩa interface cho account option
interface AccountOption {
  title: string;
  icon: React.ReactNode;
  bgColor: string;
  routeName?: string;
  onPress?: () => void;
}

const Profile = () => {
  const router = useRouter();
  const { user, logout } = useAuth();

  // Lấy nguồn ảnh avatar
  const imageSource = getProfileImage(user?.image);

  const handleLogout = () => {
    Alert.alert(
      "Đăng xuất",
      "Bạn có chắc chắn muốn đăng xuất?",
      [
        {
          text: "Hủy",
          style: "cancel",
        },
        {
          text: "Đăng xuất",
          style: "destructive",
          onPress: async () => {
            const result = await logout();
            if (!result.success) {
              Alert.alert("Lỗi", result.error || "Đăng xuất thất bại");
            }
          },
        },
      ]
    );
  };

  // Danh sách tùy chọn tài khoản
  const accountOptions: AccountOption[] = [
    {
      title: "Chỉnh sửa hồ sơ",
      icon: <PencilSimpleLine size={22} color={colors.white} weight="fill" />,
      bgColor: "#6366F1", // Indigo
      routeName: "/(modals)/profileModal",
    },
    {
      title: "Cài đặt",
      icon: <Gear size={22} color={colors.white} weight="fill" />,
      bgColor: "#8B5CF6", // Violet
      routeName: undefined,
    },
    {
      title: "Chính sách bảo mật",
      icon: <ShieldCheck size={22} color={colors.white} weight="fill" />,
      bgColor: "#06B6D4", // Cyan
      routeName: undefined,
    },
    {
      title: "Đăng xuất",
      icon: <SignOut size={22} color={colors.white} weight="fill" />,
      bgColor: colors.error,
      onPress: handleLogout,
    },
  ];

  // Xử lý khi nhấn vào option
  const handleOptionPress = (option: AccountOption) => {
    if (option.onPress) {
      option.onPress();
    } else if (option.routeName) {
      router.push(option.routeName as any);
    }
  };

  return (
    <ScreenWrapper>
      {/* Header */}
      <Header title="Cá nhân" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Info Section */}
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={styles.profileSection}
        >
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <Image
              source={imageSource}
              style={styles.avatar}
              contentFit="cover"
              transition={200}
            />
          </View>

          {/* User Info */}
          <Typo size={22} fontWeight="700" color={colors.text}>
            {user?.name || "Người dùng"}
          </Typo>
          <Typo size={14} color={colors.neutral400}>
            {user?.email || "email@example.com"}
          </Typo>
        </Animated.View>

        {/* Account Options */}
        <View style={styles.optionsSection}>
          <Typo
            size={14}
            fontWeight="600"
            color={colors.neutral500}
            style={styles.sectionTitle}
          >
            TÀI KHOẢN
          </Typo>

          {accountOptions.map((option, index) => (
            <Animated.View
              key={index}
              entering={FadeInDown.delay(200 + index * 80).springify()}
            >
              <TouchableOpacity
                style={styles.optionItem}
                onPress={() => handleOptionPress(option)}
                activeOpacity={0.7}
              >
                <View style={styles.optionLeft}>
                  {/* Icon với background màu */}
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: option.bgColor },
                    ]}
                  >
                    {option.icon}
                  </View>
                  <Typo size={16} color={colors.text}>
                    {option.title}
                  </Typo>
                </View>
                <CaretRight size={20} color={colors.neutral500} />
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        {/* Version */}
        <Typo
          size={12}
          color={colors.neutral500}
          textAlign="center"
          style={styles.version}
        >
          EasyFin v1.0.2
        </Typo>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: verticalScale(100),
  },
  profileSection: {
    alignItems: "center",
    paddingVertical: verticalScale(20),
    marginBottom: spacing.lg,
  },
  avatarContainer: {
    marginBottom: spacing.md,
  },
  avatar: {
    width: scale(100),
    height: scale(100),
    borderRadius: scale(50),
    backgroundColor: colors.neutral200,
  },
  optionsSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    marginLeft: spacing.xs,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  version: {
    marginTop: spacing.xl,
    paddingBottom: verticalScale(20),
  },
});

export default Profile;
