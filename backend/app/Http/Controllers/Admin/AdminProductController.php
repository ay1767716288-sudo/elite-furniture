<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminProductController extends Controller
{
    public function __construct(private ProductService $service) {}

    public function index(Request $request): JsonResponse
    {
        $products = Product::withTrashed()
            ->when($request->search, fn($q) => $q->where('name', 'like', '%'.$request->search.'%'))
            ->when($request->category, fn($q) => $q->where('category', $request->category))
            ->latest()
            ->paginate(20);

        return response()->json($products);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'required|string|max:5000',
            'price'       => 'required|numeric|min:0|max:999999',
            'sale_price'  => 'sometimes|nullable|numeric|min:0|lt:price',
            'stock'       => 'required|integer|min:0',
            'category'    => 'required|string|max:100',
            'is_featured' => 'sometimes|boolean',
            'is_active'   => 'sometimes|boolean',
            'images.*'    => 'sometimes|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $images  = $request->file('images', []);
        $product = $this->service->create($data, $images);

        return response()->json(['message' => 'Product created.', 'product' => $product], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $data = $request->validate([
            'name'        => 'sometimes|string|max:255',
            'description' => 'sometimes|string|max:5000',
            'price'       => 'sometimes|numeric|min:0|max:999999',
            'sale_price'  => 'sometimes|nullable|numeric|min:0',
            'stock'       => 'sometimes|integer|min:0',
            'category'    => 'sometimes|string|max:100',
            'is_featured' => 'sometimes|boolean',
            'is_active'   => 'sometimes|boolean',
            'images.*'    => 'sometimes|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $images  = $request->file('images', []);
        $product = $this->service->update($product, $data, $images);

        return response()->json(['message' => 'Product updated.', 'product' => $product]);
    }

    public function destroy(int $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $this->service->delete($product);
        return response()->json(['message' => 'Product deleted.']);
    }

    public function restore(int $id): JsonResponse
    {
        Product::withTrashed()->findOrFail($id)->restore();
        return response()->json(['message' => 'Product restored.']);
    }
}
