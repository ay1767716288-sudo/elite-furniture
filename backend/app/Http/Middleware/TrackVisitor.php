<?php
namespace App\Http\Middleware;
use App\Services\AnalyticsService;
use Closure;
use Illuminate\Http\Request;

class TrackVisitor
{
    public function __construct(private AnalyticsService $analytics) {}

    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);

        // Only track GET requests to shop routes, skip admin & auth
        if ($request->isMethod('GET') && !$request->is('api/admin/*') && !$request->is('api/auth/*')) {
            try {
                $this->analytics->trackVisitor(
                    $request->ip(),
                    $request->userAgent(),
                    $request->path(),
                    auth()->id()
                );
            } catch (\Throwable) {}
        }

        return $response;
    }
}
