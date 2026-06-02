<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Models\Product;

class AISearchController extends Controller
{
    // AI Outfit Recommendation
    public function recommend(Request $request)
    {
        // lấy dữ liệu đầu vào từ Frontend, có thể là 'message' hoặc 'prompt' 
        $message = $request->input('message', $request->input('prompt'));

        if (!$message) {
            return response()->json([
                'markdown' => 'Vui lòng nhập nội dung cần tư vấn.'
            ]);
        }

        // BƯỚC 1: Sử dụng Hệ thống Prompt tối ưu bắt AI bóc tách bộ lọc cùng lúc với viết Markdown
        $systemPrompt = <<<PROMPT
Bạn là một Fashion Stylist chuyên nghiệp.
Nhiệm vụ của bạn gồm 2 phần:
1. Đưa ra outfit phù hợp với yêu cầu người dùng bằng định dạng Markdown đẹp, chia bố cục rõ ràng: Top, Bottom, Shoes, Accessories, Reason.
2. Trích xuất các tiêu chí lọc sản phẩm dưới dạng JSON đặt ở CUỐI cùng của câu trả lời, bọc trong thẻ [FILTERS]...[/FILTERS].

Định dạng trả về bắt buộc có dạng cấu trúc như sau:
(Nội dung tư vấn bằng Markdown ở đây)

[FILTERS]
{
    "category": "",
    "style": "",
    "season": "",
    "color": "",
    "gender": ""
}
[/FILTERS]

Lưu ý giá trị trong JSON lọc:
- style phải khớp với: "minimalist", "casual", "romantic", "elegant", "sporty", "streetwear", "office", "korean", "party"
- season phải khớp với: "spring", "summer", "autumn", "winter", "all"
- Nếu không có tiêu chí nào, hãy để chuỗi rỗng "". Chỉ trả lời liên quan thời trang bằng Tiếng Việt.
PROMPT;

        // Laravel sử dụng thư viện Http để gửi một yêu cầu (Request) đến máy chủ của Groq  
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . env('GROQ_API_KEY'),
            'Content-Type' => 'application/json',
        ])->post('https://api.groq.com/openai/v1/chat/completions', [
            'model' => 'llama-3.3-70b-versatile',

            // đưa cho AI hai nhiệm vụ luật đã định hình ($systemPrompt) và biến chứa dữ liệu của user ($message)
            'messages' => [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => $message]
            ]
        ]);

        $data = $response->json();

        if (!$response->successful()) {
            return response()->json(['error' => true, 'status' => $response->status(), 'response' => $data]);
        }

        $rawContent = $data['choices'][0]['message']['content'] ?? '';

        // BƯỚC 2: Tách phần văn bản Markdown và phần JSON Bộ lọc riêng ra
        $markdown = $rawContent;
        $filters = [];

        if (preg_match('/\[FILTERS\](.*?)\[\/FILTERS\]/s', $rawContent, $matches)) {
            // tách chữ và thẻ ra ở trên và chữ gợi ý dưới là sản phẩm gợi ý
            $markdown = trim(str_replace($matches[0], '', $rawContent));
            $filters = json_decode(trim($matches[1]), true) ?? [];
        }

        // BƯỚC 3: Tạo Query động dựa trên phân tích thực tế của AI
        $query = Product::query();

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
        if (!empty($filters['kilogam'])) {
            $query->where('weight', $filters['kilogam']);
        }

        // SỬA TẠI ĐÂY: Lấy dữ liệu ra trước rồi mới check để tránh lỗi trùng lặp Query
        $products = $query->take(4)->get();

        if ($products->isEmpty()) {
            $products = Product::inRandomOrder()->take(4)->get();
        }

        // gom toàn bộ kết quả đã xử lý xong xuôi để "nén"
        // thành một gói dữ liệu dạng JSON và gửi trả về cho Frontend (giao diện người dùng).
        return response()->json([
            'markdown' => $markdown,
            'products' => $products
        ]);
    }
}