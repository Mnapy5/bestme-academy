<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckRole
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        if (!$request->user() || !in_array($request->user()->role, $roles)) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Accès non autorisé. Rôle requis : ' . implode(', ', $roles)
                ], 403);
            }
            abort(403, 'Accès non autorisé.');
        }

        return $next($request);
    }
}
