<?php
namespace App\Http\Controllers\Shop;
use App\Http\Controllers\Controller;
use App\Services\ReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function __construct(private ReviewService $service) {}

    public function index(int $productId): JsonResponse
    {
        return response()->json($this->service->getProductReviews($productId));
    }

    public function store(Request $request, int $productId): JsonResponse
    {
        $data = $request->validate([
            'rating'  => 'required|integer|min:1|max:5',
            'comment' => 'sometimes|string|max:1000',
        ]);

        $review = $this->service->create(auth()->user(), $productId, $data['rating'], $data['comment'] ?? null);

        return response()->json(['message' => 'Review submitted. Pending approval.', 'review' => $review], 201);
    }
}
