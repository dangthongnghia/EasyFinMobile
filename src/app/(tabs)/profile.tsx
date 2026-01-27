import React from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import { colors, spacing } from "../../../constants/theme";
import { verticalScale } from "../../../utils/styling";
import {
  UserCircle,
  Gear,
  Bell,
  Shield,
  Question,
  SignOut,
  CaretRight,
} from "phosphor-react-native";
import { useAuth } from "../../../context/authContext";

const Profile = () => {
  const { user, logout } = useAuth();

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

  const menuItems = [
    {
      icon: <Gear size={22} color={colors.neutral400} />,
      title: "Cài đặt",
      onPress: () => {},
    },
    {
      icon: <Bell size={22} color={colors.neutral400} />,
      title: "Thông báo",
      onPress: () => {},
    },
    {
      icon: <Shield size={22} color={colors.neutral400} />,
      title: "Bảo mật",
      onPress: () => {},
    },
    {
      icon: <Question size={22} color={colors.neutral400} />,
      title: "Trợ giúp & Hỗ trợ",
      onPress: () => {},
    },
  ];

  return (
    <ScreenWrapper>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Typo size={24} fontWeight="700" color={colors.text}>
            Cá nhân
          </Typo>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <UserCircle size={70} color={colors.primary} weight="fill" />
          </View>
          <Typo size={20} fontWeight="700" color={colors.text}>
            {user?.name || "Người dùng"}
          </Typo>
          <Typo size={14} color={colors.neutral400}>
            {user?.email || "email@example.com"}
          </Typo>
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                {item.icon}
                <Typo size={16} color={colors.text} style={styles.menuTitle}>
                  {item.title}
                </Typo>
              </View>
              <CaretRight size={20} color={colors.neutral400} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.7}
        >
          <SignOut size={22} color={colors.error} />
          <Typo size={16} color={colors.error} style={styles.logoutText}>
            Đăng xuất
          </Typo>
        </TouchableOpacity>

        {/* Version */}
        <Typo
          size={12}
          color={colors.neutral400}
          textAlign="center"
          style={styles.version}
        >
          EasyFin v1.0.0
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
    padding: spacing.lg,
    paddingBottom: verticalScale(100),
  },
  header: {
    marginBottom: spacing.xl,
  },
  profileCard: {
    backgroundColor: colors.neutral800,
    borderRadius: 20,
    padding: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  avatar: {
    marginBottom: spacing.md,
  },
  menuContainer: {
    backgroundColor: colors.neutral800,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: spacing.xl,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral700,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuTitle: {
    marginLeft: spacing.md,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutText: {
    marginLeft: spacing.sm,
    fontWeight: "600",
  },
  version: {
    marginTop: spacing.xl,
  },
});

export default Profile;
