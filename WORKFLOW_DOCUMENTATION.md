# Workflow Documentation: AI Fashion Stylist System

## Tổng quan hệ thống

Hệ thống AI Fashion Stylist là một ứng dụng tư vấn thời trang thông minh, kết hợp giữa **Backend (Laravel PHP)** và **Frontend (ReactJS)** để cung cấp trải nghiệm tư vấn thời trang cá nhân hóa thông qua AI.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER INTERFACE                                  │
│                         (ReactJS - change_fashi)                             │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                      ChatStylist Component                           │    │
│  │  - Hiển thị chat interface                                           │    │
│  │  - Nhập yêu cầu tư vấn thời trang                                    │    │
│  │  - Hiển thị kết quả Markdown + Sản phẩm gợi ý                        │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP POST /api/stylist/recommend
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              BACKEND API                                     │
│                         (Laravel - backend)                                  │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                   AISearchController::recommend                      │    │
│  │  - Nhận message từ client                                            │    │
│  │  - Gửi request đến Groq API (LLaMA 3.3 70B)                         │    │
│  │  - Parse Markdown content & Filter JSON                              │    │
│  │  - Query database sản phẩm                                           │    │
│  │  - Trả về markdown + products                                        │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ SQL Query
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATABASE                                        │
│                         (MySQL/SQLite)                                       │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                        products table                                │    │
│  │  - id, name, category, style, season, color, gender, price, image   │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Luồng hoạt động chi tiết

### Bước 1: Người dùng nhập yêu cầu

**File:** `change_fashi/src/components/fashionStylist/ChatStylist.jsx`

```jsx
// Người dùng nhập yêu cầu vào textarea
<inputValue>Phong cách tối giản cho mùa hè</inputValue>

// Khi nhấn nút "Gửi" hoặc Enter
const handleSend = async () => {
  const userMessage = { 
    id: Date.now(), 
    text: inputValue, 
    sender: 'user' 
  };
  setMessages(prev => [...prev, userMessage]);
  
  // Gọi service để gửi request đến backend
  const response = await fashionStylistService.getRecommendation(inputValue);
};
```

### Bước 2: Frontend gửi request đến Backend

**File:** `change_fashi/src/components/services/fashionStylistService.js`

```javascript
export const fashionStylistService = {
  async getRecommendation(message) {
    const response = await api.post('/stylist/recommend', {
      message: message
    });
    return response.data;
  }
};
```

**File:** `change_fashi/src/api/axios.js`

```javascript
const api = axios.create({
  baseURL: "http://127.0.0.1:8001/api",  // Backend API endpoint
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});
```

### Bước 3: Backend nhận request và xử lý

**File:** `backend/routes/api.php`

```php
Route::post('/stylist/recommend', [AISearchController::class, 'recommend']);
```

**File:** `backend/app/Http/Controllers/AISearchController.php`

```php
public function recommend(Request $request)
{
    $message = $request->input('message', $request->input('prompt'));
    
    // Kiểm tra message có tồn tại
    if (!$message) {
        return response()->json([
            'markdown' => 'Vui lòng nhập nội dung cần tư vấn.'
        ]);
    }
    
    // ... tiếp tục xử lý
}
```

### Bước 4: Backend gọi Groq API (AI)

Backend sử dụng **Groq API** với model **LLaMA 3.3 70B Versatile** để phân tích yêu cầu người dùng.

```php
$systemPrompt = <<<PROMPT
Bạn là một Fashion Stylist chuyên nghiệp.
Nhiệm vụ của bạn gồm 2 phần:
1. Đưa ra outfit phù hợp với yêu cầu người dùng bằng định dạng Markdown đẹp
2. Trích xuất các tiêu chí lọc sản phẩm dưới dạng JSON đặt ở CUỐI cùng, 
   bọc trong thẻ [FILTERS]...[/FILTERS]

Định dạng trả về bắt buộc:
(Nội dung tư vấn bằng Markdown ở đây)

// Xuất json và ở trong thẻ FILTERS

[FILTERS]
{
    "category": "",
    "style": "",
    "season": "",
    "color": "",
    "gender": ""
}
[/FILTERS]

Lưu ý:
- style phải khớp với: "minimalist", "casual", "romantic", "elegant", 
  "sporty", "streetwear", "office", "korean", "party"
- season phải khớp with: "spring", "summer", "autumn", "winter", "all"

PROMPT;
// Laravel sử dụng thư viện Http để gửi một yêu cầu (Request) đến máy chủ của Groq  
$response = Http::withHeaders([
    'Authorization' => 'Bearer ' . env('GROQ_API_KEY'),
    'Content-Type' => 'application/json',
])->post('https://api.groq.com/openai/v1/chat/completions', [
    'model' => 'llama-3.3-70b-versatile',
    // đưa cho AI hai nhiệm vụ luận của AI ($systemPrompt) và biến ($message)
    'messages' => [
        ['role' => 'system', 'content' => $systemPrompt],
        ['role' => 'user', 'content' => $message]
    ]
]);
```

