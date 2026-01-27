// services/imageService.ts
// Xử lý logic hiển thị và upload hình ảnh

import { ImagePickerAsset } from "expo-image-picker";
import axios from "axios";
import {
  CLOUDINARY_UPLOAD_URL,
  CLOUDINARY_UPLOAD_PRESET,
} from "../constants";

// Default avatar placeholder
const defaultAvatar =
  "https://ui-avatars.com/api/?name=User&background=404040&color=fff&size=200";

// Type cho file có thể là nhiều dạng
export type ImageFile = ImagePickerAsset | string | null | undefined;

// Response type từ Cloudinary
interface CloudinaryResponse {
  secure_url: string;
  public_id: string;
  [key: string]: any;
}

// Upload result type
interface UploadResult {
  success: boolean;
  data?: string; // URL của ảnh đã upload
  error?: string;
}

/**
 * Upload file lên Cloudinary
 * @param file - File từ image picker hoặc URL string
 * @param folderName - Tên folder trên Cloudinary để tổ chức file
 * @returns Object chứa success status và URL hoặc error
 */
export const uploadFileToCloudinary = async (
  file: ImageFile,
  folderName: string = "users"
): Promise<UploadResult> => {
  try {
    // Nếu file là string (URL cũ) -> không cần upload lại
    if (typeof file === "string") {
      return { success: true, data: file };
    }

    // Nếu không có file hoặc không có uri
    if (!file || !("uri" in file) || !file.uri) {
      return { success: false, error: "Không có file để upload" };
    }

    // Tạo FormData để gửi lên Cloudinary
    const formData = new FormData();

    // Append file với định dạng đúng cho React Native
    formData.append("file", {
      uri: file.uri,
      type: file.mimeType || "image/jpeg",
      name: file.fileName || `upload_${Date.now()}.jpg`,
    } as any);

    // Append upload preset (đã tạo trên Cloudinary Dashboard - Unsigned mode)
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    // Append folder name để tổ chức file
    formData.append("folder", folderName);

    // Gửi request đến Cloudinary
    const response = await axios.post<CloudinaryResponse>(
      CLOUDINARY_UPLOAD_URL,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 30000, // 30s timeout
      }
    );

    // Kiểm tra response và lấy secure_url
    if (response.data && response.data.secure_url) {
      console.log("Upload thành công:", response.data.secure_url);
      return { success: true, data: response.data.secure_url };
    }

    return { success: false, error: "Không nhận được URL từ server" };
  } catch (error: any) {
    console.error("Lỗi upload Cloudinary:", error);

    // Xử lý các loại lỗi khác nhau
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // Server trả về lỗi
        return {
          success: false,
          error: `Lỗi server: ${error.response.status} - ${error.response.data?.error?.message || "Unknown error"}`,
        };
      } else if (error.request) {
        // Không nhận được response
        return { success: false, error: "Lỗi kết nối mạng" };
      }
    }

    return {
      success: false,
      error: error.message || "Lỗi không xác định khi upload",
    };
  }
};

/**
 * Lấy nguồn ảnh profile phù hợp để hiển thị
 * @param file - Có thể là object từ image picker, URL string, hoặc null
 * @returns URI để hiển thị hoặc default avatar
 */
export const getProfileImage = (file: ImageFile): string => {
  // Nếu file là object (ảnh vừa chọn từ thư viện, chưa upload)
  if (file && typeof file === "object" && "uri" in file) {
    return file.uri;
  }

  // Nếu file là string (URL từ server)
  if (file && typeof file === "string") {
    return file;
  }

  // Không có ảnh -> trả về default
  return defaultAvatar;
};

/**
 * Kiểm tra xem có phải local file không
 */
export const isLocalFile = (file: ImageFile): boolean => {
  return file !== null && typeof file === "object" && "uri" in file;
};

/**
 * Kiểm tra xem có phải remote URL không
 */
export const isRemoteUrl = (file: ImageFile): boolean => {
  return typeof file === "string" && file.startsWith("http");
};
