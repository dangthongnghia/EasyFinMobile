import {
  StyleSheet,
  View,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import React, { useRef, useState } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import { useRouter } from "expo-router";
import { Envelope, Lock } from "phosphor-react-native";
import BackButton from "../../../components/BackButton";
import Input from "../../../components/Input";
import Button from "../../../components/Button";
import { colors, spacing } from "../../../constants/theme";
import { verticalScale } from "../../../utils/styling";
import { useAuth } from "../../../context/authContext";

const Login = () => {
  const router = useRouter();
  const { login } = useAuth();
  const emailRef = useRef<{ value: string }>({ value: "" });
  const passwordRef = useRef<{ value: string }>({ value: "" });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    const email = emailRef.current.value.trim();
    const password = passwordRef.current.value.trim();

    if (!email || !password) {
      Alert.alert("Thông báo", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);

    if (!result.success) {
      Alert.alert("Lỗi", result.error || "Đăng nhập thất bại");
    }
    // Navigation được xử lý tự động bởi AuthContext khi đăng nhập thành công
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button */}
          <BackButton />

          {/* Header */}
          <View style={styles.header}>
            <Typo size={28} fontWeight="700" color={colors.text}>
              Đăng nhập
            </Typo>
            <Typo size={14} color={colors.neutral400} style={styles.subtitle}>
              Chào mừng bạn trở lại EasyFin
            </Typo>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Typo size={14} color={colors.neutral400} style={styles.label}>
                Email
              </Typo>
              <Input
                icon={<Envelope size={20} color={colors.neutral400} />}
                placeholder="Nhập email của bạn"
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(text) => (emailRef.current.value = text)}
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Typo size={14} color={colors.neutral400} style={styles.label}>
                Mật khẩu
              </Typo>
              <Input
                icon={<Lock size={20} color={colors.neutral400} />}
                placeholder="Nhập mật khẩu"
                secureTextEntry
                onChangeText={(text) => (passwordRef.current.value = text)}
              />
            </View>

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotPassword}>
              <Typo size={14} color={colors.primary}>
                Quên mật khẩu?
              </Typo>
            </TouchableOpacity>
          </View>

          {/* Login Button */}
          <Button
            title="Đăng nhập"
            onPress={handleSubmit}
            loading={isLoading}
            style={styles.loginButton}
          />

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Typo size={14} color={colors.neutral500} style={styles.dividerText}>
              hoặc
            </Typo>
            <View style={styles.dividerLine} />
          </View>

          {/* Register Link - sử dụng router.navigate thay vì push */}
          <View style={styles.footer}>
            <Typo size={14} color={colors.neutral400}>
              Chưa có tài khoản?{" "}
            </Typo>
            <TouchableOpacity onPress={() => router.navigate("/(auth)/register")}>
              <Typo size={14} fontWeight="600" color={colors.primary}>
                Đăng ký ngay
              </Typo>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.screenPaddingX,
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(24),
  },
  header: {
    marginTop: verticalScale(32),
    marginBottom: verticalScale(32),
  },
  subtitle: {
    marginTop: verticalScale(8),
  },
  form: {
    gap: verticalScale(16),
  },
  inputGroup: {
    gap: verticalScale(8),
  },
  label: {
    marginLeft: 4,
  },
  forgotPassword: {
    alignSelf: "flex-end",
  },
  loginButton: {
    marginTop: verticalScale(32),
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: verticalScale(32),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.neutral200,
  },
  dividerText: {
    marginHorizontal: spacing.md,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },
});
