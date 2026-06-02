import React, { useState, useEffect } from 'react';

export function ShopPage({ addToCart }) {
  // 1. Khai báo state để chứa danh sách sản phẩm lấy từ DB Seeder
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // 2. Chạy lệnh FETCH để gọi API lấy sản phẩm từ Laravel (Cổng 8001)
  useEffect(() => {
    fetch('http://localhost:8001/api/products')
      .then((res) => res.json())
      .then((data) => {
        // Đổ dữ liệu thật từ Seeder vào state
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi kết nối API lấy sản phẩm: ", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', fontSize: '18px', color: '#888' }}>
         Đang tải danh sách sản phẩm từ hệ thống...
      </div>
    );
  }

  return (
    <>
      <section className="product-shop spad">
        <div className="container">
          <div className="row">
            <div className="col-lg-12 order-1 order-lg-2">
              <div className="product-list">
                <div className="row">
                  
                  {/* Sử dụng vòng lặp map để duyệt qua mảng dữ liệu lấy từ DB */}
                  {products.map((product) => {
                    // Đường dẫn ảnh trong Seeder
                    const productImageUrl = product.image_url || `http://localhost:8001/images/products/${product.image}`;
                    
                    return (
                      <div className="col-lg-4 col-sm-6" key={product.id}>
                        <div className="product-item">
                          <div className="pi-pic">
                            {/* Ảnh động */}
                            <img 
                              src={productImageUrl} 
                              alt={product.name} 
                              style={{ width: '100%', height: '300px', objectFit: 'cover' }}
                            />
                            <div className="sale pp-sale" style={{ textTransform: 'capitalize' }}>
                              {product.season}
                            </div>
                            <div className="icon">
                              <i className="icon_heart_alt" />
                            </div>
                            <ul>
                              {/* Sử dụng "#!" và e.preventDefault() để dọn sạch hoàn toàn các lỗi ESLint */}
                              <li className="w-icon active">
                                <a href="#!" onClick={(e) => { e.preventDefault(); if(addToCart) addToCart(product); }}>
                                  <i className="icon_bag_alt" />
                                </a>
                              </li>
                              <li className="quick-view">
                                <a href="#!" onClick={(e) => { e.preventDefault(); if(addToCart) addToCart(product); }}>
                                  + Add Cart
                                </a>
                              </li>
                              <li className="w-icon">
                                <a href="#!" onClick={(e) => e.preventDefault()}><i className="fa fa-random" /></a>
                              </li>
                            </ul>
                          </div>
                          <div className="pi-text">

                            {/* Thể loại & phong cách động từ Seeder */}
                            <div className="catagory-name" style={{ textTransform: 'uppercase', fontSize: '12px', color: '#b2b2b2' }}>
                              {product.category} | {product.style}
                            </div>
                            <a href="#!" onClick={(e) => e.preventDefault()}>

                              {/* Tên sản phẩm động */}
                              <h5>{product.name}</h5>
                            </a>

                            {/* Giá tiền động được format theo chuẩn Việt Nam */}
                            <div className="product-price">
                              {Number(product.price).toLocaleString('vi-VN')} ₫
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}