<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        // Vider la table
        DB::table('events')->truncate();

        $events = [
            [
                'title' => 'Apéro Business - Networking Mensuel',
                'slug' => 'apero-business-networking-juillet-2026',
                'description' => '🌟 Le rendez-vous incontournable des entrepreneurs et professionnels de Kinshasa !',
                'type' => 'apero_business',
                'start_date' => '2026-07-15 18:00:00',
                'end_date' => '2026-07-15 21:30:00',
                'location' => 'Kinshasa, Gombe',
                'address' => 'Hôtel Pullman, 5 Avenue de la Libération, Gombe',
                'max_participants' => 150,
                'price' => 15.00,
                'status' => 'upcoming',
                'is_featured' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Conférence : Le Leadership Africain au 21ème Siècle',
                'slug' => 'conference-leadership-africain-21-siecle',
                'description' => '🎤 Une conférence exceptionnelle sur le leadership en Afrique.',
                'type' => 'conference',
                'start_date' => '2026-08-01 14:00:00',
                'end_date' => '2026-08-01 18:00:00',
                'location' => 'Kinshasa, Pullman Hotel',
                'address' => 'Hôtel Pullman, Salle Kongo, Gombe',
                'max_participants' => 200,
                'price' => 0.00,
                'status' => 'upcoming',
                'is_featured' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Atelier Pratique : Créer son Business Plan en 1 Jour',
                'slug' => 'atelier-business-plan-aout-2026',
                'description' => '📝 Un atelier intensif pour apprendre à créer un business plan.',
                'type' => 'workshop',
                'start_date' => '2026-08-15 09:00:00',
                'end_date' => '2026-08-15 17:00:00',
                'location' => 'BestMe Academy - Salle de Formation',
                'address' => '123 Avenue de la Libération, Immeuble BMA, Gombe',
                'max_participants' => 30,
                'price' => 25.00,
                'status' => 'upcoming',
                'is_featured' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Marche de Santé et Bien-être BMA',
                'slug' => 'marche-sante-bien-etre-aout-2026',
                'description' => '🏃‍♀️ Rejoignez-nous pour notre marche de santé mensuelle !',
                'type' => 'marche_sante',
                'start_date' => '2026-08-22 07:00:00',
                'end_date' => '2026-08-22 10:00:00',
                'location' => 'Kinshasa, Départ BMA Gombe',
                'address' => 'BestMe Academy, 123 Avenue de la Libération, Gombe',
                'max_participants' => 100,
                'price' => 0.00,
                'status' => 'upcoming',
                'is_featured' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Grand Concours d\'Éloquence BMA 2026',
                'slug' => 'concours-eloquence-bma-2026',
                'description' => '🎙️ Le Grand Concours d\'Éloquence BestMe Academy 3ème édition !',
                'type' => 'competition',
                'start_date' => '2026-09-30 14:00:00',
                'end_date' => '2026-09-30 18:00:00',
                'location' => 'Kinshasa, Centre Culturel',
                'address' => 'Centre Culturel de Kinshasa, Boulevard du 30 Juin',
                'max_participants' => 300,
                'price' => 0.00,
                'status' => 'upcoming',
                'is_featured' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Workshop Réseaux Sociaux pour Business',
                'slug' => 'workshop-reseaux-sociaux-business-octobre-2026',
                'description' => '📱 Un atelier pratique de 2 jours pour maîtriser les réseaux sociaux.',
                'type' => 'workshop',
                'start_date' => '2026-10-05 09:00:00',
                'end_date' => '2026-10-06 17:00:00',
                'location' => 'BestMe Academy - Salle de Formation',
                'address' => '123 Avenue de la Libération, Immeuble BMA, Gombe',
                'max_participants' => 25,
                'price' => 50.00,
                'status' => 'upcoming',
                'is_featured' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Cérémonie de Remise des Certificats 2026',
                'slug' => 'ceremonie-remise-certificats-decembre-2026',
                'description' => '🎓 Célébrez la réussite de nos apprenants !',
                'type' => 'conference',
                'start_date' => '2026-12-15 16:00:00',
                'end_date' => '2026-12-15 20:00:00',
                'location' => 'Kinshasa, Salle des Congrès',
                'address' => 'Salle des Congrès, Boulevard du 30 Juin, Gombe',
                'max_participants' => 500,
                'price' => 0.00,
                'status' => 'upcoming',
                'is_featured' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($events as $event) {
            DB::table('events')->insert($event);
        }

        $this->command->info('✅ ' . count($events) . ' événements créés avec succès !');
    }
}
