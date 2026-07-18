<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ResetAdminPassword extends Seeder
{
    public function run(): void
    {
        // Réinitialiser le mot de passe admin
        $admin = User::where('email', 'admin@bestmeacademy.cd')->first();

        if ($admin) {
            $admin->update([
                'password' => Hash::make('admin123')
            ]);

            echo "✓ Mot de passe admin réinitialisé avec succès !\n";
            echo "  Email: admin@bestmeacademy.cd\n";
            echo "  Mot de passe: admin123\n";
        } else {
            echo "✗ Utilisateur admin non trouvé\n";
        }
    }
}
