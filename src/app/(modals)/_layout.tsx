import { Stack } from "expo-router";

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: "modal",
        animation: "slide_from_bottom",
      }}
    >
      <Stack.Screen
        name="profileModal"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="walletModal"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="transactionModal"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="searchModal"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="aiChatModal"
        options={{
          presentation: "modal",
        }}
      />
    </Stack>
  );
}
