// constants/index.ts
// Các hằng số cấu hình dịch vụ bên ngoài

// Cloudinary Configuration
// Lấy từ Cloudinary Dashboard -> Settings -> API Keys
export const CLOUDINARY_CLOUD_NAME = "ds6jwlqbx";
export const CLOUDINARY_UPLOAD_PRESET = "imageUser"; // Upload preset đã tạo (Unsigned mode)

// Cloudinary API URL - Đây là endpoint để upload ảnh
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

// Folder names cho tổ chức file trên Cloudinary
export const CLOUDINARY_FOLDERS = {
  USERS: "users",
  TRANSACTIONS: "transactions",
  RECEIPTS: "receipts",
};
