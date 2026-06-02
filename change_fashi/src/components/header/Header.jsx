import React from 'react';

export function Header({ cartItems = [], removeFromCart }) {
  
  // Logic tính toán tự động dựa trên giỏ hàng thật
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <>
      <header className="header-section">
        <div className="header-top">
          <div className="container">
            <div className="ht-left">
              <div className="mail-service">
                <i className="fa fa-envelope" />
                hello.colorlib@gmail.com
              </div>
              <div className="phone-service">
                <i className="fa fa-phone" />
                +65 11.188.888
              </div>
            </div>
            <div className="ht-right">
              <a href="#" className="login-panel"><i className="fa fa-user" />Login</a>
              <div className="lan-selector">
                <select className="language_drop" name="countries" id="countries" style={{width: '120px'}}>
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div className="top-social">
                <a href="#"><i className="ti-facebook" /></a>
                <a href="#"><i className="ti-twitter-alt" /></a>
                <a href="#"><i className="ti-linkedin" /></a>
                <a href="#"><i className="ti-pinterest" /></a>
              </div>
            </div>
          </div>
        </div>
        
        <div className="container">
          <div className="inner-header">
            <div className="row">
              <div className="col-lg-2 col-md-2">
                <div className="logo">
                  <a href="/">
                    <img src="img/logo.png" alt="Logo" />
                  </a>
                </div>
              </div>
              <div className="col-lg-7 col-md-7">
                <div className="advanced-search">
                  <button type="button" className="category-btn">All Categories</button>
                  <form action="#" className="input-group">
                    <input type="text" placeholder="What do you need?" />
                    <button type="button"><i className="ti-search" /></button>
                  </form>
                </div>
              </div>
              <div className="col-lg-3 text-right col-md-3">
                <ul className="nav-right">
                  <li className="heart-icon">
                    <a href="#">
                      <i className="icon_heart_alt" />
                      <span>0</span>
                    </a>
                  </li>
                  
                  {/* GIỎ HÀNG ĐỘNG ĐÃ LIÊN KẾT DATABASE */}
                  <li className="cart-icon">
                    <a href="#">
                      <i className="icon_bag_alt" />
                      {/* Hiển thị tổng số lượng sản phẩm thật */}
                      <span>{totalItems}</span>
                    </a>
                    <div className="cart-hover">
                      <div className="select-items">
                        {cartItems.length > 0 ? (
                          <table>
                            <tbody>
                              {cartItems.map((item) => (
                                <tr key={item.id}>
                                  <td className="si-pic">
                                    {/* Gọi ảnh từ Backend Laravel cổng 8001 */}
                                    <img 
                                      src={`http://localhost:8001/images/products/${item.image}`} 
                                      alt={item.name} 
                                      style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                                    />
                                  </td>
                                  <td className="si-text">
                                    <div className="product-selected">
                                      <p>{Number(item.price).toLocaleString('vi-VN')} ₫ x {item.quantity}</p>
                                      <h6>{item.name}</h6>
                                    </div>
                                  </td>
                                  <td className="si-close" onClick={() => removeFromCart && removeFromCart(item.id)} style={{ cursor: 'pointer' }}>
                                    <i className="ti-close" />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div style={{ padding: '15px', textAlign: 'center', color: '#888' }}>
                            Giỏ hàng của bạn đang trống
                          </div>
                        )}
                      </div>
                      
                      <div className="select-total">
                        <span>total:</span>
                        {/* Tổng tiền tự động tính chuẩn xác */}
                        <h5>{totalPrice.toLocaleString('vi-VN')} ₫</h5>
                      </div>
                      <div className="select-button">
                        <a href="#" className="primary-btn view-card">VIEW CARD</a>
                        <a href="#" className="primary-btn checkout-btn">CHECK OUT</a>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div className="nav-item">
          <div className="container">
            <div className="nav-depart">
              <div className="depart-btn">
                <i className="ti-menu" />
                <span>All departments</span>
                <ul className="depart-hover">
                  <li className="active"><a href="#">Women’s Clothing</a></li>
                  <li><a href="#">Men’s Clothing</a></li>
                  <li><a href="#">Underwear</a></li>
                  <li><a href="#">Kid's Clothing</a></li>
                  <li><a href="#">Brand Fashion</a></li>
                  <li><a href="#">Accessories/Shoes</a></li>
                </ul>
              </div>
            </div>
            <nav className="nav-menu mobile-menu">
              <ul>
                <li className="active"><a href="#">Home</a></li>
                <li><a href="#">Shop</a></li>
                <li><a href="#">Collection</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </nav>
            <div id="mobile-menu-wrap" />
          </div>
        </div>
      </header>
    </>
  );
}