### Bước 5: AI trả về kết quả

Ví dụ với yêu cầu: **"Phong cách tối giản cho mùa hè"**

AI sẽ trả về:

```markdown
# Gợi ý Phối Đồ Mùa Hè Phong Cách Tối Giản

## 🌟 Top (Áo)
- **Áo thun cotton basic** màu trắng - Đơn giản, thoáng mát
- **Áo sơ mi linen trắng** - Thanh lịch, dễ phối đồ

## 👖 Bottom (Quần)
- **Quần short kaki** màu beige - Năng động, thoải mái
- **Quần jeans ống rộng** - Thời thượng, dễ mặc

## 👟 Shoes (Giày)
- Giày sneaker trắng
- Sandal quai mảnh

## 💍 Accessories (Phụ kiện)
- Kính mát
- Túi tote màu trung tính

## 📝 Lý do chọn
Phong cách tối giản (minimalist) tập trung vào sự đơn giản, 
tinh tế với các gam màu trung tính như trắng, be, xám. 
Chất liệu cotton và linen là lựa chọn hoàn hảo cho mùa hè 
vì khả năng thấm hút mồ hôi tốt.

[FILTERS]
{
    "category": "",
    "style": "minimalist",
    "season": "summer",
    "color": "white",
    "gender": "unisex"
}
[/FILTERS]
```

### Bước 6: Backend parse kết quả từ AI

```php
$rawContent = $data['choices'][0]['message']['content'] ?? '';

// Tách phần Markdown và phần JSON Filters
$markdown = $rawContent;
$filters = [];

if (preg_match('/\[FILTERS\](.*?)\[\/FILTERS\]/s', $rawContent, $matches)) {
    // Xóa phần thẻ FILTERS khỏi nội dung hiển thị
    $markdown = trim(str_replace($matches[0], '', $rawContent));
    // Parse JSON filters
    $filters = json_decode(trim($matches[1]), true) ?? [];
}
```

### Bước 7: Backend query database sản phẩm

```php
$query = Product::query();

// Áp dụng các bộ lọc từ AI phân tích
if (!empty($filters['category'])) {
    $query->where('category', $filters['category']);
}
if (!empty($filters['style'])) {
    $query->where('style', $filters['style']);
}
if (!empty($filters['season'])) {
    $query->where('season', $filters['season']);
}
if (!empty($filters['color'])) {
    $query->where('color', $filters['color']);
}
if (!empty($filters['gender'])) {
    $query->where('gender', $filters['gender']);
}

// Lấy 8 sản phẩm phù hợp nhất
$products = $query->take(8)->get();

// Nếu không có sản phẩm nào, lấy ngẫu nhiên
if ($products->isEmpty()) {
    $products = Product::inRandomOrder()->take(8)->get();
}
```

### Bước 8: Backend trả về kết quả cho Frontend

```php
return response()->json([
    'markdown' => $markdown,  // Nội dung tư vấn (đã loại bỏ FILTERS tag)
    'products' => $products   // Danh sách sản phẩm gợi ý
]);
```

### Bước 9: Frontend hiển thị kết quả

**File:** `change_fashi/src/components/fashionStylist/ChatStylist.jsx`

```jsx
const response = await fashionStylistService.getRecommendation(inputValue);

setMessages(prev => [...prev, { 
  id: Date.now() + 1, 
  text: response.markdown,        // Hiển thị nội dung Markdown
  products: response.products || [],  // Hiển thị sản phẩm gợi ý
  sender: 'bot',
  isMarkdown: true
}]);
```

Hiển thị trong UI:

