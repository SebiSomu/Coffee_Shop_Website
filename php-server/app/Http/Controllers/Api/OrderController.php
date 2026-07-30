<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Models\Order;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::orderByDesc('order_date')
            ->limit(100)
            ->get();

        return response()->json([
            'success' => true,
            'orders' => $orders,
        ]);
    }

    public function store(StoreOrderRequest $request)
    {
        $order = Order::create([
            'customer_name' => trim($request->string('customer_name')),
            'phone' => trim($request->string('phone')),
            'order_data' => $request->input('order_data'),
            'total_amount' => $request->float('total_amount'),
        ]);

        return response()->json([
            'success' => true,
            'order_id' => $order->id,
            'message' => 'Order saved successfully!',
        ], 201);
    }
}
