<?php

namespace App\Services;

use App\Models\CartItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class OrderService
{
    // ── Create Order from Cart ───────────────────────────────
    public function createFromCart(User $user, array $shippingAddress, ?string $notes = null): Order
    {
        $cartItems = CartItem::where('user_id', $user->id)
                             ->with('product')
                             ->get();

        if ($cartItems->isEmpty()) abort(422, 'Cart is empty.');

        // Validate stock
        foreach ($cartItems as $item) {
            if (!$item->product->is_active) {
                abort(422, "Product '{$item->product->name}' is no longer available.");
            }
            if ($item->product->stock < $item->quantity) {
                abort(422, "Insufficient stock for '{$item->product->name}'.");
            }
        }

        return DB::transaction(function () use ($user, $cartItems, $shippingAddress, $notes) {
            $subtotal = 0;

            $order = Order::create([
                'user_id'          => $user->id,
                'order_number'     => Order::generateOrderNumber(),
                'status'           => Order::STATUS_PENDING,
                'subtotal'         => 0,
                'shipping_cost'    => 0,
                'total'            => 0,
                'shipping_address' => $shippingAddress,
                'notes'            => $notes,
            ]);

            foreach ($cartItems as $item) {
                $unitPrice  = $item->product->current_price;
                $totalPrice = $unitPrice * $item->quantity;
                $subtotal  += $totalPrice;

                OrderItem::create([
                    'order_id'      => $order->id,
                    'product_id'    => $item->product_id,
                    'product_name'  => $item->product->name,
                    'product_image' => $item->product->images[0] ?? null,
                    'quantity'      => $item->quantity,
                    'unit_price'    => $unitPrice,
                    'total_price'   => $totalPrice,
                ]);

                // Decrement stock
                $item->product->decrement('stock', $item->quantity);
            }

            $shippingCost = $subtotal >= 500 ? 0 : 50; // Free shipping above 500
            $total        = $subtotal + $shippingCost;

            $order->update([
                'subtotal'      => $subtotal,
                'shipping_cost' => $shippingCost,
                'total'         => $total,
            ]);

            // Clear cart
            CartItem::where('user_id', $user->id)->delete();

            // Send confirmation email
            $user->notify(new \App\Notifications\OrderConfirmationNotification($order));

            return $order->load('items');
        });
    }

    // ── Cancel Order ─────────────────────────────────────────
    public function cancel(Order $order, User $user): void
    {
        if ($order->user_id !== $user->id && !$user->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        if (!in_array($order->status, [Order::STATUS_PENDING, Order::STATUS_CONFIRMED])) {
            abort(422, 'Order cannot be cancelled at this stage.');
        }

        DB::transaction(function () use ($order) {
            // Restore stock
            foreach ($order->items as $item) {
                Product::where('id', $item->product_id)
                       ->increment('stock', $item->quantity);
            }

            $order->update(['status' => Order::STATUS_CANCELLED]);
        });
    }

    // ── Update Status (admin only) ───────────────────────────
    public function updateStatus(Order $order, string $status): Order
    {
        $validTransitions = [
            Order::STATUS_PENDING   => [Order::STATUS_CONFIRMED, Order::STATUS_CANCELLED],
            Order::STATUS_CONFIRMED => [Order::STATUS_SHIPPED,   Order::STATUS_CANCELLED],
            Order::STATUS_SHIPPED   => [Order::STATUS_DELIVERED],
            Order::STATUS_DELIVERED => [],
            Order::STATUS_CANCELLED => [],
        ];

        if (!in_array($status, $validTransitions[$order->status] ?? [])) {
            abort(422, "Cannot transition from '{$order->status}' to '{$status}'.");
        }

        $order->update(['status' => $status]);
        return $order->fresh('items');
    }
}
