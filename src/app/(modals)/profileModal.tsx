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
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import Animated, { FadeInDown } from "react-native-reanimated";
import { PencilSimple, X } from "phosphor-react-native";

import ModalWrapper from "../../../components/ModalWrapper";
import Header from "../../../components/Header";
import Input from "../../../components/Input";
import Button from "../../../components/Button";
import Typo from "../../../components/Typo";
import { useAuth } from "../../../context/authContext";
import { colors, spacing, radius } from "../../../constants/theme";
import { scale, verticalScale } from "../../../utils/styling";
import { getProfileImage, ImageFile, uploadFileToCloudinary, isLocalFile } from "../../../services/imageService";
import { updateUser } from "../../../services/userService";

interface UserDataState {
  name: string;
  image: ImageFile;
}

const ProfileModal = () => {
  const router = useRouter();
  const { user, updateUserData } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<UserDataState>({
    name: "",
    image: null,
  });

  // Pre-fill form với data hiện tại khi mở modal
  useEffect(() => {
    if (user) {
      setUserData({
        name: user.name || "",
        image: user.image || null,
      });
    }
  }, [user]);

  // Hàm chọn ảnh từ thư viện
  const onPickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Quyền truy cập",
          "Cần quyền truy cập thư viện ảnh để chọn ảnh đại diện"
        );
        return;
      }

      // Mở thư viện ảnh
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"], // Sử dụng API mới thay vì MediaTypeOptions.Images
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        // Cập nhật state để preview ngay lập tức
        setUserData((prev) => ({
          ...prev,
          image: result.assets[0],
        }));
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Lỗi", "Không thể chọn ảnh. Vui lòng thử lại.");
    }
  };

  // Hàm xử lý submit form
  const handleSubmit = async () => {
    if (!userData.name.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập tên của bạn");
      return;
    }

    if (!user?.uid) {
      Alert.alert("Lỗi", "Không tìm thấy thông tin người dùng");
      return;
    }

    setIsLoading(true);

    try {
      // Chuẩn bị data để update
      const updateData: { name: string; image?: string } = {
        name: userData.name.trim(),
      };

      // Upload ảnh mới lên Cloudinary nếu là file local
      if (userData.image && isLocalFile(userData.image)) {
        console.log("Đang upload ảnh đại diện...");
        const uploadResult = await uploadFileToCloudinary(
          userData.image,
          "avatars"
        );

        if (uploadResult.success && uploadResult.data) {
          updateData.image = uploadResult.data;
          console.log("Upload ảnh thành công:", uploadResult.data);
        } else {
          Alert.alert("Lỗi", "Không thể upload ảnh. Vui lòng thử lại.");
          setIsLoading(false);
          return;
        }
      } else if (typeof userData.image === "string") {
        // Giữ nguyên ảnh cũ (URL)
        updateData.image = userData.image;
      }

      // Cập nhật lên Firestore
      const result = await updateUser(user.uid, updateData);

      if (result.success) {
        // Đồng bộ lại context
        await updateUserData(user.uid);
        Alert.alert("Thành công", "Cập nhật hồ sơ thành công!", [
          { text: "OK", onPress: () => router.back() },
        ]);
      } else {
        Alert.alert("Lỗi", result.error || "Cập nhật thất bại");
      }
    } catch (error) {
      Alert.alert("Lỗi", "Đã xảy ra lỗi. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  // Lấy nguồn ảnh để hiển thị
  const imageSource = getProfileImage(userData.image);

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
              <X size={24} color={colors.text} weight="bold" />
            </TouchableOpacity>
            <Typo size={18} fontWeight="600" color={colors.text}>
              Chỉnh sửa hồ sơ
            </Typo>
            <View style={styles.placeholder} />
          </View>

          {/* Avatar Section */}
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={styles.avatarSection}
          >
            <View style={styles.avatarContainer}>
              <Image
                source={imageSource}
                style={styles.avatar}
                contentFit="cover"
                transition={200}
              />
              {/* Nút chỉnh sửa avatar */}
              <TouchableOpacity
                style={styles.editAvatarButton}
                onPress={onPickImage}
                activeOpacity={0.8}
              >
                <PencilSimple size={16} color={colors.white} weight="bold" />
              </TouchableOpacity>
            </View>
            <Typo size={12} color={colors.neutral400} style={styles.avatarHint}>
              Nhấn vào biểu tượng bút chì để thay đổi ảnh
            </Typo>
          </Animated.View>

          {/* Form Section */}
          <Animated.View
            entering={FadeInDown.delay(200).springify()}
            style={styles.formSection}
          >
            <View style={styles.inputGroup}>
              <Typo size={14} color={colors.neutral400} style={styles.label}>
                Họ và tên
              </Typo>
              <Input
                placeholder="Nhập họ và tên"
                value={userData.name}
                onChangeText={(text) =>
                  setUserData((prev) => ({ ...prev, name: text }))
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Typo size={14} color={colors.neutral400} style={styles.label}>
                Email
              </Typo>
              <View style={styles.emailContainer}>
                <Typo size={16} color={colors.neutral500}>
                  {user?.email || "Chưa có email"}
                </Typo>
              </View>
              <Typo size={12} color={colors.neutral500} style={styles.emailHint}>
                Email không thể thay đổi
              </Typo>
            </View>
          </Animated.View>

          {/* Submit Button */}
          <Animated.View
            entering={FadeInDown.delay(300).springify()}
            style={styles.buttonSection}
          >
            <Button
              title="Lưu thay đổi"
              onPress={handleSubmit}
              loading={isLoading}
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
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(24),
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral100,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholder: {
    width: 40,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: verticalScale(32),
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: colors.neutral200,
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colors.background,
  },
  avatarHint: {
    marginTop: spacing.sm,
  },
  formSection: {
    gap: verticalScale(20),
  },
  inputGroup: {
    gap: verticalScale(8),
  },
  label: {
    marginLeft: 4,
  },
  emailContainer: {
    backgroundColor: colors.neutral100,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: verticalScale(14),
  },
  emailHint: {
    marginTop: verticalScale(4),
    marginLeft: 4,
  },
  buttonSection: {
    marginTop: verticalScale(40),
    paddingBottom: verticalScale(20),
  },
});

export default ProfileModal;
