import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { X, Wallet } from "phosphor-react-native";

import ModalWrapper from "../../../components/ModalWrapper";
import Input from "../../../components/Input";
import Button from "../../../components/Button";
import Typo from "../../../components/Typo";
import ImageUpload from "../../../components/ImageUpload";
import { useAuth } from "../../../context/authContext";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import { ImageFile } from "../../../services/imageService";
import {
  createOrUpdateWallet,
  getWalletById,
  WalletData,
} from "../../../services/walletService";

interface WalletState {
  name: string;
  image: ImageFile;
}

const WalletModal = () => {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ walletId?: string }>();
  const isEditing = !!params.walletId;

  const [isLoading, setIsLoading] = useState(false);
  const [wallet, setWallet] = useState<WalletState>({
    name: "",
    image: null,
  });

  // Load dữ liệu ví nếu đang sửa
  useEffect(() => {
    if (isEditing && params.walletId) {
      loadWalletData(params.walletId);
    }
  }, [params.walletId]);

  const loadWalletData = async (walletId: string) => {
    try {
      const result = await getWalletById(walletId);
      if (result.success && result.data && !Array.isArray(result.data)) {
        setWallet({
          name: result.data.name,
          image: result.data.image || null,
        });
      }
    } catch (error) {
      console.error("Error loading wallet:", error);
    }
  };

  // Hàm xử lý submit form
  const handleSubmit = async () => {
    if (!wallet.name.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập tên ví");
      return;
    }

    if (!user?.uid) {
      Alert.alert("Lỗi", "Không tìm thấy thông tin người dùng");
      return;
    }

    setIsLoading(true);

    try {
      const walletData: WalletData = {
        name: wallet.name.trim(),
        image: wallet.image,
      };

      // Nếu đang sửa, thêm ID
      if (isEditing && params.walletId) {
        walletData.id = params.walletId;
      }

      const result = await createOrUpdateWallet(user.uid, walletData);

      if (result.success) {
        Alert.alert(
          "Thành công",
          isEditing ? "Cập nhật ví thành công!" : "Tạo ví mới thành công!",
          [{ text: "OK", onPress: () => router.back() }]
        );
      } else {
        Alert.alert("Lỗi", result.error || "Không thể lưu ví");
      }
    } catch (error) {
      Alert.alert("Lỗi", "Đã xảy ra lỗi. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalWrapper>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header với nút đóng */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.closeButton}
            >
              <X size={scale(24)} color={colors.white} weight="bold" />
            </TouchableOpacity>
          </View>

          {/* Tiêu đề */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={styles.headerTitle}>
              <Typo size={24} fontWeight="700" color={colors.text}>
                {isEditing ? "Chỉnh sửa ví" : "Thêm ví mới"}
              </Typo>
              <Typo size={14} color={colors.neutral400} style={styles.subtitle}>
                {isEditing
                  ? "Cập nhật thông tin ví của bạn"
                  : "Tạo ví để quản lý tài chính"}
              </Typo>
            </View>
          </Animated.View>

          {/* Form */}
          <Animated.View
            entering={FadeInDown.delay(200).springify()}
            style={styles.form}
          >
            {/* Icon ví mặc định hoặc ảnh upload */}
            <View style={styles.imageSection}>
              <Typo
                size={14}
                color={colors.neutral400}
                style={styles.sectionLabel}
              >
                Biểu tượng ví
              </Typo>
              <ImageUpload
                file={wallet.image}
                onSelect={(file) =>
                  setWallet((prev) => ({ ...prev, image: file }))
                }
                onClear={() => setWallet((prev) => ({ ...prev, image: null }))}
                placeholder="Chọn ảnh"
                size={scale(100)}
              />
              {!wallet.image && (
                <View style={styles.defaultIconContainer}>
                  <Wallet
                    size={scale(40)}
                    color={colors.primary}
                    weight="duotone"
                  />
                  <Typo size={12} color={colors.neutral500} style={styles.orText}>
                    hoặc giữ icon mặc định
                  </Typo>
                </View>
              )}
            </View>

            {/* Input tên ví */}
            <View style={styles.inputSection}>
              <Typo
                size={14}
                color={colors.neutral400}
                style={styles.sectionLabel}
              >
                Tên ví *
              </Typo>
              <Input
                placeholder="Ví dụ: Tiền lương, Tiết kiệm..."
                value={wallet.name}
                onChangeText={(text) =>
                  setWallet((prev) => ({ ...prev, name: text }))
                }
                icon={
                  <Wallet size={scale(20)} color={colors.neutral400} />
                }
              />
            </View>
          </Animated.View>

          {/* Nút Submit */}
          <Animated.View
            entering={FadeInDown.delay(300).springify()}
            style={styles.buttonContainer}
          >
            <Button
              title={isEditing ? "Cập nhật ví" : "Thêm ví"}
              onPress={handleSubmit}
              loading={isLoading}
              disabled={isLoading}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ModalWrapper>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(30),
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: spacing.md,
  },
  closeButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: radius.lg,
    backgroundColor: colors.neutral700,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    marginBottom: spacing.xl,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  form: {
    gap: spacing.xl,
  },
  imageSection: {
    alignItems: "center",
    gap: spacing.md,
  },
  sectionLabel: {
    alignSelf: "flex-start",
    marginBottom: spacing.xs,
  },
  defaultIconContainer: {
    alignItems: "center",
    marginTop: spacing.sm,
  },
  orText: {
    marginTop: spacing.xs,
  },
  inputSection: {
    marginTop: spacing.md,
  },
  buttonContainer: {
    marginTop: "auto",
    paddingTop: spacing.xl,
  },
});

export default WalletModal;
