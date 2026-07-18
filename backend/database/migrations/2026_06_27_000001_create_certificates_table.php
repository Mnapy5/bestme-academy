<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('inscription_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('formation_id')->constrained()->onDelete('cascade');
            $table->string('certificate_number')->unique();
            $table->date('issue_date');
            $table->string('grade')->nullable(); // Mention : Excellent, Très Bien, Bien, Satisfaisant
            $table->string('status')->default('active'); // active, revoked, expired
            $table->string('file_path')->nullable(); // Chemin du fichier PDF
            $table->json('metadata')->nullable(); // Données supplémentaires
            $table->timestamps();

            // Index pour les recherches rapides
            $table->index('certificate_number');
            $table->index('user_id');
            $table->index('issue_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificates');
    }
};
