import { Stack } from "expo-router";
import React from "react";

export default function MainLayout() {
  return (
    <Stack
      initialRouteName="index" // Bắt buộc mở HomeScreen đầu tiên
      screenOptions={{
        headerShown: false, // Ẩn header mặc định đi vì bạn đã code Appbar riêng cực đẹp rồi
        animation: "fade", // Hiệu ứng chuyển trang mượt mà
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="cart" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="product/[id]" />
    </Stack>
  );
}
