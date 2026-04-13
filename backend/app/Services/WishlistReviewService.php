<?php

namespace App\Services;

use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use App\Models\Wishlist;

class WishlistService
{
    public function getWishlist(User $user): \Illuminate\Database\Eloquent\Collection
    {
        return Wishlist::where('user_id', $user->id)
                       ->with(['product:id,name,price,sale_price,images,stock,is_active'])
                       ->get();
    }

    public function toggle(User $user, int $productId): array
    {
        Product::active()->findOrFail($productId);

        $existing = Wishlist::where('user_id', $user->id)
                             ->where('product_id', $productId)
                             ->first();

        if ($existing) {
            $existing->delete();
            return ['action' => 'removed', 'in_wishlist' => false];
        }

        Wishlist::create(['user_id' => $user->id, 'product_id' => $productId]);
        return ['action' => 'added', 'in_wishlist' => true];
    }
}

class ReviewService
{
    public function getProductReviews(int $productId): \Illuminate\Contracts\Pagination\LengthAwarePaginator
    {
        return Review::where('product_id', $productId)
                     ->where('is_approved', true)
                     ->with('user:id,name')
                     ->latest()
                     ->paginate(10);
    }

    public function create(User $user, int $productId, int $rating, ?string $comment): Review
    {
        // Must have purchased the product
        $purchased = \App\Models\OrderItem::whereHas('order', fn($q) =>
            $q->where('user_id', $user->id)
              ->where('status', 'delivered')
        )->where('product_id', $productId)->exists();

        if (!$purchased) {
            abort(403, 'You can only review products you have purchased.');
        }

        // One review per product
        $existing = Review::where('user_id', $user->id)
                          ->where('product_id', $productId)
                          ->first();

        if ($existing) abort(422, 'You have already reviewed this product.');

        return Review::create([
            'user_id'    => $user->id,
            'product_id' => $productId,
            'rating'     => $rating,
            'comment'    => $comment,
            'is_approved'=> false, // Admin must approve
        ]);
    }

    public function approve(int $reviewId): Review
    {
        $review = Review::findOrFail($reviewId);
        $review->update(['is_approved' => true]);
        return $review;
    }
}
