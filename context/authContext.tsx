import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { useRouter, useSegments } from "expo-router";

// Interface cho User data trong app
export interface UserData {
  uid: string;
  email: string | null;
  name?: string;
  image?: string;
}

// Interface cho Auth Context
interface AuthContextType {
  user: UserData | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<{ success: boolean; error?: string }>;
  updateUserData: (uid: string) => Promise<void>;
}

// Tạo Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook để sử dụng Auth Context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Props cho AuthProvider
interface AuthProviderProps {
  children: ReactNode;
}

// Auth Provider Component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  // Hàm fetch và cập nhật user data từ Firestore
  const updateUserData = async (uid: string) => {
    try {
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUser((prev) => ({
          ...prev!,
          name: data.name,
          image: data.image,
        }));
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // Lắng nghe trạng thái xác thực từ Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // User đã đăng nhập
        const userData: UserData = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
        };
        setUser(userData);
        // Fetch thêm data từ Firestore (name, image, etc.)
        await updateUserData(firebaseUser.uid);
      } else {
        // User đã đăng xuất
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Auto redirect dựa trên trạng thái xác thực
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inTabsGroup = segments[0] === "(tabs)";

    if (user && inAuthGroup) {
      // User đã đăng nhập nhưng đang ở auth screens -> chuyển đến tabs
      router.replace("/(tabs)");
    } else if (!user && inTabsGroup) {
      // User chưa đăng nhập nhưng đang ở tabs -> chuyển về welcome
      router.replace("/(auth)/welcome");
    }
  }, [user, segments, isLoading]);

  // Hàm đăng ký
  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      // Tạo tài khoản Firebase Auth
      const response = await createUserWithEmailAndPassword(auth, email, password);

      // Tạo document trong Firestore để lưu thêm thông tin (name)
      // ID document = uid để dễ dàng query sau này
      await setDoc(doc(db, "users", response.user.uid), {
        name: name,
        email: email,
        uid: response.user.uid,
        createdAt: new Date().toISOString(),
      });

      return { success: true };
    } catch (error: any) {
      // Xử lý lỗi và trả về message thân thiện
      let errorMessage = "Đăng ký thất bại. Vui lòng thử lại.";

      if (error.code === "auth/email-already-in-use") {
        errorMessage = "Email này đã được sử dụng";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Email không hợp lệ";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Mật khẩu quá yếu";
      }

      return { success: false, error: errorMessage };
    }
  };

  // Hàm đăng nhập
  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log("Đang đăng nhập với email:", email);
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log("Đăng nhập thành công:", result.user.uid);
      return { success: true };
    } catch (error: any) {
      // LOG LỖI ĐỂ DEBUG
      console.log("=== LỖI ĐĂNG NHẬP ===");
      console.log("Error code:", error.code);
      console.log("Error message:", error.message);
      console.log("Full error:", JSON.stringify(error, null, 2));
      
      // Xử lý lỗi và trả về message thân thiện
      let errorMessage = "Đăng nhập thất bại. Vui lòng thử lại.";

      if (error.code === "auth/invalid-credential") {
        errorMessage = "Email hoặc mật khẩu không chính xác";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Email không hợp lệ";
      } else if (error.code === "auth/user-disabled") {
        errorMessage = "Tài khoản đã bị vô hiệu hóa";
      } else if (error.code === "auth/user-not-found") {
        errorMessage = "Không tìm thấy tài khoản với email này";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Mật khẩu không chính xác";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Quá nhiều lần thử. Vui lòng thử lại sau.";
      } else if (error.code === "auth/network-request-failed") {
        errorMessage = "Lỗi kết nối mạng. Kiểm tra internet của bạn.";
      }

      return { success: false, error: errorMessage };
    }
  };


  // Hàm đăng xuất
  const logout = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: "Đăng xuất thất bại" };
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    updateUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