```jsx
{message.sender === 'user' ? (
  <p>{message.text}</p>
) : (
  <div className="bot-message-content">
    {/* Hiển thị nội dung Markdown */}
    <ReactMarkdown>
      {message.text}
    </ReactMarkdown>

    {/* Hiển thị danh sách sản phẩm */}
    {message.products && message.products.length > 0 && (
      <div className="product-suggestions">
        <h4>🛍 Gợi ý sản phẩm dành cho bạn</h4>
        <div className="product-grid">
          {message.products.map((product) => (
            <div key={product.id} className="product-card">
              <img src={product.image_url} alt={product.name} />
              <h5>{product.name}</h5>
              <p>{Number(product.price).toLocaleString('vi-VN')} VNĐ</p>
              <button onClick={() => addToCart(product)}>
                🛒 Thêm vào giỏ
              </button>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
)}
```

---

## Sơ đồ luồng dữ liệu hoàn chỉnh

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           COMPLETE DATA FLOW                                  │
└──────────────────────────────────────────────────────────────────────────────┘

1. USER INPUT
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ "Phong cách tối giản cho mùa hè"                                         │
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
2. FRONTEND SERVICE
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ fashionStylistService.getRecommendation(message)                        │
   │ POST http://127.0.0.1:8001/api/stylist/recommend                        │
   │ Body: { "message": "Phong cách tối giản cho mùa hè" }                   │
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
3. BACKEND ROUTE
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ Route::post('/stylist/recommend', [AISearchController::class, 'recommend'])│
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
4. CONTROLLER PROCESSING
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ AISearchController::recommend()                                         │
   │ - Nhận message từ request                                               │
   │ - Xây dựng system prompt                                                │
   │ - Gọi Groq API                                                          │
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
5. GROQ API (AI MODEL)
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ Model: LLaMA 3.3 70B Versatile                                          │
   │ Input: System Prompt + User Message                                     │
   │ Output: Markdown Content + [FILTERS]JSON[/FILTERS]                      │
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
6. PARSE AI RESPONSE
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ - Extract Markdown content (loại bỏ FILTERS tag)                        │
   │ - Parse JSON filters: { style: "minimalist", season: "summer", ... }    │
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
7. DATABASE QUERY
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ Product::query()                                                        │
   │   ->where('style', 'minimalist')                                        │
   │   ->where('season', 'summer')                                           │
   │   ->take(8)                                                             │
   │   ->get()                                                               │
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
8. RESPONSE TO FRONTEND
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ {                                                                       │
   │   "markdown": "# Gợi ý Phối Đồ...\n\n## 🌟 Top...",                    │
   │   "products": [                                                         │
   │     { "id": 1, "name": "Áo thun cotton basic", "price": 250000, ... }, │
   │     { "id": 2, "name": "Áo sơ mi linen trắng", "price": 450000, ... }, │
   │     ...                                                                 │
   │   ]                                                                     │
   │ }                                                                       │
   └─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
9. FRONTEND DISPLAY
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ - Render Markdown content bằng ReactMarkdown                            │
   │ - Display product grid with images, names, prices                       │
   │ - Add "Thêm vào giỏ" buttons                                            │
   └─────────────────────────────────────────────────────────────────────────┘
```

---

## Cấu trúc Database

### Bảng `products`

| Column   | Type    | Description                           |
|----------|---------|---------------------------------------|
| id       | bigint  | Primary key, auto increment           |
| name     | string  | Tên sản phẩm                          |
| category | string  | Danh mục (shirt, dress, jacket, ...)  |
| style    | string  | Phong cách (minimalist, casual, ...)  |
| season   | string  | Mùa (spring, summer, autumn, winter)  |
| color    | string  | Màu sắc                                |
| gender   | string  | Giới tính (male, female, unisex)      |
| price    | integer | Giá tiền (VNĐ)                        |
| image    | string  | Tên file hình ảnh                     |
| created_at | timestamp | Thời gian tạo                     |
| updated_at | timestamp | Thời gian cập nhật                |

### Model Product (`backend/app/Models/Product.php`)

```php
class Product extends Model
{
    protected $fillable = [
        'name', 'category', 'style', 'season', 'color', 'gender', 'price', 'image'
    ];

    protected $appends = ['image_url'];

