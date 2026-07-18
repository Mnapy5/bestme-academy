<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\ImageManager;

class ProcessUploadedFile implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $filePath;
    protected $type;
    protected $materialId;
    protected $options;

    public function __construct($filePath, $type, $materialId, $options = [])
    {
        $this->filePath = $filePath;
        $this->type = $type;
        $this->materialId = $materialId;
        $this->options = $options;
    }

    public function handle(): void
    {
        try {
            $fullPath = Storage::disk('public')->path($this->filePath);

            switch ($this->type) {
                case 'image':
                    $this->processImage($fullPath);
                    break;
                case 'video':
                    $this->processVideo($fullPath);
                    break;
                case 'document':
                    $this->processDocument($fullPath);
                    break;
            }

            // Mettre à jour le statut
            DB::table('course_materials')
                ->where('id', $this->materialId)
                ->update(['is_processed' => true, 'updated_at' => now()]);
        } catch (\Exception $e) {
            \Log::error('ProcessUploadedFile error: ' . $e->getMessage());

            DB::table('course_materials')
                ->where('id', $this->materialId)
                ->update(['is_processed' => false, 'processing_error' => $e->getMessage()]);
        }
    }

    private function processImage($fullPath): void
    {
        // Créer des miniatures pour les images
        $manager = new ImageManager(['driver' => 'gd']);
        $image = $manager->make($fullPath);

        // Redimensionner si trop grand (max 2000px)
        if ($image->width() > 2000 || $image->height() > 2000) {
            $image->resize(2000, 2000, function ($constraint) {
                $constraint->aspectRatio();
                $constraint->upsize();
            });
            $image->save($fullPath, 85);
        }

        // Créer une miniature (300px)
        $thumbPath = dirname($fullPath) . '/thumb_' . basename($fullPath);
        $image->resize(300, 300, function ($constraint) {
            $constraint->aspectRatio();
        });
        $image->save($thumbPath, 75);

        // Créer une miniature très petite (100px)
        $smallThumbPath = dirname($fullPath) . '/small_' . basename($fullPath);
        $image->resize(100, 100, function ($constraint) {
            $constraint->aspectRatio();
        });
        $image->save($smallThumbPath, 70);
    }

    private function processVideo($fullPath): void
    {
        // Pour les vidéos, on pourrait générer une miniature avec FFmpeg
        // Mais ça nécessite FFmpeg installé sur le serveur
        // $thumbPath = dirname($fullPath) . '/thumb_' . pathinfo($fullPath, PATHINFO_FILENAME) . '.jpg';
        // exec("ffmpeg -i {$fullPath} -ss 00:00:05 -vframes 1 {$thumbPath}");
    }

    private function processDocument($fullPath): void
    {
        // Pour les documents, on pourrait extraire le texte ou générer un aperçu
        // Mais ça nécessite des librairies supplémentaires
    }
}
