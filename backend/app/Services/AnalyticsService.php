<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Visitor;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    // ── Dashboard Overview ───────────────────────────────────
    public function overview(): array
    {
        $totalUsers    = User::where('role', 'user')->count();
        $totalVisitors = Visitor::distinct('ip_address')->count('ip_address');
        $totalOrders   = Order::whereNotIn('status', ['cancelled'])->count();
        $totalRevenue  = Order::where('status', 'delivered')->sum('total');
        $conversionRate = $totalVisitors > 0
            ? round(($totalOrders / $totalVisitors) * 100, 2)
            : 0;

        // Month-over-month comparison
        $lastMonthRevenue = Order::where('status', 'delivered')
            ->whereBetween('created_at', [now()->subMonth()->startOfMonth(), now()->subMonth()->endOfMonth()])
            ->sum('total');

        $thisMonthRevenue = Order::where('status', 'delivered')
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->sum('total');

        $revenueGrowth = $lastMonthRevenue > 0
            ? round((($thisMonthRevenue - $lastMonthRevenue) / $lastMonthRevenue) * 100, 1)
            : 0;

        return [
            'total_users'       => $totalUsers,
            'total_visitors'    => $totalVisitors,
            'total_orders'      => $totalOrders,
            'total_revenue'     => round($totalRevenue, 2),
            'conversion_rate'   => $conversionRate,
            'revenue_growth'    => $revenueGrowth,
            'pending_orders'    => Order::where('status', 'pending')->count(),
            'low_stock_products'=> Product::where('stock', '<=', 5)->where('is_active', true)->count(),
        ];
    }

    // ── Revenue Over Time ────────────────────────────────────
    public function revenueOverTime(string $period = 'monthly'): array
    {
        $format = match ($period) {
            'daily'   => '%Y-%m-%d',
            'weekly'  => '%Y-%u',
            'monthly' => '%Y-%m',
            default   => '%Y-%m',
        };

        $startDate = match ($period) {
            'daily'   => now()->subDays(30),
            'weekly'  => now()->subWeeks(12),
            'monthly' => now()->subMonths(12),
            default   => now()->subMonths(12),
        };

        return Order::select(
                DB::raw("DATE_FORMAT(created_at, '{$format}') as period"),
                DB::raw('SUM(total) as revenue'),
                DB::raw('COUNT(*) as orders')
            )
            ->where('status', 'delivered')
            ->where('created_at', '>=', $startDate)
            ->groupBy('period')
            ->orderBy('period')
            ->get()
            ->toArray();
    }

    // ── Top Selling Products ─────────────────────────────────
    public function topProducts(int $limit = 10): array
    {
        return DB::table('order_items')
            ->select(
                'product_id',
                'product_name',
                DB::raw('SUM(quantity) as total_sold'),
                DB::raw('SUM(total_price) as total_revenue')
            )
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->whereNotIn('orders.status', ['cancelled'])
            ->groupBy('product_id', 'product_name')
            ->orderByDesc('total_sold')
            ->limit($limit)
            ->get()
            ->toArray();
    }

    // ── Category Distribution ────────────────────────────────
    public function categoryDistribution(): array
    {
        return Product::select('category', DB::raw('COUNT(*) as count'))
            ->where('is_active', true)
            ->groupBy('category')
            ->orderByDesc('count')
            ->get()
            ->toArray();
    }

    // ── Orders by Status ─────────────────────────────────────
    public function ordersByStatus(): array
    {
        return Order::select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->get()
            ->toArray();
    }

    // ── Recent Orders ────────────────────────────────────────
    public function recentOrders(int $limit = 10): array
    {
        return Order::with(['user:id,name,email', 'items'])
            ->latest()
            ->limit($limit)
            ->get()
            ->toArray();
    }

    // ── Track Visitor ────────────────────────────────────────
    public function trackVisitor(string $ip, ?string $userAgent, ?string $page, ?int $userId): void
    {
        // Only store one visit per IP per hour to avoid spam
        $recent = Visitor::where('ip_address', $ip)
                         ->where('created_at', '>=', now()->subHour())
                         ->where('page', $page)
                         ->exists();

        if (!$recent) {
            Visitor::create([
                'ip_address' => $ip,
                'user_agent' => $userAgent ? substr($userAgent, 0, 255) : null,
                'page'       => $page,
                'user_id'    => $userId,
                'session_id' => session()->getId(),
            ]);
        }
    }
}
