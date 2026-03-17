import {
  DefaultTheme as NavigationDefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import {
  MD3LightTheme,
  PaperProvider,
  adaptNavigationTheme,
} from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "../global.css";

// Đồng bộ màu giữa Navigation và Paper
const { LightTheme: AdaptedNavigationTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
});

// Theme cho React Native Paper (MD3)
const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#2563eb",
    secondary: "#7c3aed",
  },
};

// Theme cho React Navigation (PHẢI ĐỦ TYPE)
const navigationTheme = {
  ...AdaptedNavigationTheme,
  dark: false,
  colors: {
    ...AdaptedNavigationTheme.colors,
    primary: "#2563eb",
    background: "#ffffff",
    card: "#ffffff",
    text: "#000000",
    border: "#e5e7eb",
    notification: "#ef4444",
  },
  fonts: {
    regular: {
      fontFamily: "System",
      fontWeight: "400" as const,
    },
    medium: {
      fontFamily: "System",
      fontWeight: "500" as const,
    },
    bold: {
      fontFamily: "System",
      fontWeight: "700" as const,
    },
    heavy: {
      fontFamily: "System",
      fontWeight: "800" as const,
    },
  },
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <ThemeProvider value={navigationTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "fade_from_bottom",
            }}
          >
            {/* Khai báo rõ ràng 2 luồng chính của ứng dụng */}
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(main)" />
          </Stack>
        </ThemeProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
