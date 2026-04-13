<?php
namespace App\Http\Controllers\Shop;
use App\Http\Controllers\Controller;
use App\Services\WishlistService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function __construct(private WishlistService $service) {}

    public function index(): JsonResponse
    {
        return response()->json(['wishlist' => $this->service->getWishlist(auth()->user())]);
    }

    public function toggle(Request $request): JsonResponse
    {
        $data   = $request->validate(['product_id' => 'required|integer|exists:products,id']);
        $result = $this->service->toggle(auth()->user(), $data['product_id']);
        return response()->json($result);
    }
}
