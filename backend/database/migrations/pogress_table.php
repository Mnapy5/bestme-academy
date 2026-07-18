<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('module_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('formation_id')->constrained()->onDelete('cascade');
            $table->foreignId('module_id')->nullable();
            $table->string('module_type')->nullable(); // video, document, quiz, etc.
            $table->integer('time_spent')->default(0); // en secondes
            $table->integer('time_required')->default(0); // temps minimum requis
            $table->boolean('completed')->default(false);
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'module_id']);
        });
    }
    public function down(): void
    {
        Schema::dropIfExists('progress_table');
    }
};
