import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Home",
          headerTitleStyle: {
            fontSize: 20,
            fontWeight: "bold",
            color: "#000000",
          },
        }}
      />
      <Stack.Screen
        name="details"
        options={{
          title: "Details",
          headerTitleStyle: {
            fontSize: 20,
            fontWeight: "bold",
            color: "#000000",
          },
          headerBackButtonDisplayMode: "minimal",
          presentation: "formSheet",
          sheetAllowedDetents: [0.5, 0.75, 1],
          sheetGrabberVisible: true,
        }} 
      />
    </Stack>
  );
}
