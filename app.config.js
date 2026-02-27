module.exports = {
  expo: {
    name: "EasyFin",
    slug: "easyfinmobile",
    scheme: "easyfin",
    version: "1.0.0",
    userInterfaceStyle: "automatic",
    owner: "dangthongnghia",


    orientation: "portrait",
    
    // Logo/Icon chính của ứng dụng
    icon: "./assets/icon.png",
    
    // Splash screen
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#171717"
    },
    
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.easyfin.mobile",
      // Icon cho iOS (tự động resize từ icon chính)
      icon: "./assets/icon.png",
    },
    
    android: {
      adaptiveIcon: {
        // Icon foreground (phần logo)
        foregroundImage: "./assets/adaptive-icon.png",
        // Màu nền cho adaptive icon
        backgroundColor: "#171717"
      },
      package: "com.easyfin.mobile"
    },
    
    web: {
      output: "static",
      favicon: "./assets/favicon.png"
    },
    
    // Thêm các plugin cần thiết
    plugins: [
      "expo-router",
      "expo-image-picker"
    ],
    
    extra: {
      eas: {
        projectId: "179198b3-caac-4e99-b855-5c8a8324bcc2"
      }
    }
  }
};