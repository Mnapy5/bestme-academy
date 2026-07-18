<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resources', function (Blueprint $table) {
            $table->id();
            $table->foreignId('formation_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null'); // Formateur qui a uploadé
            $table->string('title');
            $table->string('slug');
            $table->text('description')->nullable();
            $table->string('type')->default('document'); // document, video, audio, image, pdf, archive, link, other
            $table->string('file_path')->nullable(); // Chemin du fichier sur le serveur
            $table->string('file_name')->nullable(); // Nom original du fichier
            $table->string('file_size')->nullable(); // Taille du fichier
            $table->string('file_type')->nullable(); // Type MIME
            $table->string('external_url')->nullable(); // Pour les liens externes
            $table->integer('duration')->nullable(); // Durée en minutes (pour vidéos/audios)
            $table->boolean('is_downloadable')->default(true);
            $table->boolean('is_active')->default(true);
            $table->integer('order')->default(0);
            $table->integer('download_count')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->index('formation_id');
            $table->index('type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resources');
    }
};
