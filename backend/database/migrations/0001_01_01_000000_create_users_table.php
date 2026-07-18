<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();

            // Informations personnelles
            $table->string('first_name');
            $table->string('last_name');
            $table->string('middle_name')->nullable();
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');

            // Contact
            $table->string('phone')->unique()->nullable();
            $table->string('whatsapp')->nullable();

            // Démographie
            $table->enum('gender', ['M', 'F'])->nullable();
            $table->date('birth_date')->nullable();
            $table->string('city')->nullable();
            $table->string('commune')->nullable();
            $table->string('quarter')->nullable();

            // Éducation et profession
            $table->string('education_level')->nullable();
            $table->string('profession')->nullable();
            $table->string('interest_domain')->nullable();

            // Photo et bio
            $table->string('photo')->nullable();
            $table->text('bio')->nullable();

            // Rôle et statut
            $table->enum('role', ['visiteur', 'apprenant', 'formateur', 'admin', 'partenaire'])
                ->default('apprenant');
            $table->boolean('is_active')->default(true);

            // Token et timestamps
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
