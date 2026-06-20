<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Formation;
use App\Models\Inscription;
use App\Models\Payment;
use App\Models\Event;
use App\Models\User;
use App\Models\Certificate;
use Illuminate\Http\Request;
use Carbon\Carbon;
use DB;

class DashboardController extends Controller
{
    public function apprenantDashboard(Request $request)
    {
        $user = $request->user();

        $activeFormations = $user->inscriptions()
            ->whereIn('status', ['confirmed', 'completed'])
            ->with('formation')
            ->get();

        $pendingPayments = $user->payments()
            ->where('status', 'pending')
            ->sum('amount');

        $certificates = $user->certificates()->count();

        $upcomingEvents = Event::where('status', 'upcoming')
            ->where('start_date', '>', now())
            ->orderBy('start_date')
            ->limit(5)
            ->get();

        $recentActivities = $user->inscriptions()
            ->with('formation')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'active_formations' => $activeFormations,
            'pending_payments' => $pendingPayments,
            'certificates_count' => $certificates,
            'upcoming_events' => $upcomingEvents,
            'recent_activities' => $recentActivities,
            'stats' => [
                'total_formations' => $activeFormations->count(),
                'completed_formations' => $activeFormations->where('status', 'completed')->count(),
                'total_payments' => $user->payments()->sum('amount'),
            ],
        ]);
    }

    public function formateurDashboard(Request $request)
    {
        $user = $request->user();

        // Get formations assigned to this formateur
        $myFormations = Formation::whereHas('users', function ($query) use ($user) {
            $query->where('users.id', $user->id);
        })->withCount('inscriptions')->get();

        $totalStudents = Inscription::whereIn('formation_id', $myFormations->pluck('id'))
            ->where('status', 'confirmed')
            ->count();

        $recentInscriptions = Inscription::whereIn('formation_id', $myFormations->pluck('id'))
            ->with(['user', 'formation'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'my_formations' => $myFormations,
            'total_students' => $totalStudents,
            'recent_inscriptions' => $recentInscriptions,
        ]);
    }

    public function adminDashboard(Request $request)
    {
        // Statistics for the last 30 days
        $thirtyDaysAgo = Carbon::now()->subDays(30);

        $stats = [
            'total_users' => User::count(),
            'new_users' => User::where('created_at', '>=', $thirtyDaysAgo)->count(),
            'total_formations' => Formation::count(),
            'active_formations' => Formation::where('status', 'published')->count(),
            'total_inscriptions' => Inscription::count(),
            'pending_inscriptions' => Inscription::where('status', 'pending')->count(),
            'confirmed_inscriptions' => Inscription::where('status', 'confirmed')->count(),
            'total_payments' => Payment::where('status', 'completed')->sum('amount'),
            'pending_payments' => Payment::where('status', 'pending')->sum('amount'),
            'total_events' => Event::count(),
            'upcoming_events' => Event::where('start_date', '>', now())->count(),
        ];

        // Monthly revenue chart
        $monthlyRevenue = Payment::where('status', 'completed')
            ->where('created_at', '>=', Carbon::now()->subYear())
            ->select(
                DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'),
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Recent inscriptions
        $recentInscriptions = Inscription::with(['user', 'formation'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        // User growth
        $userGrowth = User::where('created_at', '>=', Carbon::now()->subMonths(6))
            ->select(
                DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'),
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return response()->json([
            'stats' => $stats,
            'monthly_revenue' => $monthlyRevenue,
            'recent_inscriptions' => $recentInscriptions,
            'user_growth' => $userGrowth,
        ]);
    }

    public function adminStatistics(Request $request)
    {
        $period = $request->get('period', 'month'); // day, week, month, year

        $startDate = match ($period) {
            'day' => Carbon::now()->subDay(),
            'week' => Carbon::now()->subWeek(),
            'month' => Carbon::now()->subMonth(),
            'year' => Carbon::now()->subYear(),
            default => Carbon::now()->subMonth(),
        };

        return response()->json([
            'inscriptions_by_formation' => Inscription::where('created_at', '>=', $startDate)
                ->select('formation_id', DB::raw('COUNT(*) as count'))
                ->groupBy('formation_id')
                ->with('formation')
                ->get(),

            'inscriptions_by_status' => Inscription::where('created_at', '>=', $startDate)
                ->select('status', DB::raw('COUNT(*) as count'))
                ->groupBy('status')
                ->get(),

            'revenue_by_payment_method' => Payment::where('status', 'completed')
                ->where('created_at', '>=', $startDate)
                ->select('payment_method', DB::raw('SUM(amount) as total'))
                ->groupBy('payment_method')
                ->get(),

            'users_by_city' => User::select('city', DB::raw('COUNT(*) as count'))
                ->groupBy('city')
                ->orderByDesc('count')
                ->limit(10)
                ->get(),
        ]);
    }
}
