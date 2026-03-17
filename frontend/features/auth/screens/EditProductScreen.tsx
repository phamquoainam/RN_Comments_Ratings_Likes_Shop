import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
// Nhớ chỉnh lại đường dẫn import cho đúng với cấu trúc thư mục của bạn nhé
import ProductImageUpload from "../../../components/ProductImageUpload";

const EditProductScreen = () => {
  // Giả sử đây là dữ liệu sản phẩm bạn đang chỉnh sửa (lấy từ API getProductDetail)
  const [product, setProduct] = useState({
    id: 1,
    name: "Áo Polo Nam",
    price: 350000,
    image: "https://via.placeholder.com/150", // Ảnh hiện tại đang là placeholder
  });

  // Hàm này sẽ được gọi khi upload ảnh thành công
  const handleImageUploaded = (response: any) => {
    // Thông thường backend sẽ trả về cái link ảnh mới
    // Ví dụ response là chuỗi: "http://192.168.1.xxx:8080/uploads/anh-moi.jpg"
    // Ta cập nhật lại state để màn hình tự động hiển thị ảnh mới
    const newImageUrl =
      typeof response === "string" ? response : response.imageUrl;

    setProduct((prev) => ({
      ...prev,
      image: newImageUrl, // Ghi đè ảnh cũ bằng ảnh mới
    }));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chỉnh sửa: {product.name}</Text>

      {/* Gắn Component Upload Ảnh vào đây */}
      <ProductImageUpload
        productId={product.id} // Truyền ID sản phẩm xuống
        currentImageUrl={product.image} // Truyền ảnh hiện tại
        onUploadSuccess={handleImageUploaded} // Bắt sự kiện khi upload thành công
      />

      <View style={styles.infoBox}>
        <Text style={styles.label}>
          Tên sản phẩm: <Text style={styles.value}>{product.name}</Text>
        </Text>
        <Text style={styles.label}>
          Giá:{" "}
          <Text style={styles.value}>{product.price.toLocaleString()} đ</Text>
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#FFFDF2" },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#B45F06",
    marginBottom: 20,
  },
  infoBox: {
    marginTop: 30,
    padding: 16,
    backgroundColor: "#FFF",
    borderRadius: 12,
    elevation: 2,
  },
  label: { fontSize: 16, color: "#64748B", marginBottom: 8 },
  value: { fontWeight: "bold", color: "#1E293B" },
});

export default EditProductScreen;
