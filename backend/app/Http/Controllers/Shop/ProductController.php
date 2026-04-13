<?php

namespace App\Http\Controllers\Shop;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(private ProductService $service) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search'   => 'sometimes|string|max:100',
            'category' => 'sometimes|string|max:100',
            'min_price'=> 'sometimes|numeric|min:0',
            'max_price'=> 'sometimes|numeric|min:0',
            'in_stock' => 'sometimes|boolean',
            'featured' => 'sometimes|boolean',
            'sort'     => 'sometimes|in:price,created_at,name',
            'dir'      => 'sometimes|in:asc,desc',
            'per_page' => 'sometimes|integer|min:1|max:50',
        ]);

        $products = $this->service->list($filters);

        return response()->json($products);
    }

    public function show(string $slug): JsonResponse
    {
        $product = Product::active()
            ->where('slug', $slug)
            ->with(['reviews' => fn($q) => $q->approved()->with('user:id,name')->latest()->limit(5)])
            ->firstOrFail();

        return response()->json([
            'product'          => $product,
            'average_rating'   => $product->average_rating,
            'discount_percent' => $product->discount_percentage,
            'current_price'    => $product->current_price,
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = Product::active()
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return response()->json(['categories' => $categories]);
    }
}
