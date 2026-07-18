<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Formation;
use App\Models\Inscription;
use App\Models\Payment;

class DashboardController extends Controller
{
    /**
     * Statistiques pour le dashboard admin
     */
    public function admin(Request $request)
    {
        $stats = [
            'total_users' => User::count(),
            'new_users' => User::whereMonth('created_at', now()->month)->count(),
            'active_formations' => Formation::where('status', 'published')->count(),
            'total_formations' => Formation::count(),
            'total_inscriptions' => Inscription::count(),
            'pending_inscriptions' => Inscription::where('status', 'pending')->count(),
            'total_payments' => Payment::where('status', 'completed')->sum('amount'),
            'pending_payments' => Payment::where('status', 'pending')->sum('amount'),
            'monthly_revenue' => $this->getMonthlyRevenue(),
            'user_growth' => $this->getUserGrowth(),
            'recent_inscriptions' => Inscription::with(['user', 'formation'])
                ->latest()
                ->limit(5)
                ->get(),
        ];

        return response()->json(['stats' => $stats]);
    }

    /**
     * Revenus mensuels (12 derniers mois)
     */
    private function getMonthlyRevenue()
    {
        $revenue = [];
        for ($i = 11; $i >= 0; $i--) {
            $month = now()->subMonths($i);
            $amount = Payment::where('status', 'completed')
                ->whereYear('created_at', $month->year)
                ->whereMonth('created_at', $month->month)
                ->sum('amount');

            $revenue[] = [
                'month' => $month->format('M Y'),
                'total' => $amount,
            ];
        }

        return $revenue;
    }

    /**
     * Croissance utilisateurs (12 derniers mois)
     */
    private function getUserGrowth()
    {
        $growth = [];
        for ($i = 11; $i >= 0; $i--) {
            $month = now()->subMonths($i);
            $count = User::whereYear('created_at', $month->year)
                ->whereMonth('created_at', $month->month)
                ->count();

            $growth[] = [
                'month' => $month->format('M Y'),
                'count' => $count,
            ];
        }

        return $growth;
    }
}
