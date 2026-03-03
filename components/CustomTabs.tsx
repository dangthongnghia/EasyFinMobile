import React from "react";
import { View, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { House, ChartBar, Wallet, User } from "phosphor-react-native";
import { colors } from "../constants/theme";
import { verticalScale } from "../utils/styling";

// Ánh xạ route name với icon tương ứng
const getTabIcon = (
  routeName: string,
  isFocused: boolean,
  size: number = 24
) => {
  const color = isFocused ? colors.primary : colors.neutral400;
  const weight = isFocused ? "fill" : "regular";

  const iconProps = {
    size: verticalScale(size),
    color,
    weight: weight as "fill" | "regular",
  };

  switch (routeName) {
    case "index":
      return <House {...iconProps} />;
    case "statistics":
      return <ChartBar {...iconProps} />;
    case "wallet":
      return <Wallet {...iconProps} />;
    case "profile":
      return <User {...iconProps} />;
    default:
      return <House {...iconProps} />;
  }
};

const CustomTabs: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabItem}
            activeOpacity={0.7}
          >
            {getTabIcon(route.name, isFocused)}
            {/* Active indicator dot */}
            {isFocused && <View style={styles.activeIndicator} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.neutral200,
    // Chiều cao linh hoạt theo platform
    height: verticalScale(Platform.OS === "ios" ? 73 : 55),
    paddingBottom: Platform.OS === "ios" ? verticalScale(20) : 0,
    alignItems: "center",
    justifyContent: "space-around",
    // Shadow nhẹ phía trên
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(8),
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
    marginTop: verticalScale(4),
  },
});

export default CustomTabs;
