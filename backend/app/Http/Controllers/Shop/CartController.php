<?php
namespace App\Http\Controllers\Shop;
use App\Http\Controllers\Controller;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(private CartService $service) {}

    public function index(): JsonResponse
    {
        return response()->json($this->service->getCart(auth()->user()));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => 'required|integer|exists:products,id',
            'quantity'   => 'required|integer|min:1|max:20',
        ]);
        $item = $this->service->addItem(auth()->user(), $data['product_id'], $data['quantity']);
        return response()->json(['message' => 'Added to cart.', 'item' => $item], 201);
    }

    public function update(Request $request, int $cartItemId): JsonResponse
    {
        $data = $request->validate(['quantity' => 'required|integer|min:1|max:20']);
        $item = $this->service->updateItem(auth()->user(), $cartItemId, $data['quantity']);
        return response()->json(['message' => 'Cart updated.', 'item' => $item]);
    }

    public function destroy(int $cartItemId): JsonResponse
    {
        $this->service->removeItem(auth()->user(), $cartItemId);
        return response()->json(['message' => 'Item removed.']);
    }

    public function clear(): JsonResponse
    {
        $this->service->clearCart(auth()->user());
        return response()->json(['message' => 'Cart cleared.']);
    }
}
