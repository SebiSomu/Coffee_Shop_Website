<?php

namespace App\Http\Requests;

class StoreRatingRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'rating' => ['required', 'integer', 'between:1,5'],
            'customer_name' => ['nullable', 'string', 'max:100'],
            'review_text' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'rating.required' => 'Rating is required and must be numeric',
            'rating.integer' => 'Rating is required and must be numeric',
            'rating.between' => 'Rating must be between 1 and 5',
            'review_text.max' => 'Review text is too long (max 1000 characters)',
        ];
    }
}
