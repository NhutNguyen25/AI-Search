import api from "../../api/axios";
// cấu hình loadcal gọi API đến BE
/**
 * Fashion Stylist AI Service
 * Gửi yêu cầu tư vấn thời trang đến AI backend
 */
export const fashionStylistService = {
  /**
   * Gửi tin nhắn đến AI Fashion Stylist và nhận gợi ý phối đồ
   * @param {string} message - Tin nhắn của người dùng
   * @returns {Promise<{markdown: string}>} - Phản hồi Markdown từ AI
   */
  async getRecommendation(message) {
    try {
      const response = await api.post('/stylist/recommend', {
        message: message
      });
      return response.data;
    } catch (error) {
      console.error('Fashion Stylist API Error:', error);
      throw error;
    }
  }
};

export default fashionStylistService;