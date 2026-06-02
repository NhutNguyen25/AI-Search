<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'name',
        'category',
        'style',
        'season',
        'color',
        'gender',
        'price',
        'image'
    ];

    protected $appends = [
        'image_url'
    ];

    protected $casts = [
        'price' => 'integer'
    ];

    public function getImageUrlAttribute()
    {
        return url('images/products/' . $this->image);
    }
}
