<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessUploadedFile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Validator;

class UploadController extends Controller
{
    // Types MIME autorisés par catégorie
    private $allowedMimes = [
        'video' => [
            'video/mp4',
            'video/webm',
            'video/ogg',
            'video/avi',
            'video/mov',
            'video/x-msvideo',
            'video/quicktime',
        ],
        'document' => [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
            'text/csv',
        ],
        'image' => [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'image/svg+xml',
        ],
    ];

    // Tailles maximales par type (en octets)
    private $maxSizes = [
        'video' => 524288000,    // 500 MB
        'document' => 52428800,  // 50 MB
        'image' => 20971520,     // 20 MB
        'profile' => 5242880,    // 5 MB
        'certificate' => 10485760, // 10 MB
        'project' => 104857600,  // 100 MB
    ];

    /**
     * Upload principal avec validation et optimisation
     */
    public function upload(Request $request)
    {
        try {
            $type = $request->type;

            // Validation de base
            $validator = Validator::make($request->all(), [
                'file' => [
                    'required',
                    'file',
                    'max:' . ($this->maxSizes[$type] ?? 10485760) / 1024, // Convertir en KB pour la validation
                ],
                'type' => 'required|in:' . implode(',', array_keys($this->allowedMimes)),
                'formation_id' => 'nullable|exists:formations,id',
                'module_id' => 'nullable|exists:formation_modules,id',
                'title' => 'nullable|string|max:255',
                'description' => 'nullable|string|max:1000',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation échouée',
                    'errors' => $validator->errors()
                ], 422);
            }

            $file = $request->file('file');

            // Valider le type MIME
            $mimeType = $file->getMimeType();
            if (!in_array($mimeType, $this->allowedMimes[$type] ?? [])) {
                return response()->json([
                    'success' => false,
                    'message' => "Type de fichier non autorisé pour {$type}. Type détecté: {$mimeType}"
                ], 422);
            }

            // Vérifier la taille maximale
            $maxSize = $this->maxSizes[$type] ?? 10485760;
            if ($file->getSize() > $maxSize) {
                return response()->json([
                    'success' => false,
                    'message' => "Fichier trop volumineux. Maximum: " . $this->formatBytes($maxSize)
                ], 422);
            }

            // Déterminer le dossier
            $folder = $this->getFolder($type);

            // Générer un nom unique avec préfixe de date
            $date = now()->format('Y/m/d');
            $uuid = Str::uuid();
            $extension = strtolower($file->getClientOriginalExtension());
            $uniqueName = "{$date}/{$uuid}.{$extension}";

            // Stocker le fichier avec visibilité publique
            $path = $file->storeAs($folder, $uniqueName, [
                'disk' => 'public',
                'visibility' => 'public',
            ]);

            if (!$path) {
                throw new \Exception('Échec du stockage du fichier');
            }

            $url = Storage::disk('public')->url($path);

            // Enregistrer dans la base de données
            $materialId = null;
            if (in_array($type, ['video', 'document', 'image']) && $request->formation_id) {
                $materialId = DB::table('course_materials')->insertGetId([
                    'formation_id' => $request->formation_id,
                    'module_id' => $request->module_id,
                    'title' => $request->title ?: $file->getClientOriginalName(),
                    'description' => $request->description,
                    'type' => $type,
                    'file_path' => $path,
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $mimeType,
                    'file_size' => $file->getSize(),
                    'disk' => 'public',
                    'url' => $url,
                    'uploaded_by' => $request->user()->id,
                    'is_processed' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Démarrer le traitement asynchrone pour les images
                if ($type === 'image') {
                    ProcessUploadedFile::dispatch($path, $type, $materialId);
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Fichier uploadé avec succès !',
                'data' => [
                    'id' => $materialId,
                    'path' => $path,
                    'url' => $url,
                    'original_name' => $file->getClientOriginalName(),
                    'size' => $file->getSize(),
                    'size_formatted' => $this->formatBytes($file->getSize()),
                    'mime_type' => $mimeType,
                    'extension' => $extension,
                ]
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Upload error: ' . $e->getMessage(), [
                'file' => $request->file('file')?->getClientOriginalName(),
                'type' => $request->type,
                'user' => $request->user()?->id,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'upload: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload en chunks pour les gros fichiers
     */
    public function chunkUpload(Request $request)
    {
        try {
            $request->validate([
                'file' => 'required|file',
                'chunk_index' => 'required|integer',
                'total_chunks' => 'required|integer',
                'file_id' => 'required|string',
                'original_name' => 'required|string',
                'type' => 'required|string',
            ]);

            $fileId = $request->file_id;
            $chunkIndex = $request->chunk_index;
            $totalChunks = $request->total_chunks;
            $tempDir = storage_path("app/temp/chunks/{$fileId}");

            if (!is_dir($tempDir)) {
                mkdir($tempDir, 0755, true);
            }

            // Sauvegarder le chunk
            $request->file('file')->move($tempDir, "chunk_{$chunkIndex}");

            // Si c'est le dernier chunk, assembler le fichier
            if ($chunkIndex + 1 == $totalChunks) {
                $finalPath = $this->assembleChunks($fileId, $request->original_name, $request->type);

                // Nettoyer les chunks
                $this->cleanupChunks($fileId);

                return response()->json([
                    'success' => true,
                    'message' => 'Fichier assemblé avec succès',
                    'data' => ['path' => $finalPath]
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => "Chunk {$chunkIndex}/{$totalChunks} reçu",
                'progress' => round(($chunkIndex + 1) / $totalChunks * 100)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur chunk: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Télécharger un fichier avec cache headers
     */
    public function download($id)
    {
        $material = DB::table('course_materials')->where('id', $id)->first();

        if (!$material || !$material->file_path) {
            return response()->json(['success' => false, 'message' => 'Fichier non trouvé'], 404);
        }

        if (!Storage::disk($material->disk ?? 'public')->exists($material->file_path)) {
            return response()->json(['success' => false, 'message' => 'Fichier introuvable'], 404);
        }

        // Incrémenter les téléchargements
        DB::table('course_materials')->where('id', $id)->increment('downloads_count');

        $path = Storage::disk($material->disk ?? 'public')->path($material->file_path);
        $name = $material->original_name ?? basename($material->file_path);

        return response()->download($path, $name, [
            'Cache-Control' => 'public, max-age=3600',
            'ETag' => md5_file($path),
        ]);
    }

    /**
     * Supprimer un fichier et ses miniatures
     */
    public function destroy(Request $request, $id)
    {
        $material = DB::table('course_materials')->where('id', $id)->first();

        if (!$material) {
            return response()->json(['success' => false, 'message' => 'Support non trouvé'], 404);
        }

        if ($material->uploaded_by != $request->user()->id && $request->user()->role != 'admin') {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        $disk = $material->disk ?? 'public';

        // Supprimer le fichier principal
        if ($material->file_path && Storage::disk($disk)->exists($material->file_path)) {
            Storage::disk($disk)->delete($material->file_path);
        }

        // Supprimer les miniatures si c'est une image
        if ($material->type === 'image') {
            $dir = dirname($material->file_path);
            $base = basename($material->file_path);
            $thumbPath = "{$dir}/thumb_{$base}";
            $smallPath = "{$dir}/small_{$base}";

            if (Storage::disk($disk)->exists($thumbPath)) {
                Storage::disk($disk)->delete($thumbPath);
            }
            if (Storage::disk($disk)->exists($smallPath)) {
                Storage::disk($disk)->delete($smallPath);
            }
        }

        DB::table('course_materials')->where('id', $id)->delete();

        return response()->json(['success' => true, 'message' => 'Support supprimé']);
    }

    // Méthodes privées
    private function getFolder($type): string
    {
        return match ($type) {
            'video' => 'materials/videos',
            'document' => 'materials/documents',
            'image' => 'materials/images',
            'profile' => 'profile-photos',
            'certificate' => 'certificates',
            'project' => 'projects',
            default => 'materials/others',
        };
    }

    private function formatBytes($bytes, $precision = 2): string
    {
        $units = ['o', 'Ko', 'Mo', 'Go', 'To'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        return round($bytes / pow(1024, $pow), $precision) . ' ' . $units[$pow];
    }

    private function assembleChunks($fileId, $originalName, $type): string
    {
        $tempDir = storage_path("app/temp/chunks/{$fileId}");
        $folder = $this->getFolder($type);
        $extension = pathinfo($originalName, PATHINFO_EXTENSION);
        $finalName = now()->format('Y/m/d') . '/' . Str::uuid() . '.' . $extension;
        $finalPath = Storage::disk('public')->path($folder . '/' . $finalName);

        // Créer le dossier de destination
        $destDir = dirname($finalPath);
        if (!is_dir($destDir)) {
            mkdir($destDir, 0755, true);
        }

        // Assembler les chunks
        $out = fopen($finalPath, 'wb');
        for ($i = 0; $i < 1000; $i++) {
            $chunkFile = "{$tempDir}/chunk_{$i}";
            if (!file_exists($chunkFile)) break;

            $chunk = fopen($chunkFile, 'rb');
            stream_copy_to_stream($chunk, $out);
            fclose($chunk);
        }
        fclose($out);

        return $folder . '/' . $finalName;
    }

    private function cleanupChunks($fileId): void
    {
        $tempDir = storage_path("app/temp/chunks/{$fileId}");
        if (is_dir($tempDir)) {
            $files = glob("{$tempDir}/*");
            foreach ($files as $file) {
                unlink($file);
            }
            rmdir($tempDir);
        }
    }
}
