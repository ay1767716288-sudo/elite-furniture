<?php

namespace App\Services;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;

class CartService
{
    // ── Get Cart ─────────────────────────────────────────────
    public function getCart(User $user): array
    {
        $items = CartItem::where('user_id', $user->id)
                         ->with(['product' => fn($q) => $q->select(
                             'id','name','price','sale_price','stock','images','is_active'
                         )])
                         ->get();

        $subtotal = $items->sum(fn($item) => $item->product->current_price * $item->quantity);

        return [
            'items'         => $items,
            'subtotal'      => round($subtotal, 2),
            'shipping_cost' => $subtotal >= 500 ? 0 : 50,
            'total'         => round($subtotal >= 500 ? $subtotal : $subtotal + 50, 2),
            'count'         => $items->sum('quantity'),
        ];
    }

    // ── Add to Cart ──────────────────────────────────────────
    public function addItem(User $user, int $productId, int $quantity): CartItem
    {
        $product = Product::active()->findOrFail($productId);

        if ($product->stock < $quantity) {
            abort(422, "Only {$product->stock} item(s) available in stock.");
        }

        $existing = CartItem::where('user_id', $user->id)
                             ->where('product_id', $productId)
                             ->first();

        if ($existing) {
            $newQty = $existing->quantity + $quantity;

            if ($product->stock < $newQty) {
                abort(422, "Cannot add more. Only {$product->stock} item(s) available.");
            }

            $existing->update(['quantity' => $newQty]);
            return $existing->fresh('product');
        }

        return CartItem::create([
            'user_id'    => $user->id,
            'product_id' => $productId,
            'quantity'   => $quantity,
        ])->load('product');
    }

    // ── Update Quantity ──────────────────────────────────────
    public function updateItem(User $user, int $cartItemId, int $quantity): CartItem
    {
        $item = CartItem::where('id', $cartItemId)
                        ->where('user_id', $user->id)
                        ->firstOrFail();

        if ($item->product->stock < $quantity) {
            abort(422, "Only {$item->product->stock} item(s) available in stock.");
        }

        $item->update(['quantity' => $quantity]);
        return $item->fresh('product');
    }

    // ── Remove Item ──────────────────────────────────────────
    public function removeItem(User $user, int $cartItemId): void
    {
        CartItem::where('id', $cartItemId)
                ->where('user_id', $user->id)
                ->delete();
    }

    // ── Clear Cart ───────────────────────────────────────────
    public function clearCart(User $user): void
    {
        CartItem::where('user_id', $user->id)->delete();
    }
}
