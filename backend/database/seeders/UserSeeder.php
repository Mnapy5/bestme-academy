<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Admin
        User::create([
            'first_name' => 'Admin',
            'last_name' => 'BMA',
            'email' => 'admin@bestmeacademy.cd',
            'phone' => '+243810000001',
            'password' => Hash::make('admin123'),
            'gender' => 'M',
            'birth_date' => '1990-01-15',
            'city' => 'Kinshasa',
            'commune' => 'Gombe',
            'quarter' => 'Centre-ville',
            'education_level' => 'master',
            'profession' => 'Administrateur',
            'interest_domain' => 'technologie',
            'role' => 'admin',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Formateurs
        User::create([
            'first_name' => 'Jean-Paul',
            'last_name' => 'Mbuyi',
            'email' => 'jp.mbuyi@bestmeacademy.cd',
            'phone' => '+243820000002',
            'password' => Hash::make('password123'),
            'gender' => 'M',
            'birth_date' => '1985-05-20',
            'city' => 'Kinshasa',
            'commune' => 'Lingwala',
            'quarter' => 'Référence',
            'education_level' => 'doctorat',
            'profession' => 'Coach en Leadership',
            'interest_domain' => 'business',
            'role' => 'formateur',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        User::create([
            'first_name' => 'Marie',
            'last_name' => 'Kabila',
            'middle_name' => 'Thérèse',
            'email' => 'marie.kabila@bestmeacademy.cd',
            'phone' => '+243830000003',
            'password' => Hash::make('password123'),
            'gender' => 'F',
            'birth_date' => '1988-08-10',
            'city' => 'Lubumbashi',
            'commune' => 'Lubumbashi',
            'quarter' => 'Golf',
            'education_level' => 'master',
            'profession' => 'Experte en Marketing Digital',
            'interest_domain' => 'technologie',
            'role' => 'formateur',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Apprenants
        User::create([
            'first_name' => 'David',
            'last_name' => 'Lukusa',
            'email' => 'david.lukusa@email.com',
            'phone' => '+243840000004',
            'password' => Hash::make('password123'),
            'gender' => 'M',
            'birth_date' => '1998-03-25',
            'city' => 'Kinshasa',
            'commune' => 'Kalamu',
            'quarter' => 'Yolo',
            'education_level' => 'licence',
            'profession' => 'Étudiant',
            'interest_domain' => 'business',
            'role' => 'apprenant',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        User::create([
            'first_name' => 'Sarah',
            'last_name' => 'Mbombo',
            'email' => 'sarah.mbombo@email.com',
            'phone' => '+243850000005',
            'password' => Hash::make('password123'),
            'gender' => 'F',
            'birth_date' => '1995-11-12',
            'city' => 'Goma',
            'commune' => 'Goma',
            'quarter' => 'Les Volcans',
            'education_level' => 'graduat',
            'profession' => 'Commerçante',
            'interest_domain' => 'business',
            'role' => 'apprenant',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        User::create([
            'first_name' => 'Patrick',
            'last_name' => 'Tshisekedi',
            'email' => 'patrick.tshisekedi@email.com',
            'phone' => '+243860000006',
            'password' => Hash::make('password123'),
            'gender' => 'M',
            'birth_date' => '1992-07-08',
            'city' => 'Kinshasa',
            'commune' => 'Ngaliema',
            'quarter' => 'Binza',
            'education_level' => 'licence',
            'profession' => 'Informaticien',
            'interest_domain' => 'technologie',
            'role' => 'apprenant',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        User::create([
            'first_name' => 'Grace',
            'last_name' => 'Mutombo',
            'email' => 'grace.mutombo@email.com',
            'phone' => '+243870000007',
            'password' => Hash::make('password123'),
            'gender' => 'F',
            'birth_date' => '2000-09-18',
            'city' => 'Bukavu',
            'commune' => 'Ibanda',
            'quarter' => 'Ndendere',
            'education_level' => 'secondaire',
            'profession' => 'Étudiante',
            'interest_domain' => 'education',
            'role' => 'apprenant',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        User::create([
            'first_name' => 'Christian',
            'last_name' => 'Kalombo',
            'email' => 'christian.kalombo@email.com',
            'phone' => '+243880000008',
            'password' => Hash::make('password123'),
            'gender' => 'M',
            'birth_date' => '1990-12-03',
            'city' => 'Kisangani',
            'commune' => 'Makiso',
            'quarter' => 'Camp Militaire',
            'education_level' => 'master',
            'profession' => 'Fonctionnaire',
            'interest_domain' => 'business',
            'role' => 'apprenant',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Partenaire
        User::create([
            'first_name' => 'Isabelle',
            'last_name' => 'Ngalula',
            'email' => 'isabelle.ngalula@partner.com',
            'phone' => '+243890000009',
            'password' => Hash::make('password123'),
            'gender' => 'F',
            'birth_date' => '1987-04-30',
            'city' => 'Kinshasa',
            'commune' => 'Gombe',
            'quarter' => 'Centre',
            'education_level' => 'master',
            'profession' => 'Directrice ONG',
            'interest_domain' => 'education',
            'role' => 'partenaire',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Créer 20 utilisateurs aléatoires supplémentaires
        User::factory()->count(20)->create();
    }
}
