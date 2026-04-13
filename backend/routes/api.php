<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Shop\CartController;
use App\Http\Controllers\Shop\OrderController;
use App\Http\Controllers\Shop\ProductController;
use App\Http\Controllers\Shop\ReviewController;
use App\Http\Controllers\Shop\WishlistController;
use App\Http\Controllers\Admin\AdminAnalyticsController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminProductController;
use Illuminate\Support\Facades\Route;

/*
|──────────────────────────────────────────────────────
|  PUBLIC AUTH ROUTES
|──────────────────────────────────────────────────────
*/
Route::prefix('auth')->group(function () {
    Route::post('/register',         [AuthController::class, 'register'])       ->middleware('throttle:10,1');
    Route::post('/login',            [AuthController::class, 'login'])          ->middleware('throttle:5,1');
    Route::post('/verify-otp',       [AuthController::class, 'verifyOtp'])      ->middleware('throttle:5,1');
    Route::post('/resend-otp',       [AuthController::class, 'resendOtp'])      ->middleware('throttle:3,5');
    Route::post('/forgot-password',  [AuthController::class, 'forgotPassword']) ->middleware('throttle:3,5');
    Route::post('/reset-password',   [AuthController::class, 'resetPassword'])  ->middleware('throttle:5,1');
    Route::post('/refresh',          [AuthController::class, 'refreshToken'])   ->middleware('throttle:10,1');
});

/*
|──────────────────────────────────────────────────────
|  PUBLIC SHOP ROUTES
|──────────────────────────────────────────────────────
*/
Route::prefix('products')->group(function () {
    Route::get('/',              [ProductController::class, 'index']);
    Route::get('/categories',   [ProductController::class, 'categories']);
    Route::get('/{slug}',       [ProductController::class, 'show']);
    Route::get('/{id}/reviews', [ReviewController::class, 'index']);
});

/*
|──────────────────────────────────────────────────────
|  PROTECTED USER ROUTES
|──────────────────────────────────────────────────────
*/
Route::middleware('auth:api')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me',      [AuthController::class, 'me']);

    // Cart
    Route::prefix('cart')->group(function () {
        Route::get('/',          [CartController::class, 'index']);
        Route::post('/',         [CartController::class, 'store']);
        Route::put('/{id}',      [CartController::class, 'update']);
        Route::delete('/{id}',   [CartController::class, 'destroy']);
        Route::delete('/',       [CartController::class, 'clear']);
    });

    // Orders
    Route::prefix('orders')->group(function () {
        Route::get('/',          [OrderController::class, 'index']);
        Route::post('/',         [OrderController::class, 'store']);
        Route::get('/{id}',      [OrderController::class, 'show']);
        Route::post('/{id}/cancel', [OrderController::class, 'cancel']);
    });

    // Wishlist
    Route::prefix('wishlist')->group(function () {
        Route::get('/',          [WishlistController::class, 'index']);
        Route::post('/toggle',   [WishlistController::class, 'toggle']);
    });

    // Reviews
    Route::post('/products/{id}/reviews', [ReviewController::class, 'store']);
});

/*
|──────────────────────────────────────────────────────
|  ADMIN ROUTES
|──────────────────────────────────────────────────────
*/
Route::middleware(['auth:api', 'admin'])->prefix('admin')->group(function () {

    // Analytics & Dashboard
    Route::get('/stats',            [AdminAnalyticsController::class, 'overview']);
    Route::get('/stats/revenue',    [AdminAnalyticsController::class, 'revenue']);
    Route::get('/stats/top-products',[AdminAnalyticsController::class, 'topProducts']);
    Route::get('/stats/categories', [AdminAnalyticsController::class, 'categories']);
    Route::get('/recent-orders',    [AdminAnalyticsController::class, 'recentOrders']);
    Route::get('/users',            [AdminAnalyticsController::class, 'users']);
    Route::get('/reviews/pending',  [AdminAnalyticsController::class, 'pendingReviews']);
    Route::patch('/reviews/{id}/approve', [AdminAnalyticsController::class, 'approveReview']);

    // Products
    Route::get('/products',          [AdminProductController::class, 'index']);
    Route::post('/products',         [AdminProductController::class, 'store']);
    Route::put('/products/{id}',     [AdminProductController::class, 'update']);
    Route::delete('/products/{id}',  [AdminProductController::class, 'destroy']);
    Route::post('/products/{id}/restore', [AdminProductController::class, 'restore']);

    // Orders
    Route::get('/orders',            [AdminOrderController::class, 'index']);
    Route::get('/orders/{id}',       [AdminOrderController::class, 'show']);
    Route::patch('/orders/{id}/status', [AdminOrderController::class, 'updateStatus']);
});
