import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  // @ts-ignore - getReactNativePersistence exists at runtime in React Native
  getReactNativePersistence,
  Auth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Firebase configuration từ Firebase Console
// Thay thế bằng thông tin từ project của bạn
const firebaseConfig = {
  apiKey: "AIzaSyAMZ5zjqNvnpuizEslrgQjTvncVr7QRhXE",
  authDomain: "easyfin-fd842.firebaseapp.com",
  projectId: "easyfin-fd842",
  storageBucket: "easyfin-fd842.firebasestorage.app",
  messagingSenderId: "26615452732",
  appId: "1:26615452732:web:ab3dbcf696992ce7d31f39",
  measurementId: "G-6LDBGW8MMX"
};

// Khởi tạo Firebase App (tránh khởi tạo lại nếu đã có)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Khởi tạo Auth với AsyncStorage persistence
// Điều này đảm bảo người dùng không phải đăng nhập lại mỗi khi mở app
let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  // Auth đã được khởi tạo trước đó (hot reload)
  auth = getAuth(app);
}

export { auth };

// Khởi tạo Firestore Database
// Dùng để lưu trữ dữ liệu người dùng và giao dịch
export const db = getFirestore(app);

export default app;
