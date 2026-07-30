<?php

use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\RatingController;
use Illuminate\Support\Facades\Route;

Route::get('/orders', [OrderController::class, 'index'])->middleware('admin.password');
Route::post('/orders', [OrderController::class, 'store']);

Route::get('/ratings', [RatingController::class, 'index']);
Route::post('/ratings', [RatingController::class, 'store']);
