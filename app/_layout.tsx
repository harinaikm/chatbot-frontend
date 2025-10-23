import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />
      <Stack.Screen
        name="support"
        options={{
          title: "Zippy support",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="chatbotfeedback"
        options={{
          title: "Rate your experience",
        }}
      />
      <Stack.Screen
        name="offerspage"
        options={{
          title: "Offers Page",
        }}
      />
    </Stack>
  );
}
