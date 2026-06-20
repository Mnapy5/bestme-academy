<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class CacheResponse
{
    public function handle(Request $request, Closure $next, $minutes = 60)
    {
        // Skip cache for authenticated users or non-GET requests
        if ($request->user() || !$request->isMethod('GET')) {
            return $next($request);
        }

        $key = 'response:' . sha1($request->fullUrl());

        if (Cache::has($key)) {
            return response(Cache::get($key))
                ->header('X-Cache', 'HIT');
        }

        $response = $next($request);

        if ($response->status() === 200) {
            Cache::put($key, $response->getContent(), $minutes * 60);
        }

        return $response->header('X-Cache', 'MISS');
    }
}
