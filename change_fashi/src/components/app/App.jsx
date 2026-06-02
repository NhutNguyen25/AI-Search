import React, { useState } from "react";
import "./App.css";

// Components
import { Header } from "../header/Header";
import { Footer } from "../footer/Footer";
import { Partner } from "../partner/Partner";
import { BreadSection } from "../bread_crumber/bread";

// Pages
import { ShopPage } from "../../pages/shop/ShopPage";
import { ChatStylist } from "../fashionStylist/ChatStylist";

function App() {
  // 1. Tạo State lưu trữ danh sách sản phẩm trong giỏ hàng
  const [cartItems, setCartItems] = useState([]);

  // 2. Hàm thêm sản phẩm vào giỏ hàng (sẽ truyền xuống ChatStylist)
  const addToCart = (product) => {
    setCartItems((prevItems) => {
      // Kiểm tra sản phẩm đã tồn tại trong giỏ hàng chưa
      const isExist = prevItems.find((item) => item.id === product.id);

      if (isExist) {
        // Nếu đã có, tăng số lượng (quantity) lên 1
        return prevItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      // Nếu chưa có, thêm mới sản phẩm vào mảng và đặt số lượng là 1
      return [...prevItems, { ...product, quantity: 1 }];
    });
  };

  // 3. Hàm xóa sản phẩm khỏi giỏ hàng (sẽ truyền xuống Header)
  const removeFromCart = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  return (
    <>
      {/* Truyền dữ liệu giỏ hàng và hàm xóa lên Header */}
      <Header cartItems={cartItems} removeFromCart={removeFromCart} />
      
      <BreadSection />
      
      {/* Truyền hàm thêm vào giỏ vào ChatStylist */}
      <ChatStylist addToCart={addToCart} />
      
      <ShopPage />
      <Partner />
      <Footer />
    </>
  );
}

export default App;