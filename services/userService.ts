// services/userService.ts
// Xử lý logic cập nhật dữ liệu người dùng lên Firestore

import { doc, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { uploadFileToCloudinary, ImageFile } from "./imageService";
import { CLOUDINARY_FOLDERS } from "../constants";

// Interface cho data cần cập nhật
export interface UpdateUserData {
  name?: string;
  image?: ImageFile; // Có thể là object từ image picker hoặc URL string
  [key: string]: any;
}

/**
 * Cập nhật thông tin người dùng trong Firestore
 * Nếu có ảnh mới (object), sẽ upload lên Cloudinary trước
 * @param uid - User ID
 * @param updatedData - Object chứa các field cần cập nhật
 */
export const updateUser = async (
  uid: string,
  updatedData: UpdateUserData
): Promise<{ success: boolean; error?: string }> => {
  try {
    // Clone data để không mutate object gốc
    const dataToUpdate: Record<string, any> = { ...updatedData };

    // Kiểm tra nếu có ảnh cần upload
    if (updatedData.image && typeof updatedData.image === "object") {
      console.log("Đang upload ảnh lên Cloudinary...");

      // Upload ảnh lên Cloudinary
      const uploadResult = await uploadFileToCloudinary(
        updatedData.image,
        CLOUDINARY_FOLDERS.USERS
      );

      if (!uploadResult.success) {
        // Upload thất bại -> dừng quy trình
        return {
          success: false,
          error: uploadResult.error || "Upload ảnh thất bại",
        };
      }

      // Upload thành công -> cập nhật URL vào data
      dataToUpdate.image = uploadResult.data;
      console.log("Upload thành công, URL:", uploadResult.data);
    }

    // Cập nhật thông tin vào Firestore
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      ...dataToUpdate,
      updatedAt: new Date().toISOString(),
    });

    return { success: true };
  } catch (error: any) {
    console.error("Error updating user:", error);
    return {
      success: false,
      error: error.message || "Cập nhật thất bại",
    };
  }
};
