<?php

namespace App\Console\Commands;

use App\Models\Certificate;
use App\Models\Inscription;
use App\Services\PdfService;
use Illuminate\Console\Command;

class GenerateCertificates extends Command
{
    protected $signature = 'bma:generate-certificates
                            {--formation= : ID de la formation}
                            {--grade=Excellent : Mention à attribuer}';

    protected $description = 'Génère les certificats pour les apprenants ayant terminé une formation';

    public function handle(PdfService $pdfService)
    {
        $formationId = $this->option('formation');

        $query = Inscription::where('status', 'completed')
            ->whereDoesntHave('certificate')
            ->with(['user', 'formation']);

        if ($formationId) {
            $query->where('formation_id', $formationId);
        }

        $inscriptions = $query->get();

        if ($inscriptions->isEmpty()) {
            $this->info('Aucun certificat à générer.');
            return;
        }

        $bar = $this->output->createProgressBar(count($inscriptions));
        $bar->start();

        $count = 0;
        foreach ($inscriptions as $inscription) {
            $certificate = Certificate::create([
                'user_id' => $inscription->user_id,
                'inscription_id' => $inscription->id,
                'formation_id' => $inscription->formation_id,
                'certificate_number' => Certificate::generateCertificateNumber(),
                'issue_date' => now(),
                'grade' => $this->option('grade'),
                'status' => 'active',
            ]);

            // Générer le PDF
            try {
                $pdfService->generateCertificate($certificate);
            } catch (\Exception $e) {
                $this->error("Erreur PDF pour {$certificate->certificate_number}: {$e->getMessage()}");
            }

            $count++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("{$count} certificats générés avec succès !");
    }
}
