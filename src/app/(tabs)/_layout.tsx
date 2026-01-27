import React from "react";
import { Tabs } from "expo-router";
import CustomTabs from "../../../components/CustomTabs";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <CustomTabs {...props} />}
    >
      {/* Thứ tự: Home -> Statistics -> Wallet -> Profile */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Trang chủ",
        }}
      />
      <Tabs.Screen
        name="statistics"
        options={{
          title: "Thống kê",
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: "Ví tiền",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Cá nhân",
        }}
      />
    </Tabs>
  );
}
  );
}