    // Tự động tạo URL đầy đủ cho hình ảnh
    public function getImageUrlAttribute()
    {
        return url('images/products/' . $this->image);
    }
}
```

---

## Các thành phần chính

### 1. Frontend Components

| Component | Path | Description |
|-----------|------|-------------|
| ChatStylist | `change_fashi/src/components/fashionStylist/ChatStylist.jsx` | Chat interface chính |
| fashionStylistService | `change_fashi/src/components/services/fashionStylistService.js` | Service gọi API |
| axios config | `change_fashi/src/api/axios.js` | Cấu hình axios client |

### 2. Backend Components

| Component | Path | Description |
|-----------|------|-------------|
| AISearchController | `backend/app/Http/Controllers/AISearchController.php` | Controller xử lý AI requests |
| Product Model | `backend/app/Models/Product.php` | Model sản phẩm |
| ProductSeeder | `backend/database/seeders/ProductSeeder.php` | Seeder dữ liệu mẫu |
| API Routes | `backend/routes/api.php` | Định nghĩa routes |

---

## API Endpoints

### 1. AI Recommendation Endpoint

**Endpoint:** `POST /api/stylist/recommend`

**Request Body:**
```json
{
  "message": "Phong cách tối giản cho mùa hè"
}
```

**Response:**
```json
{
  "markdown": "# Gợi ý Phối Đồ...\n\nNội dung Markdown...",
  "products": [
    {
      "id": 1,
      "name": "Áo thun cotton basic",
      "category": "tshirt",
      "style": "minimalist",
      "season": "summer",
      "color": "white",
      "gender": "unisex",
      "price": 250000,
      "image": "product-tshirt-white.jpg",
      "image_url": "http://localhost:8001/images/products/product-tshirt-white.jpg"
    }
  ]
}
```

### 2. Products List Endpoint

**Endpoint:** `GET /api/products`

**Response:** Trả về tất cả sản phẩm trong database

---

## Quick Suggestions (Gợi ý nhanh)

Frontend cung cấp 4 gợi ý nhanh để người dùng có thể click và sử dụng ngay:

```javascript
const quickSuggestions = [
  "Phong cách tối giản cho mùa hè",
  "Đi làm công sở mùa thu",
  "Dự tiệc sang trọng",
  "Đi chơi cuối tuần"
];
```

---

## Quy trình hoạt động tóm tắt

1. **Người dùng** nhập yêu cầu thời trang vào chatbox
2. **Frontend** gửi request POST đến `/api/stylist/recommend`
3. **Backend** nhận message, gọi **Groq API** với system prompt đặc biệt
4. **AI** phân tích và trả về:
   - Nội dung tư vấn định dạng Markdown
   - Bộ lọc sản phẩm dạng JSON trong thẻ `[FILTERS]...[/FILTERS]`
5. **Backend** parse kết quả, tách Markdown và JSON filters
6. **Backend** query database với các filters để lấy sản phẩm phù hợp
7. **Backend** trả về Markdown + Danh sách sản phẩm
8. **Frontend** hiển thị nội dung Markdown và grid sản phẩm
9. **Người dùng** có thể xem chi tiết và thêm sản phẩm vào giỏ

---

## Công nghệ sử dụng

### Backend
- **Framework:** Laravel (PHP)
- **AI API:** Groq (LLaMA 3.3 70B Versatile)
- **Database:** MySQL/SQLite
- **HTTP Client:** Laravel HTTP Facade

### Frontend
- **Framework:** ReactJS
- **HTTP Client:** Axios
- **Markdown Rendering:** react-markdown
- **Styling:** CSS

---

## File Structure

```
final_reactjs/
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   └── Controllers/
│   │   │       └── AISearchController.php      # AI xử lý chính
│   │   └── Models/
│   │       └── Product.php                     # Model sản phẩm
│   ├── database/
│   │   └── seeders/
│   │       └── ProductSeeder.php               # Dữ liệu mẫu
│   ├── routes/
│   │   └── api.php                             # API routes
│   └── .env                                    # Cấu hình (GROQ_API_KEY)
│
└── change_fashi/
    └── src/
        ├── api/
        │   └── axios.js                        # Axios config
        ├── components/
        │   ├── fashionStylist/
        │   │   ├── ChatStylist.jsx             # Chat UI component
        │   │   └── ChatStylist.css
        │   └── services/
        │       └── fashionStylistService.js    # API service
        └── pages/
            └── shop/
                └── ShopPage.jsx                # Trang shop
```

---

## Kết luận

Hệ thống AI Fashion Stylist hoạt động theo mô hình **Request-Response** với sự tích hợp của **AI (Groq/LLaMA)** để phân tích yêu cầu người dùng và tự động trích xuất bộ lọc sản phẩm. Kết quả là một trải nghiệm tư vấn thời trang cá nhân hóa, kết hợp giữa nội dung tư vấn chất lượng và gợi ý sản phẩm phù hợp từ database.