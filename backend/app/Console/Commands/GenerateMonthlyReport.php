<?php

namespace App\Console\Commands;

use App\Models\Inscription;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use App\Mail\MonthlyReport;
use Carbon\Carbon;

class GenerateMonthlyReport extends Command
{
    protected $signature = 'bma:generate-monthly-report';
    protected $description = 'Génère et envoie le rapport mensuel';

    public function handle()
    {
        $lastMonth = Carbon::now()->subMonth();

        $report = [
            'period' => $lastMonth->format('F Y'),
            'new_users' => User::whereMonth('created_at', $lastMonth->month)->count(),
            'new_inscriptions' => Inscription::whereMonth('created_at', $lastMonth->month)->count(),
            'confirmed_inscriptions' => Inscription::whereMonth('created_at', $lastMonth->month)
                ->where('status', 'confirmed')->count(),
            'total_payments' => Payment::whereMonth('created_at', $lastMonth->month)
                ->where('status', 'completed')->sum('amount'),
            'pending_payments' => Payment::where('status', 'pending')->sum('amount'),
            'formations_stats' => $this->getFormationsStats($lastMonth),
        ];

        // Send to admins
        $admins = User::role('admin')->get();
        foreach ($admins as $admin) {
            Mail::to($admin->email)->send(new MonthlyReport($report));
        }

        $this->info('Rapport mensuel généré et envoyé.');
    }

    private function getFormationsStats($month)
    {
        // Logique pour les statistiques par formation
        return [];
    }
}
