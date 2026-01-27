import { StatusBar } from "expo-status-bar";
import { StyleSheet, View, Image } from "react-native";
import React, { useEffect } from "react";
import { useRouter } from "expo-router";

const Index = () => {
  const router = useRouter();
  
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/(auth)/welcome");
    }, 2000);
    
    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 justify-center bg-neutral-900 items-center">
      <Image
        source={require("../../assets/image/splashImage.png")}
        className="w-full h-full"
        resizeMode="contain"
      />
      <StatusBar style="light" />
    </View>
  );
};

export default Index;

const styles = StyleSheet.create({});