<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AISearchController;
use App\Models\Product; // Nhớ bổ sung dòng import model này nha

// Đường truyền mạng Axios gửi yêu cầu bằng phương thức POST lên địa chỉ /stylist/recommend
// gọi AISearchController xử lí và trả về recomend (hàm trong AISearchController)
Route::post('/stylist/recommend', [AISearchController::class, 'recommend']);

// THÊM ĐOẠN ROUTE NÀY VÀO DƯỚI
Route::get('/products', function () {
    return response()->json(Product::all());
});