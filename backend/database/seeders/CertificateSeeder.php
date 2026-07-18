<?php

namespace Database\Seeders;

use App\Models\Certificate;
use App\Models\Inscription;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class CertificateSeeder extends Seeder
{
    public function run(): void
    {
        // Récupérer les inscriptions complétées
        $completedInscriptions = Inscription::where('status', 'completed')
            ->where('is_paid', true)
            ->get();

        if ($completedInscriptions->isEmpty()) {
            $this->command->info('Aucune inscription complétée trouvée. Créez d\'abord des inscriptions.');
            return;
        }

        $grades = ['Excellent', 'Très Bien', 'Bien', 'Satisfaisant'];
        $certificateData = [];

        foreach ($completedInscriptions as $inscription) {
            $certificateData[] = [
                'user_id' => $inscription->user_id,
                'inscription_id' => $inscription->id,
                'formation_id' => $inscription->formation_id,
                'certificate_number' => Certificate::generateNumber(),
                'issue_date' => Carbon::parse($inscription->created_at)->addMonths(3),
                'grade' => $grades[array_rand($grades)],
                'status' => 'issued',
                'metadata' => json_encode([
                    'issued_by' => 'BestMe Academy',
                    'location' => 'Kinshasa, RDC',
                    'verified' => true,
                ]),
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        Certificate::insert($certificateData);

        $this->command->info(count($certificateData) . ' certificats créés avec succès !');
    }
}
