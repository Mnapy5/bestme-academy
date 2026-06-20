<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class ClearOldCache extends Command
{
    protected $signature = 'bma:clear-old-cache';
    protected $description = 'Nettoie les anciens fichiers cache et temporaires';

    public function handle()
    {
        // Clear old temporary files
        $deleted = collect(Storage::disk('public')->files('temp'))
            ->filter(function ($file) {
                return Storage::disk('public')->lastModified($file) < now()->subDay()->timestamp;
            })
            ->each(function ($file) {
                Storage::disk('public')->delete($file);
            })
            ->count();

        $this->info("{$deleted} fichiers temporaires supprimés.");

        // Clear old rate limiter entries
        Cache::tags(['rate-limiter'])->flush();

        $this->info('Cache nettoyé avec succès.');
    }
}
