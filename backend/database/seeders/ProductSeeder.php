<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Xóa sạch dữ liệu cũ trước khi nạp dữ liệu mới để tránh bị trùng lặp khi chạy lại seeder
        Product::truncate();

        $products = [
            // Spring collection
            [
                'name' => 'Áo khoác blazer pastel',
                'category' => 'blazer',
                'style' => 'minimalist',
                'season' => 'spring',
                'color' => 'pink',
                'gender' => 'female',
                'price' => 850000,
                'image' => 'product-blazer-pink.jpg'
            ],
            [
                'name' => 'Áo sơ mi linen trắng',
                'category' => 'shirt',
                'style' => 'minimalist',
                'season' => 'spring',
                'color' => 'white',
                'gender' => 'unisex',
                'price' => 450000,
                'image' => 'product-shirt-white.jpg'
            ],
            [
                'name' => 'Váy hoa nhí',
                'category' => 'dress',
                'style' => 'romantic',
                'season' => 'spring',
                'color' => 'floral',
                'gender' => 'female',
                'price' => 680000,
                'image' => 'product-dress-floral.jpg'
            ],
            
            // Summer collection
            [
                'name' => 'Áo thun cotton basic',
                'category' => 'tshirt',
                'style' => 'minimalist',
                'season' => 'summer',
                'color' => 'white',
                'gender' => 'unisex',
                'price' => 250000,
                'image' => 'product-tshirt-white.jpg'
            ],
            [
                'name' => 'Quần short kaki',
                'category' => 'shorts',
                'style' => 'casual',
                'season' => 'summer',
                'color' => 'beige',
                'gender' => 'male',
                'price' => 380000,
                'image' => 'product-shorts-beige.jpg'
            ],
            [
                'name' => 'Váy maxi lụa',
                'category' => 'dress',
                'style' => 'elegant',
                'season' => 'summer',
                'color' => 'blue',
                'gender' => 'female',
                'price' => 920000,
                'image' => 'product-dress-blue.jpg'
            ],
            [
                'name' => 'Áo ba lỗ thể thao',
                'category' => 'tanktop',
                'style' => 'sporty',
                'season' => 'summer',
                'color' => 'gray',
                'gender' => 'unisex',
                'price' => 180000,
                'image' => 'product-tanktop-gray.jpg'
            ],
            
            // Autumn collection
            [
                'name' => 'Áo len cổ lọ',
                'category' => 'sweater',
                'style' => 'minimalist',
                'season' => 'autumn',
                'color' => 'brown',
                'gender' => 'unisex',
                'price' => 550000,
                'image' => 'product-sweater-brown.jpg'
            ],
            [
                'name' => 'Áo khoác da',
                'category' => 'jacket',
                'style' => 'streetwear',
                'season' => 'autumn',
                'color' => 'black',
                'gender' => 'unisex',
                'price' => 1200000,
                'image' => 'product-jacket-black.jpg'
            ],
            [
                'name' => 'Quần jeans ống rộng',
                'category' => 'jeans',
                'style' => 'streetwear',
                'season' => 'autumn',
                'color' => 'blue',
                'gender' => 'unisex',
                'price' => 680000,
                'image' => 'product-jeans-blue.jpg'
            ],
            [
                'name' => 'Áo cardigan len',
                'category' => 'cardigan',
                'style' => 'elegant',
                'season' => 'autumn',
                'color' => 'cream',
                'gender' => 'female',
                'price' => 720000,
                'image' => 'product-cardigan-cream.jpg'
            ],
            
            // Winter collection
            [
                'name' => 'Áo khoác lông vũ',
                'category' => 'jacket',
                'style' => 'casual',
                'season' => 'winter',
                'color' => 'navy',
                'gender' => 'unisex',
                'price' => 1500000,
                'image' => 'product-vest-navy.jpg'
            ],
            [
                'name' => 'Áo len vàng',
                'category' => 'sweater',
                'style' => 'korean',
                'season' => 'winter',
                'color' => 'yellow',
                'gender' => 'female',
                'price' => 400000,
                'image' => 'product-sweater-yellow.jpg'
            ],
            [
                'name' => 'Áo khoác xanh',
                'category' => 'jacket',
                'style' => 'casual',
                'season' => 'winter',
                'color' => 'green',
                'gender' => 'female',
                'price' => 500000,
                'image' => 'product-jacket-green.jpg'
            ],
            [
                'name' => 'Khăn len quàng cổ',
                'category' => 'accessory',
                'style' => 'casual',
                'season' => 'winter',
                'color' => 'red',
                'gender' => 'unisex',
                'price' => 220000,
                'image' => 'product-scarf-red.jpg'
            ],
            
            // Office/Professional
            [
                'name' => 'Áo sơ mi công sở',
                'category' => 'shirt',
                'style' => 'office',
                'season' => 'all',
                'color' => 'white',
                'gender' => 'unisex',
                'price' => 480000,
                'image' => 'product-shirt-office.jpg'
            ],
            [
                'name' => 'Quần tây ống đứng',
                'category' => 'pants',
                'style' => 'office',
                'season' => 'all',
                'color' => 'black',
                'gender' => 'unisex',
                'price' => 550000,
                'image' => 'product-pants-black.jpg'
            ],
            [
                'name' => 'Váy bút chì',
                'category' => 'skirt',
                'style' => 'office',
                'season' => 'all',
                'color' => 'gray',
                'gender' => 'female',
                'price' => 420000,
                'image' => 'product-skirt-gray.jpg'
            ],
            
            // Party/Evening
            [
                'name' => 'Váy dạ hội',
                'category' => 'dress',
                'style' => 'party',
                'season' => 'all',
                'color' => 'black',
                'gender' => 'female',
                'price' => 1800000,
                'image' => 'product-dress-party.jpg'
            ],
            [
                'name' => 'Áo vest sang trọng',
                'category' => 'blazer',
                'style' => 'party',
                'season' => 'all',
                'color' => 'navy',
                'gender' => 'male',
                'price' => 1500000,
                'image' => 'product-vest-navy.jpg'
            ],
        ];

        // Đổ toàn bộ mảng dữ liệu vào database trong 1 câu lệnh duy nhất
        Product::insert($products);
    }
}