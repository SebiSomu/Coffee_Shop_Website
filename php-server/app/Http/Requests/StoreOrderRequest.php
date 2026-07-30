<?php

namespace App\Http\Requests;

class StoreOrderRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'customer_name' => ['required', 'string', 'min:3', 'max:100'],
            'phone' => ['required', 'regex:/^0[2-9][0-9]{8}$/'],
            'order_data' => ['required', 'array', 'min:1'],
            'total_amount' => ['required', 'numeric', 'min:0.01', 'max:10000'],
        ];
    }

    public function messages(): array
    {
        return [
            'customer_name.min' => 'Customer name must be between 3 and 100 characters',
            'customer_name.max' => 'Customer name must be between 3 and 100 characters',
            'phone.regex' => 'Invalid phone number format',
            'order_data.array' => 'Order data must be a non-empty array',
            'order_data.min' => 'Order data must be a non-empty array',
            'total_amount.min' => 'Invalid total amount (must be between 0 and 10000 RON)',
            'total_amount.max' => 'Invalid total amount (must be between 0 and 10000 RON)',
        ];
    }
}
