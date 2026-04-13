<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminOrderController extends Controller
{
    public function __construct(private OrderService $service) {}

    public function index(Request $request): JsonResponse
    {
        $orders = Order::with(['user:id,name,email', 'items'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->search, fn($q) =>
                $q->where('order_number', 'like', '%'.$request->search.'%')
                  ->orWhereHas('user', fn($u) => $u->where('email', 'like', '%'.$request->search.'%'))
            )
            ->latest()
            ->paginate(20);

        return response()->json($orders);
    }

    public function show(int $id): JsonResponse
    {
        $order = Order::with(['user', 'items'])->findOrFail($id);
        return response()->json(['order' => $order]);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $data  = $request->validate(['status' => 'required|in:pending,confirmed,shipped,delivered,cancelled']);
        $order = Order::findOrFail($id);
        $order = $this->service->updateStatus($order, $data['status']);
        return response()->json(['message' => 'Order status updated.', 'order' => $order]);
    }
}
