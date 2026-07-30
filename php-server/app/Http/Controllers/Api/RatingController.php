<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRatingRequest;
use App\Models\Rating;

class RatingController extends Controller
{
    public function index()
    {
        $ratings = Rating::orderByDesc('created_at')
            ->limit(8)
            ->get();

        return response()->json([
            'success' => true,
            'ratings' => $ratings,
        ]);
    }

    public function store(StoreRatingRequest $request)
    {
        $customerName = $request->filled('customer_name')
            ? trim($request->string('customer_name'))
            : 'Anonymous';

        $rating = Rating::create([
            'customer_name' => $customerName,
            'rating' => $request->integer('rating'),
            'review_text' => $request->input('review_text', ''),
        ]);

        return response()->json([
            'success' => true,
            'rating_id' => $rating->id,
            'message' => 'Thank you for your feedback!',
        ], 201);
    }
}
