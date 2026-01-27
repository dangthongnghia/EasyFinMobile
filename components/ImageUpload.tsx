import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { UploadSimple, X } from "phosphor-react-native";

import Typo from "./Typo";
import { colors, radius, spacing } from "../constants/theme";
import { scale, verticalScale } from "../utils/styling";
import { ImageFile, getProfileImage } from "../services/imageService";

interface ImageUploadProps {
  file: ImageFile;
  onSelect: (file: ImagePicker.ImagePickerAsset) => void;
  onClear: () => void;
  placeholder?: string;
  size?: number;
  containerStyle?: object;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  file,
  onSelect,
  onClear,
  placeholder = "Tải ảnh lên",
  size = 120,
  containerStyle,
}) => {
  // Hàm chọn ảnh từ thư viện
  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Quyền truy cập",
          "Cần quyền truy cập thư viện ảnh để chọn ảnh"
        );
        return;
      }

      // Mở thư viện ảnh
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"], // Sử dụng API mới
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        onSelect(result.assets[0]);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Lỗi", "Không thể chọn ảnh. Vui lòng thử lại.");
    }
  };

  // Kiểm tra xem có ảnh không
  const hasImage = file !== null && file !== undefined;
  const imageSource = getProfileImage(file);

  return (
    <View style={[styles.container, containerStyle]}>
      {!hasImage ? (
        // Trạng thái chưa có ảnh - hiển thị khung upload
        <TouchableOpacity
          style={[styles.inputContainer, { width: size, height: size }]}
          onPress={pickImage}
          activeOpacity={0.7}
        >
          <UploadSimple size={scale(32)} color={colors.neutral400} weight="light" />
          <Typo size={12} color={colors.neutral400} style={styles.placeholder}>
            {placeholder}
          </Typo>
        </TouchableOpacity>
      ) : (
        // Trạng thái có ảnh - hiển thị preview
        <View style={[styles.imageContainer, { width: size, height: size }]}>
          <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
            <Image
              source={{ uri: imageSource }}
              style={[
                styles.image,
                { width: size, height: size, borderRadius: radius.lg },
              ]}
              contentFit="cover"
              transition={200}
            />
          </TouchableOpacity>

          {/* Nút xóa ảnh */}
          <TouchableOpacity
            style={styles.clearButton}
            onPress={onClear}
            activeOpacity={0.7}
          >
            <X size={scale(14)} color={colors.white} weight="bold" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  inputContainer: {
    backgroundColor: colors.neutral700,
    borderWidth: 2,
    borderColor: colors.neutral600,
    borderStyle: "dashed",
    borderRadius: radius.lg,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.xs,
  },
  placeholder: {
    marginTop: spacing.xs,
    textAlign: "center",
    paddingHorizontal: spacing.sm,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    backgroundColor: colors.neutral700,
  },
  clearButton: {
    position: "absolute",
    top: -scale(8),
    right: -scale(8),
    width: scale(26),
    height: scale(26),
    borderRadius: scale(13),
    backgroundColor: colors.error,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
});

export default ImageUpload;
