<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rating extends Model
{
    protected $fillable = [
        'customer_name',
        'rating',
        'review_text',
    ];

    protected $casts = [
        'rating' => 'integer',
    ];
}
