// components/WalletListItem.tsx
// Component hiển thị từng item ví trong danh sách

import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Wallet as WalletIcon } from "phosphor-react-native";

import Typo from "./Typo";
import { colors, spacing, radius } from "../constants/theme";
import { scale, verticalScale } from "../utils/styling";
import { WalletType, formatCurrency } from "../services/walletService";

interface WalletListItemProps {
  item: WalletType;
  index: number;
  onPress?: (wallet: WalletType) => void;
}

const WalletListItem: React.FC<WalletListItemProps> = ({
  item,
  index,
  onPress,
}) => {
  // Animation delay tăng dần theo index
  const animationDelay = index * 80;

  return (
    <Animated.View
      entering={FadeInDown.delay(animationDelay).springify().damping(14)}
    >
      <TouchableOpacity
        style={styles.container}
        activeOpacity={0.7}
        onPress={() => onPress?.(item)}
      >
        {/* Icon/Ảnh ví */}
        <View style={styles.iconContainer}>
          {item.image ? (
            <Image
              source={{ uri: item.image }}
              style={styles.image}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <WalletIcon
              size={scale(28)}
              color={colors.primary}
              weight="duotone"
            />
          )}
        </View>

        {/* Thông tin ví */}
        <View style={styles.infoContainer}>
          <Typo size={16} fontWeight="600" color={colors.text} numberOfLines={1}>
            {item.name}
          </Typo>
          <Typo size={12} color={colors.textLight}>
            Số dư hiện tại
          </Typo>
        </View>

        {/* Số dư */}
        <View style={styles.amountContainer}>
          <Typo
            size={16}
            fontWeight="700"
            color={item.amount >= 0 ? colors.primary : colors.error}
          >
            {formatCurrency(item.amount || 0)}
          </Typo>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: scale(50),
    height: scale(50),
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  infoContainer: {
    flex: 1,
    marginLeft: spacing.md,
    gap: scale(2),
  },
  amountContainer: {
    alignItems: "flex-end",
  },
});

export default WalletListItem;
