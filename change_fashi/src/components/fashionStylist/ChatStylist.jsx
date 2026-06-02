import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import './ChatStylist.css';
import { fashionStylistService } from '../services/fashionStylistService';

// BƯỚC 1: Nhận hàm addToCart thông qua props truyền từ App.jsx xuống
export const ChatStylist = ({ addToCart }) => {
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Xin chào! Tôi là **Fashion Stylist AI** - chuyên gia tư vấn thời trang cá nhân của bạn. \n\nTôi có thể giúp bạn:\n- Gợi ý phối đồ theo mùa (Xuân, Hạ, Thu, Đông)\n- Tư vấn phong cách (đường phố, công sở, dự tiệc...)\n- Đề xuất màu sắc và phụ kiện phù hợp\n\nHãy cho tôi biết bạn đang tìm kiếm trang phục cho dịp nào nhé!", 
      sender: 'bot',
      isMarkdown: true
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Hàm xử lý khi bấm nút Gửi hoặc Enter
  const handleSend = async () => {
    if (!inputValue.trim()) return;

    // 1. Hiển thị ngay tin nhắn của người dùng lên màn hình
    const userMessage = { 
      id: Date.now(), 
      text: inputValue, 
      sender: 'user' 
    };  
    
    // Hàm để cập nhật lại trạng thái (state) của danh sách tin nhắn
    setMessages(prev => [...prev, userMessage].slice(-3));
    setInputValue('');
    setIsLoading(true);

    try {
      // / 2. Gọi Service gửi dữ liệu qua Backend và nhận về phản hồi từ AI từ Backend
      const response = await fashionStylistService.getRecommendation(inputValue);
      
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        // Chứa đoạn văn bản tư vấn thời trang của AI
        text: response.markdown,
        // Chứa danh sách các món đồ thời trang
        products: response.products || [],
        // đánh dấu hiển thị bên phải 
        sender: 'bot',
        isMarkdown: true
      }]);
    } catch (error) {
      console.error('Error getting recommendation:', error);
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        text: "Xin lỗi, đã có lỗi xảy ra khi kết nối với AI. Vui lòng thử lại sau.", 
        sender: 'bot' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickSuggestions = [
    "Phong cách trường học",
    "Đi làm công sở mùa thu",
    "Dự tiệc sang trọng",
    "Đi chơi cuối tuần"
  ];

  const handleQuickSuggestion = (suggestion) => {
    setInputValue(suggestion);
  };

  return (
    <div className="chat-stylist-container">
      <div className="chat-header">
        <div className="header-content">
          <span className="ai-icon">🤖</span>
          <div className="header-text">
            <h3>Fashion Stylist AI</h3>
            <span className="subtitle">Chuyên gia tư vấn thời trang cá nhân</span>
          </div>
        </div>
      </div>
      
      <div className="chat-messages">
        {messages.map((message) => (
          <div 
            key={message.id} 
            // Hiển thị yêu cầu của bạn dưới dạng một đoạn văn bản <p>
            className={`message ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}
          > 
          {message.sender === 'user' ? (

            // Hiển thị trong UI:
            <p>{message.text}</p>
          ) : (
            <div className="bot-message-content">
              
              {/* Hiển thị nội dung Markdown */}
              {message.isMarkdown ? (
                <div className="markdown-content">
                  <ReactMarkdown>
                    {message.text}
                  </ReactMarkdown>

                  {/* Hiển thị danh sách sản phẩm */}
                  {message.products && message.products.length > 0 && (
                    <div className="product-suggestions">
                      <h4>Gợi ý sản phẩm dành cho bạn</h4>

                      <div className="product-grid">
                        {message.products.map((product) => {
                          const productImageUrl = product.image_url || `http://localhost:8001/images/products/${product.image}`;
                          return (
                            <div key={product.id} className="product-card">
                              <img
                                src={productImageUrl}
                                alt={product.name}
                                className="product-image"
                                loading="lazy"
                              />

                              <h5>{product.name}</h5>
                              <p>{Number(product.price).toLocaleString('vi-VN')} VNĐ</p>

                              <button 
                                className="add-to-cart-btn"
                                onClick={() => addToCart && addToCart(product)}
                                style={{
                                  marginTop: '10px',
                                  padding: '8px 12px',
                                  backgroundColor: '#e7ab3c',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '3px',
                                  cursor: 'pointer',
                                  fontSize: '13px',
                                  fontWeight: '600',
                                  width: '100%'
                                }}
                              >
                                🛒 Thêm vào giỏ
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <p>{message.text}</p>
              )}

            </div>
          )}
          </div>
        ))}
        {isLoading && (
          <div className="message bot-message">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="quick-suggestions">
        {quickSuggestions.map((suggestion, index) => (
          <button 
            key={index}
            className="quick-btn"
            onClick={() => handleQuickSuggestion(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="chat-input-container">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Nhập câu hỏi về thời trang của bạn..."
          className="chat-input"
          rows="1"
        />
        <button 
          onClick={handleSend} 
          className="send-button"
          disabled={isLoading || !inputValue.trim()}
        >
          Gửi
        </button>
      </div>
    </div>
  );
};

export default ChatStylist;