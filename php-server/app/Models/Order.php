<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'customer_name',
        'phone',
        'order_data',
        'total_amount',
    ];

    protected $casts = [
        'order_data' => 'array',
        'total_amount' => 'float',
        'order_date' => 'datetime',
    ];
}
