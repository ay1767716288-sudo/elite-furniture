<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\User;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAnalyticsController extends Controller
{
    public function __construct(private AnalyticsService $analytics) {}

    public function overview(): JsonResponse
    {
        return response()->json($this->analytics->overview());
    }

    public function revenue(Request $request): JsonResponse
    {
        $period = $request->validate(['period' => 'sometimes|in:daily,weekly,monthly'])['period'] ?? 'monthly';
        return response()->json($this->analytics->revenueOverTime($period));
    }

    public function topProducts(): JsonResponse
    {
        return response()->json($this->analytics->topProducts());
    }

    public function categories(): JsonResponse
    {
        return response()->json($this->analytics->categoryDistribution());
    }

    public function recentOrders(): JsonResponse
    {
        return response()->json($this->analytics->recentOrders());
    }

    public function users(Request $request): JsonResponse
    {
        $users = User::where('role', 'user')
            ->when($request->search, fn($q) =>
                $q->where('name',  'like', '%'.$request->search.'%')
                  ->orWhere('email','like', '%'.$request->search.'%')
            )
            ->latest()
            ->paginate(20);

        return response()->json($users);
    }

    public function pendingReviews(): JsonResponse
    {
        $reviews = Review::where('is_approved', false)
            ->with(['user:id,name', 'product:id,name'])
            ->latest()
            ->paginate(20);

        return response()->json($reviews);
    }

    public function approveReview(int $id): JsonResponse
    {
        Review::findOrFail($id)->update(['is_approved' => true]);
        return response()->json(['message' => 'Review approved.']);
    }
}
