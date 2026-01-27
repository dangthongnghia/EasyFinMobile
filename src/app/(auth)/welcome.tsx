import { StyleSheet, View, Image, TouchableOpacity } from "react-native";
import React from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import Typo from "../../../components/Typo";
import { useRouter } from "expo-router";

const Welcome = () => {
  const router = useRouter();

  return (
    <ScreenWrapper>
      <View className="flex-1 justify-between items-center px-6 pb-12">
        {/* Header Section */}
        <View className="items-center mt-12">
          <Image
            source={require("../../../assets/image/splashImage.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Content Section */}
        <View className="items-center">
          <Typo size={32} fontWeight="700" color="#FFFFFF">
            EasyFin
          </Typo>
          <Typo
            size={16}
            color="#9CA3AF"
            style={{ textAlign: "center", marginTop: 12, lineHeight: 24 }}
          >
            Quản lý tài chính cá nhân{"\n"}dễ dàng và thông minh
          </Typo>
        </View>

        {/* Button Section */}
        <View className="w-full gap-4">
          <TouchableOpacity
            className="bg-green-500 py-4 rounded-2xl items-center"
            onPress={() => router.push("/(auth)/register")}
          >
            <Typo size={16} fontWeight="600" color="#FFFFFF">
              Bắt đầu ngay
            </Typo>
          </TouchableOpacity>

          <TouchableOpacity
            className="border border-neutral-700 py-4 rounded-2xl items-center"
            onPress={() => router.push("/(auth)/login")}
          >
            <Typo size={16} fontWeight="600" color="#FFFFFF">
              Đã có tài khoản? Đăng nhập
            </Typo>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Welcome;

const styles = StyleSheet.create({
  logo: {
    width: 200,
    height: 200,
  },
});