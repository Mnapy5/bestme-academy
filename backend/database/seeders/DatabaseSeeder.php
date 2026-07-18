<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ORDRE IMPORTANT : Respecter les dépendances

        // 1. D'abord les utilisateurs (pas de dépendances)
        $this->call(UserSeeder::class);

        // 2. Puis les formations (pas de dépendances)
        $this->call(FormationSeeder::class);

        // 3. Les événements (pas de dépendances)
        $this->call(EventSeeder::class);

        // 4. Les inscriptions (dépend de users et formations)
        $this->call(InscriptionSeeder::class);

        // 5. Les certificats (dépend de users, formations et inscriptions)
        $this->call(CertificateSeeder::class);

        // 6. Les témoignages (dépend de users)
        $this->call(TestimonialSeeder::class);

        // 7. Les articles de blog (dépend de users)
        $this->call(BlogPostSeeder::class);
    }
}
