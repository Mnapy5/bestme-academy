<?php

namespace Database\Seeders;

use App\Models\Inscription;
use App\Models\User;
use App\Models\Formation;
use Illuminate\Database\Seeder;

class InscriptionSeeder extends Seeder
{
    public function run(): void
    {
        // Récupérer les utilisateurs apprenants
        $apprenants = User::where('role', 'apprenant')->get();
        $formations = Formation::all();

        if ($apprenants->isEmpty() || $formations->isEmpty()) {
            return;
        }

        $inscriptions = [
            [
                'user_id' => $apprenants[0]->id, // David Lukusa
                'formation_id' => $formations[0]->id, // Leadership
                'status' => 'completed',
                'is_paid' => true,
                'payment_method' => 'mpesa',
                'payment_reference' => 'MPESA-001',
                'amount_paid' => 250.00,
            ],
            [
                'user_id' => $apprenants[0]->id, // David Lukusa
                'formation_id' => $formations[3]->id, // Marketing Digital
                'status' => 'confirmed',
                'is_paid' => true,
                'payment_method' => 'mpesa',
                'payment_reference' => 'MPESA-002',
                'amount_paid' => 275.00,
            ],
            [
                'user_id' => $apprenants[1]->id, // Sarah Mbombo
                'formation_id' => $formations[1]->id, // Entrepreneuriat
                'status' => 'completed',
                'is_paid' => true,
                'payment_method' => 'airtel_money',
                'payment_reference' => 'AIRTEL-001',
                'amount_paid' => 300.00,
            ],
            [
                'user_id' => $apprenants[2]->id, // Patrick Tshisekedi
                'formation_id' => $formations[4]->id, // IA & Numérique
                'status' => 'pending',
                'is_paid' => false,
                'payment_method' => null,
                'payment_reference' => null,
                'amount_paid' => 0,
            ],
            [
                'user_id' => $apprenants[3]->id, // Grace Mutombo
                'formation_id' => $formations[2]->id, // Art Oratoire
                'status' => 'completed',
                'is_paid' => true,
                'payment_method' => 'mpesa',
                'payment_reference' => 'MPESA-003',
                'amount_paid' => 200.00,
            ],
            [
                'user_id' => $apprenants[4]->id, // Christian Kalombo
                'formation_id' => $formations[5]->id, // Finance
                'status' => 'confirmed',
                'is_paid' => true,
                'payment_method' => 'cash',
                'payment_reference' => 'CASH-001',
                'amount_paid' => 225.00,
            ],
        ];

        foreach ($inscriptions as $data) {
            $user = User::find($data['user_id']);
            $formation = Formation::find($data['formation_id']);

            if ($user && $formation) {
                Inscription::create([
                    'user_id' => $data['user_id'],
                    'formation_id' => $data['formation_id'],
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'middle_name' => $user->middle_name,
                    'gender' => $user->gender,
                    'birth_date' => $user->birth_date,
                    'phone' => $user->phone,
                    'whatsapp' => $user->whatsapp,
                    'email' => $user->email,
                    'city' => $user->city,
                    'commune' => $user->commune,
                    'quarter' => $user->quarter,
                    'education_level' => $user->education_level,
                    'profession' => $user->profession,
                    'interest_domain' => $user->interest_domain,
                    'motivation' => 'Je souhaite développer mes compétences pour contribuer au développement de mon pays.',
                    'status' => $data['status'],
                    'is_paid' => $data['is_paid'],
                    'payment_method' => $data['payment_method'],
                    'payment_reference' => $data['payment_reference'],
                    'amount_paid' => $data['amount_paid'],
                ]);
            }
        }
    }
}
