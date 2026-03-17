import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Image, Text, TouchableOpacity, View } from "react-native";
import { Avatar } from "react-native-paper";
import { uploadProductImage } from "../services/product.api"; // Thay bằng đường dẫn file của bạn

interface ProductImageUploadProps {
  productId: number | string;
  currentImageUrl?: string; // Ảnh hiện tại (nếu có)
  onUploadSuccess?: (newImageUrl: string) => void; // Callback khi thành công
}

const ProductImageUpload: React.FC<ProductImageUploadProps> = ({
  productId,
  currentImageUrl,
  onUploadSuccess,
}) => {
  const [imageUri, setImageUri] = useState<string | null>(
    currentImageUrl || null,
  );
  const [isUploading, setIsUploading] = useState(false);

  const handlePickAndUploadImage = async () => {
    try {
      // 1. Xin quyền truy cập thư viện
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert("Lỗi", "Bạn chưa cấp quyền truy cập thư viện ảnh!");
        return;
      }

      // 2. Mở trình chọn ảnh
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // Chỉ chọn ảnh
        allowsEditing: true, // Cho phép crop ảnh
        aspect: [4, 4], // Tỉ lệ cắt vuông (thường dùng cho ảnh sản phẩm)
        quality: 0.7, // Nén ảnh xuống 70% để upload nhanh hơn, đỡ nặng server
      });

      if (!pickerResult.canceled && pickerResult.assets.length > 0) {
        const selectedUri = pickerResult.assets[0].uri;

        // Cập nhật UI hiển thị ảnh vừa chọn ngay lập tức (Preview)
        setImageUri(selectedUri);

        // 3. Tiến hành Upload
        setIsUploading(true);
        const response = await uploadProductImage(productId, selectedUri);

        Alert.alert("Thành công", "Đã cập nhật ảnh sản phẩm!");

        // Bắn dữ liệu ra component cha nếu cần
        if (onUploadSuccess) {
          onUploadSuccess(response); // Tuỳ thuộc backend trả về URL hay Object
        }
      }
    } catch (error) {
      Alert.alert("Lỗi", "Quá trình tải ảnh lên thất bại. Vui lòng thử lại!");
      // Revert lại ảnh cũ nếu upload lỗi
      setImageUri(currentImageUrl || null);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={{ alignItems: "center", marginVertical: 20 }}>
      {/* Khung hiển thị ảnh */}
      <View
        style={{
          width: 150,
          height: 150,
          borderRadius: 20,
          backgroundColor: "#F1F5F9",
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "#E2E8F0",
          borderStyle: "dashed",
        }}
      >
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <Avatar.Icon
            size={64}
            icon="image-outline"
            color="#94A3B8"
            style={{ backgroundColor: "transparent" }}
          />
        )}

        {/* Lớp phủ Loading khi đang upload */}
        {isUploading && (
          <View
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(255,255,255,0.7)",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator size="large" color="#FFB000" />
            <Text
              style={{
                marginTop: 8,
                fontSize: 12,
                fontWeight: "bold",
                color: "#B45F06",
              }}
            >
              Đang tải lên...
            </Text>
          </View>
        )}
      </View>

      {/* Nút bấm */}
      <TouchableOpacity
        onPress={handlePickAndUploadImage}
        disabled={isUploading}
        style={{
          marginTop: 16,
          backgroundColor: "#FFB000",
          paddingVertical: 10,
          paddingHorizontal: 20,
          borderRadius: 12,
          opacity: isUploading ? 0.6 : 1,
        }}
      >
        <Text style={{ color: "#FFF", fontWeight: "bold" }}>
          {imageUri ? "Thay đổi ảnh" : "Tải ảnh lên"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProductImageUpload;
