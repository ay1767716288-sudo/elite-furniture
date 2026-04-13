<?php
namespace App\Http\Controllers\Shop;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private OrderService $service) {}

    public function index(): JsonResponse
    {
        $orders = Order::where('user_id', auth()->id())
                       ->with('items')
                       ->latest()
                       ->paginate(10);
        return response()->json($orders);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'shipping_address.name'    => 'required|string|max:100',
            'shipping_address.phone'   => 'required|string|max:20',
            'shipping_address.address' => 'required|string|max:255',
            'shipping_address.city'    => 'required|string|max:100',
            'notes'                    => 'sometimes|string|max:500',
        ]);

        $order = $this->service->createFromCart(
            auth()->user(),
            $data['shipping_address'],
            $data['notes'] ?? null
        );

        return response()->json(['message' => 'Order placed successfully.', 'order' => $order], 201);
    }

    public function show(int $id): JsonResponse
    {
        $order = Order::where('id', $id)
                      ->where('user_id', auth()->id())
                      ->with('items')
                      ->firstOrFail();
        return response()->json(['order' => $order]);
    }

    public function cancel(int $id): JsonResponse
    {
        $order = Order::where('id', $id)->where('user_id', auth()->id())->firstOrFail();
        $this->service->cancel($order, auth()->user());
        return response()->json(['message' => 'Order cancelled.']);
    }
}
