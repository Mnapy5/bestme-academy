<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use App\Models\User;
use App\Models\Formation;
use App\Models\Inscription;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\QuizOption;
use App\Models\QuizAttempt;
use App\Models\QuizAnswer;
use App\Models\Resource;
use App\Models\Certificate;
use App\Services\NotificationService;

/*
|--------------------------------------------------------------------------
| API Routes - BestMe Academy V1
|--------------------------------------------------------------------------
*/

// Helper pour formater la taille des fichiers
function formatFileSize($bytes)
{
    if ($bytes >= 1073741824) return number_format($bytes / 1073741824, 1) . ' GB';
    elseif ($bytes >= 1048576) return number_format($bytes / 1048576, 1) . ' MB';
    elseif ($bytes >= 1024) return number_format($bytes / 1024, 1) . ' KB';
    elseif ($bytes > 1) return $bytes . ' bytes';
    elseif ($bytes == 1) return '1 byte';
    else return '0 bytes';
}

Route::prefix('v1')->group(function () {

    // ============================================
    // TEST
    // ============================================
    Route::get('/ping', function () {
        return response()->json([
            'success' => true,
            'message' => 'API BestMe Academy opérationnelle',
            'timestamp' => now()->toDateTimeString()
        ]);
    });

    // ============================================
    // AUTHENTIFICATION
    // ============================================

    Route::post('/register', function (Request $request) {
        try {
            // Log pour debug
            \Log::info('Données inscription reçues:', $request->except(['password', 'password_confirmation']));

            $validator = Validator::make($request->all(), [
                'first_name' => 'required|string|max:255',
                'last_name' => 'required|string|max:255',
                'email' => 'required|email|unique:users,email',
                'phone' => 'required|string|max:20',
                'password' => 'required|string|min:6',
                'gender' => 'required|in:M,F',
                'birth_date' => 'required|date',
                'city' => 'required|string|max:255',
                'commune' => 'required|string|max:255',
                'quarter' => 'required|string|max:255',
                'education_level' => 'required|string|max:255',
                'formation_id' => 'nullable|integer|exists:formations,id',
                'motivation' => 'nullable|string|min:10',
                'photo' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048', // 2MB max
            ]);

            if ($validator->fails()) {
                \Log::error('Validation échouée:', ['errors' => $validator->errors()->toArray()]);
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Créer l'utilisateur
            $userData = [
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'middle_name' => $request->middle_name ?? null,
                'email' => $request->email,
                'phone' => $request->phone,
                'whatsapp' => $request->whatsapp ?? $request->phone,
                'password' => Hash::make($request->password),
                'gender' => $request->gender,
                'birth_date' => $request->birth_date,
                'city' => $request->city,
                'commune' => $request->commune,
                'quarter' => $request->quarter,
                'education_level' => $request->education_level,
                'profession' => $request->profession ?? null,
                'interest_domain' => $request->interest_domain ?? null,
                'role' => 'apprenant',
                'is_active' => true,
            ];

            // Gérer la photo de profil
            if ($request->hasFile('photo')) {
                $file = $request->file('photo');

                if ($file->isValid()) {
                    // Stocker dans profile-photos
                    $path = $file->store('profile-photos', 'public');
                    $userData['photo'] = $path;

                    \Log::info('Photo de profil uploadée: ' . $path);
                } else {
                    \Log::error('Fichier photo invalide');
                }
            }

            $user = User::create($userData);
            \Log::info('Utilisateur créé:', ['id' => $user->id, 'email' => $user->email]);

            // Créer l'inscription si formation choisie
            $inscription = null;
            if ($request->formation_id) {
                $inscription = Inscription::create([
                    'user_id' => $user->id,
                    'formation_id' => $request->formation_id,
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
                    'motivation' => $request->motivation ?? '',
                    'photo' => $user->photo, // Même photo que le profil
                    'status' => 'pending',
                ]);
                \Log::info('Inscription créée:', ['id' => $inscription->id]);
            }

            $token = $user->createToken('auth-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Inscription réussie ! Bienvenue à BestMe Academy.',
                'data' => [
                    'user' => $user,
                    'inscription' => $inscription,
                    'token' => $token,
                ]
            ], 201);
        } catch (\Exception $e) {
            \Log::error('ERREUR INSCRIPTION: ' . $e->getMessage());
            \Log::error('TRACE: ' . $e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'inscription: ' . $e->getMessage()
            ], 500);
        }
    });

    Route::post('/login', function (Request $request) {
        try {
            $request->validate([
                'email' => 'required|email',
                'password' => 'required|string',
            ]);

            if (!Auth::attempt($request->only('email', 'password'))) {
                return response()->json([
                    'success' => false,
                    'message' => 'Email ou mot de passe incorrect.'
                ], 401);
            }

            $user = User::where('email', $request->email)->first();

            if (!$user->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Votre compte a été désactivé.'
                ], 403);
            }

            $token = $user->createToken('auth-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Connexion réussie !',
                'data' => [
                    'user' => $user,
                    'token' => $token,
                ]
            ]);
        } catch (\Exception $e) {
            \Log::error('Login error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la connexion'
            ], 500);
        }
    })->name('login');

    // ============================================
    // ROUTES PUBLIQUES
    // ============================================

    Route::get('/formations', function () {
        return response()->json([
            'success' => true,
            'data' => Formation::where('status', 'published')->orderBy('created_at', 'desc')->get()
        ]);
    });

    Route::get('/formations/{slug}', function ($slug) {
        $formation = Formation::where('slug', $slug)->first();
        if (!$formation)
            return response()->json(['success' => false, 'message' => 'Non trouvé'], 404);
        return response()->json(['success' => true, 'data' => $formation]);
    });

    // Stats d'une formation (publique)
    Route::get('/formations/{slug}/stats', function ($slug) {
        $formation = Formation::where('slug', $slug)->first();

        if (!$formation) {
            return response()->json(['success' => false, 'message' => 'Formation non trouvée'], 404);
        }

        $inscrits = Inscription::where('formation_id', $formation->id)->count();
        $confirmed = Inscription::where('formation_id', $formation->id)->where('status', 'confirmed')->count();
        $pending = Inscription::where('formation_id', $formation->id)->where('status', 'pending')->count();
        $completed = Inscription::where('formation_id', $formation->id)->where('status', 'completed')->count();
        $availableSpots = $formation->max_students ? max(0, $formation->max_students - $inscrits) : null;

        return response()->json([
            'success' => true,
            'data' => [
                'formation_id' => $formation->id,
                'formation_title' => $formation->title,
                'max_students' => $formation->max_students,
                'total_inscrits' => $inscrits,
                'confirmed' => $confirmed,
                'pending' => $pending,
                'completed' => $completed,
                'available_spots' => $availableSpots,
                'is_full' => $availableSpots === 0,
                'enrollment_rate' => $formation->max_students ? round(($inscrits / $formation->max_students) * 100) : null,
            ]
        ]);
    });

    // Liste des événements (publique) - avec filtre automatique
    Route::get('/events', function (Request $request) {
        $query = DB::table('events');

        // Par défaut, ne montrer que les événements non terminés (sauf si demandé)
        if (!$request->has('status') || $request->input('status') !== 'completed') {
            $query->where('end_date', '>=', now());
        }

        if ($request->has('featured') && $request->input('featured')) {
            $query->where('is_featured', 1);
        }

        if ($request->has('upcoming') && $request->input('upcoming')) {
            $query->where('start_date', '>', now());
        }

        if ($request->has('status') && $request->input('status')) {
            $query->where('status', $request->input('status'));
        }

        $events = $query->orderBy('start_date', 'asc')->get();

        return response()->json([
            'success' => true,
            'data' => $events
        ]);
    });

    Route::get('/events/{slug}', function ($slug) {
        $event = DB::table('events')->where('slug', $slug)->first();
        if (!$event)
            return response()->json(['success' => false, 'message' => 'Non trouvé'], 404);

        // Ajouter le compteur de participants
        $event->participants_count = DB::table('event_participants')
            ->where('event_id', $event->id)
            ->count();

        // Vérifier si l'utilisateur connecté est inscrit (si authentifié)
        $isRegistered = false;
        if (Auth::check()) {
            $isRegistered = DB::table('event_participants')
                ->where('event_id', $event->id)
                ->where('user_id', Auth::id())
                ->exists();
        }
        $event->is_registered = $isRegistered;

        return response()->json(['success' => true, 'data' => $event]);
    });

    Route::get('/testimonials', function () {
        $testimonials = DB::table('testimonials')
            ->where('is_approved', true)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $testimonials
        ]);
    });



    Route::post('/contact', function (Request $request) {
        $request->validate(['name' => 'required', 'email' => 'required|email', 'message' => 'required|min:10']);
        if (Schema::hasTable('contacts')) {
            DB::table('contacts')->insert([
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'subject' => $request->subject,
                'message' => $request->message,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }
        return response()->json(['success' => true, 'message' => 'Message envoyé !']);
    });

    // Inscription rapide à une formation (utilisateur connecté)
    Route::middleware('auth:sanctum')->post('/apprenant/enroll/{slug}', function (Request $request, $slug) {
        $formation = Formation::where('slug', $slug)->first();

        if (!$formation) {
            return response()->json([
                'success' => false,
                'message' => 'Formation non trouvée'
            ], 404);
        }

        $user = $request->user();

        // Vérifier si déjà inscrit
        $existing = Inscription::where('user_id', $user->id)
            ->where('formation_id', $formation->id)
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Vous êtes déjà inscrit à cette formation'
            ], 400);
        }

        // Vérifier les places disponibles
        if ($formation->max_students) {
            $count = Inscription::where('formation_id', $formation->id)->count();
            if ($count >= $formation->max_students) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cette formation est complète'
                ], 400);
            }
        }

        // Créer l'inscription avec les données du profil
        $inscription = Inscription::create([
            'user_id' => $user->id,
            'formation_id' => $formation->id,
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
            'motivation' => $request->motivation ?? 'Inscription via espace apprenant',
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Inscription réussie ! Vous pouvez maintenant suivre votre formation.',
            'data' => $inscription
        ], 201);
    });

    // ============================================
    // ROUTES BLOG (PUBLIQUES)
    // ============================================

    Route::get('/blog', function (Request $request) {
        try {
            // Vérifier si la table existe
            if (!Schema::hasTable('blog_posts')) {
                return response()->json([
                    'success' => true,
                    'data' => []
                ]);
            }

            $query = DB::table('blog_posts')
                ->where('status', 'published');

            // Filtrer par catégorie si fourni
            if ($request->has('category')) {
                $query->where('category', $request->category);
            }

            $posts = $query->orderBy('published_at', 'desc')->get();

            // Formater les posts sans utiliser str_word_count
            $posts = $posts->map(function ($post) {
                // Auteur
                $author = null;
                if ($post->author_id) {
                    $user = DB::table('users')->where('id', $post->author_id)->first();
                    if ($user) {
                        $author = [
                            'first_name' => $user->first_name ?? 'BestMe',
                            'last_name' => $user->last_name ?? 'Academy',
                        ];
                    }
                }
                $post->author = $author ?? ['first_name' => 'BestMe', 'last_name' => 'Academy'];

                // Temps de lecture estimé (éviter str_word_count) events
                $content = $post->content ?? $post->excerpt ?? '';
                $wordCount = count(explode(' ', strip_tags($content)));
                $post->reading_time = max(1, ceil($wordCount / 200));

                return $post;
            });

            return response()->json([
                'success' => true,
                'data' => $posts
            ]);
        } catch (\Exception $e) {
            \Log::error('Blog error: ' . $e->getMessage());
            \Log::error('Trace: ' . $e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage(),
                'data' => []
            ], 500);
        }
    });

    Route::get('/blog/{slug}', function ($slug) {
        try {
            $post = DB::table('blog_posts')
                ->where('slug', $slug)
                ->where('status', 'published')
                ->first();

            if (!$post) {
                return response()->json(['success' => false, 'message' => 'Article non trouvé'], 404);
            }

            // Incrémenter les vues
            DB::table('blog_posts')->where('id', $post->id)->increment('views');

            // Auteur
            $author = null;
            if ($post->author_id) {
                $user = DB::table('users')->where('id', $post->author_id)->first();
                if ($user) {
                    $author = [
                        'first_name' => $user->first_name ?? 'BestMe',
                        'last_name' => $user->last_name ?? 'Academy',
                    ];
                }
            }
            $post->author = $author ?? ['first_name' => 'BestMe', 'last_name' => 'Academy'];

            // Temps de lecture
            $content = $post->content ?? $post->excerpt ?? '';
            $wordCount = count(explode(' ', strip_tags($content)));
            $post->reading_time = max(1, ceil($wordCount / 200));

            // Articles similaires
            $relatedPosts = [];
            if ($post->category) {
                $relatedPosts = DB::table('blog_posts')
                    ->where('category', $post->category)
                    ->where('id', '!=', $post->id)
                    ->where('status', 'published')
                    ->orderBy('published_at', 'desc')
                    ->limit(3)
                    ->get();
            }

            return response()->json([
                'success' => true,
                'data' => $post,
                'related' => $relatedPosts
            ]);
        } catch (\Exception $e) {
            \Log::error('Blog error: ' . $e->getMessage());
            \Log::error('Trace: ' . $e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Erreur: ' . $e->getMessage()
            ], 500);
        }
    });

    // ============================================
    // ROUTES CERTIFICATS - APPRENANT
    // ============================================

    // Liste de mes certificats
    Route::middleware('auth:sanctum')->get('/apprenant/certificates', function (Request $request) {
        $certificates = DB::table('certificates')
            ->join('formations', 'certificates.formation_id', '=', 'formations.id')
            ->where('certificates.user_id', $request->user()->id)
            ->where('certificates.status', 'active')
            ->select(
                'certificates.*',
                'formations.title as formation_title',
                'formations.slug as formation_slug',
                'formations.duration as formation_duration',
                'formations.category as formation_category'
            )
            ->orderBy('certificates.issue_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $certificates
        ]);
    });

    // Détail d'un certificat
    Route::middleware('auth:sanctum')->get('/apprenant/certificates/{id}', function (Request $request, $id) {
        $certificate = DB::table('certificates')
            ->join('formations', 'certificates.formation_id', '=', 'formations.id')
            ->where('certificates.id', $id)
            ->where('certificates.user_id', $request->user()->id)
            ->select(
                'certificates.*',
                'formations.title as formation_title',
                'formations.slug as formation_slug',
                'formations.duration as formation_duration',
                'formations.category as formation_category',
                'formations.description as formation_description'
            )
            ->first();

        if (!$certificate) {
            return response()->json([
                'success' => false,
                'message' => 'Certificat non trouvé'
            ], 404);
        }

        // Ajouter les infos de l'utilisateur
        $user = $request->user();
        $certificate->user_name = $user->first_name . ' ' . $user->last_name;
        $certificate->user_email = $user->email;

        // URL de vérification
        $certificate->verification_url = url('/verify-certificate/' . $certificate->certificate_number);

        // QR Code
        $certificate->qr_code = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" . urlencode($certificate->verification_url);

        return response()->json([
            'success' => true,
            'data' => $certificate
        ]);
    });

    // Télécharger un certificat
    Route::get('/apprenant/certificates/{id}/download', function (Request $request, $id) {
        $token = $request->query('token');

        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Token requis'], 401);
        }

        // Vérifier le token
        $accessToken = DB::table('personal_access_tokens')
            ->where('token', $token)
            ->orWhere('token', hash('sha256', $token))
            ->first();

        if (!$accessToken) {
            return response()->json(['success' => false, 'message' => 'Token invalide'], 401);
        }

        $certificate = DB::table('certificates')->where('id', $id)->first();

        if (!$certificate) {
            return response()->json(['success' => false, 'message' => 'Certificat non trouvé'], 404);
        }

        if ($certificate->user_id != $accessToken->tokenable_id) {
            return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
        }

        $user = User::find($certificate->user_id);
        $formation = Formation::find($certificate->formation_id);

        // Formater la date
        $issueDate = $certificate->issue_date;
        if (strtotime($issueDate)) {
            $issueDate = date('d/m/Y', strtotime($issueDate));
        }

        // Générer le QR code avec une URL d'image fiable
        $verificationUrl = url('/api/v1/verify-certificate/' . $certificate->certificate_number);
        $qrCodeUrl = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=022B3F&data=" . urlencode($verificationUrl);

        // Vérifier que l'URL du QR code est accessible
        $qrHeaders = @get_headers($qrCodeUrl);
        if (!$qrHeaders || strpos($qrHeaders[0], '200') === false) {
            // Fallback : générer un QR code en local ou utiliser une autre API
            $qrCodeUrl = "https://chart.googleapis.com/chart?chs=150x150&cht=qr&chl=" . urlencode($verificationUrl) . "&choe=UTF-8";
        }

        $pdf = PDF::loadView('certificates.template', [
            'certificate' => $certificate,
            'user' => $user,
            'formation' => $formation,
            'issue_date' => $issueDate,
            'qr_code' => $qrCodeUrl,
        ]);

        $pdf->setPaper('A4', 'landscape');
        $pdf->setOptions([
            'dpi' => 200,
            'defaultFont' => 'DejaVu Serif',
            'isHtml5ParserEnabled' => true,
            'isRemoteEnabled' => true,
            'isPhpEnabled' => false,
            'margin_top' => 0,
            'margin_bottom' => 0,
            'margin_left' => 0,
            'margin_right' => 0,
        ]);

        return $pdf->download('certificat-' . $certificate->certificate_number . '.pdf');
    });

    // Partager un certificat (lien public)
    Route::middleware('auth:sanctum')->get('/apprenant/certificates/{id}/share', function (Request $request, $id) {
        $certificate = DB::table('certificates')
            ->where('id', $id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$certificate) {
            return response()->json([
                'success' => false,
                'message' => 'Certificat non trouvé'
            ], 404);
        }

        $shareUrl = url('/verify-certificate/' . $certificate->certificate_number);

        // Générer une image de partage (ou utiliser l'URL de vérification)
        return response()->json([
            'success' => true,
            'data' => [
                'share_url' => $shareUrl,
                'certificate_number' => $certificate->certificate_number,
                'message' => 'Consultez mon certificat BestMe Academy ! 🎓',
            ]
        ]);
    });

    // Vérifier si une formation est certifiable (tous les modules complétés)
    Route::middleware('auth:sanctum')->get('/apprenant/formations/{formationId}/certification-status', function (Request $request, $formationId) {
        $user = $request->user();

        // Vérifier si déjà certifié
        $certificate = DB::table('certificates')
            ->where('user_id', $user->id)
            ->where('formation_id', $formationId)
            ->first();

        if ($certificate) {
            return response()->json([
                'success' => true,
                'data' => [
                    'status' => 'certified',
                    'certificate' => $certificate,
                    'message' => 'Vous avez déjà obtenu votre certificat pour cette formation.'
                ]
            ]);
        }

        // Vérifier l'inscription
        $inscription = Inscription::where('user_id', $user->id)
            ->where('formation_id', $formationId)
            ->first();

        if (!$inscription) {
            return response()->json([
                'success' => true,
                'data' => [
                    'status' => 'not_enrolled',
                    'message' => 'Vous n\'êtes pas inscrit à cette formation.'
                ]
            ]);
        }

        // Vérifier les modules
        $totalModules = DB::table('modules')
            ->where('formation_id', $formationId)
            ->where('is_active', true)
            ->count();

        $completedModules = DB::table('module_progress')
            ->where('user_id', $user->id)
            ->where('completed', true)
            ->whereIn('module_id', function ($query) use ($formationId) {
                $query->select('id')->from('modules')->where('formation_id', $formationId);
            })
            ->count();

        $allCompleted = $totalModules > 0 && $completedModules >= $totalModules;

        // Vérifier les quiz
        $quizzes = DB::table('quizzes')
            ->where('formation_id', $formationId)
            ->where('is_active', true)
            ->get();

        $allQuizzesPassed = true;
        foreach ($quizzes as $quiz) {
            $passed = DB::table('quiz_attempts')
                ->where('quiz_id', $quiz->id)
                ->where('user_id', $user->id)
                ->where('passed', true)
                ->exists();
            if (!$passed) {
                $allQuizzesPassed = false;
                break;
            }
        }

        if ($allCompleted && $allQuizzesPassed) {
            // Mettre à jour le statut de l'inscription
            $inscription->update(['status' => 'completed']);

            return response()->json([
                'success' => true,
                'data' => [
                    'status' => 'certifiable',
                    'total_modules' => $totalModules,
                    'completed_modules' => $completedModules,
                    'quizzes_passed' => true,
                    'message' => 'Félicitations ! Vous avez terminé cette formation. Votre certificat est en cours d\'émission.'
                ]
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'status' => 'in_progress',
                'total_modules' => $totalModules,
                'completed_modules' => $completedModules,
                'quizzes_passed' => $allQuizzesPassed,
                'progress' => $totalModules > 0 ? round(($completedModules / $totalModules) * 100) : 0,
                'message' => 'Continuez votre formation pour obtenir votre certificat.'
            ]
        ]);
    });

    // ============================================
    // RÉCUPÉRATION DE MOT DE PASSE
    // ============================================

    // Demander un lien de réinitialisation
    Route::post('/forgot-password', function (Request $request) {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            // Ne pas révéler si l'email existe ou non (sécurité)
            return response()->json([
                'success' => true,
                'message' => 'Si cet email existe, un lien de réinitialisation a été envoyé.'
            ]);
        }

        // Générer un token
        $token = Str::random(64);

        // Sauvegarder le token
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            [
                'token' => Hash::make($token),
                'created_at' => now(),
            ]
        );

        // En production, envoyer un vrai email
        // Mail::to($user->email)->send(new PasswordResetMail($token));

        // Pour le développement, retourner le token dans la réponse
        return response()->json([
            'success' => true,
            'message' => 'Un lien de réinitialisation a été envoyé à votre adresse email.',
            'debug_token' => config('app.debug') ? $token : null, // Seulement en debug
        ]);
    });

    // Réinitialiser le mot de passe avec le token
    Route::post('/reset-password', function (Request $request) {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:6|confirmed',
        ]);

        // Vérifier le token
        $resetRecord = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->first();

        if (!$resetRecord) {
            return response()->json([
                'success' => false,
                'message' => 'Token invalide.'
            ], 400);
        }

        // Vérifier que le token n'a pas expiré (60 minutes)
        if (now()->diffInMinutes($resetRecord->created_at) > 60) {
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            return response()->json([
                'success' => false,
                'message' => 'Le token a expiré. Veuillez demander un nouveau lien.'
            ], 400);
        }

        // Vérifier le hash du token
        if (!Hash::check($request->token, $resetRecord->token)) {
            return response()->json([
                'success' => false,
                'message' => 'Token invalide.'
            ], 400);
        }

        // Mettre à jour le mot de passe
        $user = User::where('email', $request->email)->first();
        $user->update(['password' => Hash::make($request->password)]);

        // Supprimer le token utilisé
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        // Révoquer tous les tokens existants (sécurité)
        $user->tokens()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Mot de passe réinitialisé avec succès. Veuillez vous reconnecter.'
        ]);
    });

    // Changer le mot de passe (utilisateur connecté)
    Route::middleware('auth:sanctum')->post('/change-password', function (Request $request) {
        $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:6|confirmed',
        ]);

        $user = $request->user();

        // Vérifier l'ancien mot de passe
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Le mot de passe actuel est incorrect.'
            ], 400);
        }

        // Mettre à jour
        $user->update(['password' => Hash::make($request->new_password)]);

        return response()->json([
            'success' => true,
            'message' => 'Mot de passe modifié avec succès.'
        ]);
    });


    // ============================================
    // ROUTES PROTÉGÉES
    // ============================================

    Route::middleware('auth:sanctum')->group(function () {

        Route::get('/user', function (Request $request) {
            return response()->json(['success' => true, 'data' => $request->user()->load(['inscriptions.formation', 'certificates'])]);
        });

        Route::post('/logout', function (Request $request) {
            $request->user()->currentAccessToken()->delete();
            return response()->json(['success' => true, 'message' => 'Déconnecté']);
        });

        // ============================================
        // DASHBOARDS rapide
        // ============================================
        Route::get('/dashboard/apprenant', function (Request $request) {
            $user = $request->user();
            return response()->json([
                'success' => true,
                'data' => [
                    'active_formations' => $user->inscriptions()->with('formation')->orderBy('created_at', 'desc')->get(),
                    'certificates_count' => $user->certificates()->count(),
                    'upcoming_events' => DB::table('events')->where('start_date', '>', now())->orderBy('start_date', 'asc')->limit(5)->get(),
                    'stats' => [
                        'total_formations' => $user->inscriptions()->count(),
                        'completed_formations' => $user->inscriptions()->where('status', 'completed')->count(),
                    ]
                ]
            ]);
        });

        Route::get('/dashboard/formateur', function () {
            return response()->json([
                'success' => true,
                'data' => [
                    'my_formations' => Formation::where('status', 'published')->orderBy('created_at', 'desc')->limit(10)->get(),
                    'total_students' => Inscription::where('status', 'confirmed')->count(),
                    'recent_inscriptions' => Inscription::with(['user', 'formation'])->orderBy('created_at', 'desc')->limit(10)->get(),
                ]
            ]);
        });

        Route::get('/dashboard/admin', function () {
            return response()->json([
                'success' => true,
                'data' => [
                    'stats' => [
                        'total_users' => User::count(),
                        'new_users' => User::where('created_at', '>=', now()->subMonth())->count(),
                        'total_formations' => Formation::count(),
                        'active_formations' => Formation::where('status', 'published')->count(),
                        'total_inscriptions' => Inscription::count(),
                        'pending_inscriptions' => Inscription::where('status', 'pending')->count(),
                        'confirmed_inscriptions' => Inscription::where('status', 'confirmed')->count(),
                    ],
                    'recent_inscriptions' => Inscription::with(['user', 'formation'])->orderBy('created_at', 'desc')->limit(10)->get(),
                ]
            ]);
        });


        // ============================================
        // ROUTES NOTIFICATIONS
        // ============================================

        Route::middleware('auth:sanctum')->prefix('notifications')->group(function () {

            // Liste des notifications de l'utilisateur
            Route::get('/', function (Request $request) {
                $notifications = DB::table('notifications')
                    ->where('user_id', $request->user()->id)
                    ->orderBy('created_at', 'desc')
                    ->limit(50)
                    ->get();

                $unreadCount = DB::table('notifications')
                    ->where('user_id', $request->user()->id)
                    ->where('is_read', false)
                    ->count();

                return response()->json([
                    'success' => true,
                    'data' => $notifications,
                    'unread_count' => $unreadCount,
                ]);
            });

            // Nombre de notifications non lues
            Route::get('/unread-count', function (Request $request) {
                $count = DB::table('notifications')
                    ->where('user_id', $request->user()->id)
                    ->where('is_read', false)
                    ->count();

                return response()->json(['success' => true, 'count' => $count]);
            });

            // Marquer une notification comme lue
            Route::put('/{id}/read', function ($id) {
                DB::table('notifications')->where('id', $id)->update([
                    'is_read' => true,
                    'read_at' => now(),
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true]);
            });

            // Marquer toutes les notifications comme lues
            Route::put('/read-all', function (Request $request) {
                DB::table('notifications')
                    ->where('user_id', $request->user()->id)
                    ->where('is_read', false)
                    ->update([
                        'is_read' => true,
                        'read_at' => now(),
                        'updated_at' => now(),
                    ]);
                return response()->json(['success' => true]);
            });
        });

        // ============================================
        // MESSAGES UTILISATEUR
        // ============================================

        // Mes messages (conversations avec l'admin)
        Route::middleware('auth:sanctum')->get('/my-messages', function (Request $request) {
            $messages = DB::table('contacts')
                ->where('email', $request->user()->email)
                ->orderBy('updated_at', 'desc')
                ->get();

            // Ajouter les réponses (depuis une table replies ou notes)
            $messages = $messages->map(function ($msg) {
                $msg->replies = [];
                // Message original
                $msg->replies[] = [
                    'message' => $msg->message,
                    'from_admin' => false,
                    'created_at' => $msg->created_at,
                ];
                // Réponse admin (si existe dans notes)
                if ($msg->notes) {
                    $msg->replies[] = [
                        'message' => $msg->notes,
                        'from_admin' => true,
                        'created_at' => $msg->replied_at ?? $msg->updated_at,
                    ];
                }
                $msg->last_message = $msg->notes ? $msg->notes : $msg->message;
                return $msg;
            });

            return response()->json(['success' => true, 'data' => $messages]);
        });

        // Répondre à un message
        Route::middleware('auth:sanctum')->post('/my-messages/{id}/reply', function (Request $request, $id) {
            DB::table('contacts')->where('id', $id)->update([
                'notes' => DB::raw("CONCAT(IFNULL(notes, ''), '\n[Utilisateur]: " . $request->message . "')"),
                'updated_at' => now(),
            ]);

            return response()->json(['success' => true, 'message' => 'Réponse envoyée']);
        });

        // ============================================
        // NOTIFICATIONS
        // ============================================

        // Liste des notifications
        Route::middleware('auth:sanctum')->get('/notifications', function (Request $request) {
            $notifications = DB::table('notifications')
                ->where('user_id', $request->user()->id)
                ->orderBy('created_at', 'desc')
                ->limit(50)
                ->get();

            $unreadCount = DB::table('notifications')
                ->where('user_id', $request->user()->id)
                ->whereNull('read_at')
                ->count();

            return response()->json([
                'success' => true,
                'data' => $notifications,
                'unread_count' => $unreadCount,
            ]);
        });

        // Marquer une notification comme lue
        Route::middleware('auth:sanctum')->post('/notifications/{id}/read', function ($id) {
            DB::table('notifications')->where('id', $id)->update([
                'read_at' => now(),
            ]);
            return response()->json(['success' => true]);
        });

        // Marquer toutes les notifications comme lues
        Route::middleware('auth:sanctum')->post('/notifications/read-all', function (Request $request) {
            DB::table('notifications')
                ->where('user_id', $request->user()->id)
                ->whereNull('read_at')
                ->update(['read_at' => now()]);
            return response()->json(['success' => true]);
        });

        // ============================================
        // ROUTES APPRENANT
        // ============================================

        // ============================================
        // PROGRESSION APPRENANT
        // ============================================

        // Progression globale de l'apprenant
        Route::middleware('auth:sanctum')->get('/apprenant/progress', function (Request $request) {
            try {
                $user = $request->user();
                $inscriptions = $user->inscriptions()->with('formation')->get();

                if ($inscriptions->isEmpty()) {
                    return response()->json([
                        'success' => true,
                        'data' => []
                    ]);
                }

                $progressData = [];

                foreach ($inscriptions as $inscription) {
                    $totalModules = DB::table('modules')
                        ->where('formation_id', $inscription->formation_id)
                        ->where('is_active', true)
                        ->count();

                    $completedModules = DB::table('module_progress')
                        ->where('user_id', $user->id)
                        ->where('completed', true)
                        ->whereIn('module_id', function ($query) use ($inscription) {
                            $query->select('id')->from('modules')
                                ->where('formation_id', $inscription->formation_id);
                        })
                        ->count();

                    $progress = $totalModules > 0 ? round(($completedModules / $totalModules) * 100) : 0;

                    $progressData[] = [
                        'formation_id' => $inscription->formation_id,
                        'formation_title' => $inscription->formation->title ?? 'Formation sans titre',
                        'total_modules' => $totalModules,
                        'completed_modules' => $completedModules,
                        'progress' => $progress,
                        'status' => $inscription->status,
                    ];
                }

                return response()->json([
                    'success' => true,
                    'data' => $progressData
                ]);
            } catch (\Exception $e) {
                \Log::error('Apprenant progress error: ' . $e->getMessage());
                \Log::error('Trace: ' . $e->getTraceAsString());

                return response()->json([
                    'success' => true,
                    'data' => []
                ]);
            }
        });

        // Liste de mes formations (apprenant)
        Route::get('/apprenant/formations', function (Request $request) {
            $user = $request->user();
            $inscriptions = $user->inscriptions()
                ->with(['formation'])
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json(['success' => true, 'data' => $inscriptions]);
        });


        // Détail de ma formation avec progression
        Route::get('/formations/{formationId}', function (Request $request, $formationId) {
            $inscription = Inscription::where('user_id', $request->user()->id)
                ->where('formation_id', $formationId)
                ->with('formation')
                ->first();

            if (!$inscription) {
                return response()->json(['success' => false, 'message' => 'Non inscrit à cette formation'], 404);
            }

            // Progression
            $totalModules = DB::table('modules')->where('formation_id', $formationId)->count();
            $completedModules = DB::table('module_progress')
                ->where('user_id', $request->user()->id)
                ->whereIn('module_id', function ($query) use ($formationId) {
                    $query->select('id')->from('modules')->where('formation_id', $formationId);
                })
                ->where('completed', true)
                ->count();

            $inscription->progress = $totalModules > 0 ? round(($completedModules / $totalModules) * 100) : 0;
            $inscription->total_modules = $totalModules;
            $inscription->completed_modules = $completedModules;

            return response()->json(['success' => true, 'data' => $inscription]);
        });

        Route::middleware('auth:sanctum')->get('/apprenant/feedbacks', function (Request $request) {
            try {
                $feedbacks = DB::table('feedbacks')
                    ->where('user_id', $request->user()->id)
                    ->orderBy('created_at', 'desc')
                    ->get();

                // Ajouter les titres des formations
                $feedbacks = $feedbacks->map(function ($fb) {
                    $formation = DB::table('formations')->where('id', $fb->formation_id)->first();
                    $fb->formation_title = $formation ? $formation->title : 'Formation';
                    return $fb;
                });

                return response()->json(['success' => true, 'data' => $feedbacks]);
            } catch (\Exception $e) {
                return response()->json(['success' => true, 'data' => []]);
            }
        });

        // Donner un feedback sur une formation (apprenant)
        Route::middleware('auth:sanctum')->post('/apprenant/formations/{formationId}/feedback', function (Request $request, $formationId) {
            $request->validate([
                'rating' => 'required|integer|min:1|max:5',
                'content' => 'required|string|min:10',
            ]);

            $userId = $request->user()->id;

            // Vérifier que l'utilisateur est inscrit
            $inscription = Inscription::where('user_id', $userId)
                ->where('formation_id', $formationId)
                ->first();

            if (!$inscription) {
                return response()->json(['success' => false, 'message' => 'Non inscrit à cette formation'], 403);
            }

            // Trouver le formateur assigné
            $formateurId = DB::table('formateur_formation')
                ->where('formation_id', $formationId)
                ->value('user_id');

            // Vérifier si déjà donné un feedback
            $exists = DB::table('feedbacks')
                ->where('user_id', $userId)
                ->where('formation_id', $formationId)
                ->exists();

            if ($exists) {
                DB::table('feedbacks')
                    ->where('user_id', $userId)
                    ->where('formation_id', $formationId)
                    ->update([
                        'rating' => $request->rating,
                        'content' => $request->content,
                        'formateur_id' => $formateurId,
                        'updated_at' => now(),
                    ]);
                return response()->json(['success' => true, 'message' => 'Feedback mis à jour !']);
            }

            DB::table('feedbacks')->insert([
                'user_id' => $userId,
                'formation_id' => $formationId,
                'formateur_id' => $formateurId,
                'rating' => $request->rating,
                'content' => $request->content,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json(['success' => true, 'message' => 'Merci pour votre feedback ! 🌟']);
        });

        // Soumettre un témoignage (public ou connecté)
        Route::post('/submit-testimonial', function (Request $request) {
            $request->validate([
                'name' => 'required|string|max:255',
                'content' => 'required|string|min:20',
                'rating' => 'required|integer|min:1|max:5',
            ]);

            DB::table('testimonials')->insert([
                'user_id' => auth()->id(),
                'name' => $request->name,
                'formation' => $request->formation,
                'content' => $request->content,
                'rating' => $request->rating,
                'is_approved' => false, // Doit être approuvé par l'admin
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Témoignage soumis ! Il sera visible après validation.'
            ], 201);
        });

        // ============================================
        // MODULES ET CONTENU
        // ============================================

        // Modules d'une formation (avec progression)
        Route::middleware('auth:sanctum')->get('/formations/{formationId}/modules', function (Request $request, $formationId) {
            $userId = $request->user()->id;

            $modules = DB::table('modules')
                ->where('formation_id', $formationId)
                ->where('is_active', true)
                ->orderBy('id', 'asc')
                ->get();

            $modules = $modules->map(function ($module) use ($userId, $formationId) {
                $progress = DB::table('module_progress')
                    ->where('user_id', $userId)
                    ->where('module_id', $module->id)
                    ->first();

                $module->completed = $progress ? (bool) $progress->completed : false;
                $module->score = $progress ? $progress->score : null;
                $module->time_spent = $progress ? $progress->time_spent : 0;

                // Construire l'URL complète du fichier si file_path existe
                if ($module->file_path) {
                    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https://' : 'http://';
                    $host = $_SERVER['HTTP_HOST'] ?? 'localhost:8000';
                    $module->file_url = $protocol . $host . '/storage/' . $module->file_path;
                }

                // Logique de déverrouillage : module 0 toujours débloqué,
                // les autres nécessitent que le précédent soit complété
                $previousModules = DB::table('modules')
                    ->where('formation_id', $formationId)
                    ->where('id', '<', $module->id)
                    ->orderBy('id', 'asc')
                    ->get();

                $allPreviousCompleted = true;
                foreach ($previousModules as $prev) {
                    $prevProgress = DB::table('module_progress')
                        ->where('user_id', $userId)
                        ->where('module_id', $prev->id)
                        ->where('completed', true)
                        ->first();
                    if (!$prevProgress) {
                        $allPreviousCompleted = false;
                        break;
                    }
                }

                $module->locked = $module->id > 1 && !$allPreviousCompleted;

                return $module;
            });

            return response()->json(['success' => true, 'data' => $modules]);
        });

        // Contenu détaillé d'un module
        Route::get('/modules/{moduleId}', function (Request $request, $moduleId) {
            $module = DB::table('modules')->where('id', $moduleId)->first();

            if (!$module) {
                return response()->json(['success' => false, 'message' => 'Module non trouvé'], 404);
            }

            // Enregistrer le temps passé
            $progress = DB::table('module_progress')
                ->where('user_id', $request->user()->id)
                ->where('module_id', $moduleId)
                ->first();

            if (!$progress) {
                DB::table('module_progress')->insert([
                    'user_id' => $request->user()->id,
                    'module_id' => $moduleId,
                    'time_spent' => 0,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return response()->json(['success' => true, 'data' => $module]);
        });

        // Marquer un module comme complété
        Route::post('/modules/{moduleId}/complete', function (Request $request, $moduleId) {
            $userId = $request->user()->id;

            DB::table('module_progress')->updateOrInsert(
                ['user_id' => $userId, 'module_id' => $moduleId],
                [
                    'completed' => true,
                    'completed_at' => now(),
                    'score' => $request->score,
                    'time_spent' => $request->time_spent ?? 0,
                    'updated_at' => now(),
                ]
            );

            // Vérifier si tous les modules sont complétés pour marquer la formation comme terminée
            $module = DB::table('modules')->where('id', $moduleId)->first();
            if ($module) {
                $totalModules = DB::table('modules')
                    ->where('formation_id', $module->formation_id)
                    ->where('is_active', true)
                    ->count();

                $completedModules = DB::table('module_progress')
                    ->where('user_id', $userId)
                    ->where('completed', true)
                    ->whereIn('module_id', function ($query) use ($module) {
                        $query->select('id')->from('modules')
                            ->where('formation_id', $module->formation_id);
                    })
                    ->count();

                if ($totalModules > 0 && $completedModules >= $totalModules) {
                    // Marquer l'inscription comme complétée
                    Inscription::where('user_id', $userId)
                        ->where('formation_id', $module->formation_id)
                        ->update(['status' => 'completed']);
                }
            }

            return response()->json(['success' => true, 'message' => 'Module complété !']);
        });

        // Mettre à jour le temps passé sur un module
        Route::post('/modules/{moduleId}/time', function (Request $request, $moduleId) {
            $userId = $request->user()->id;

            DB::table('module_progress')->updateOrInsert(
                ['user_id' => $userId, 'module_id' => $moduleId],
                [
                    'time_spent' => DB::raw('time_spent + ' . ($request->seconds ?? 0)),
                    'updated_at' => now(),
                ]
            );

            return response()->json(['success' => true, 'message' => 'Temps mis à jour']);
        });


        // ============================================
        // ROUTES APPRENANT - QUIZ
        // ============================================

        // Quiz disponibles pour une formation (apprenant)
        Route::middleware('auth:sanctum')->get('/formations/{formationId}/quizzes', function ($formationId) {
            $quizzes = Quiz::where('formation_id', $formationId)
                ->where('is_active', true)
                ->withCount('questions')
                ->orderBy('order')
                ->get();

            return response()->json(['success' => true, 'data' => $quizzes]);
        });

        // Démarrer un quiz (apprenant)
        Route::middleware('auth:sanctum')->post('/quizzes/{quizId}/start', function (Request $request, $quizId) {
            $quiz = Quiz::with([
                'questions' => function ($q) {
                    $q->with('options')->orderBy('order');
                }
            ])->findOrFail($quizId);

            $user = $request->user();

            // Vérifier le nombre de tentatives précédentes
            $attemptCount = QuizAttempt::where('quiz_id', $quizId)
                ->where('user_id', $user->id)
                ->count();

            // Créer une nouvelle tentative
            $attempt = QuizAttempt::create([
                'quiz_id' => $quiz->id,
                'user_id' => $user->id,
                'total_questions' => $quiz->questions->count(),
                'started_at' => now(),
                'attempt_number' => $attemptCount + 1,
            ]);

            // Retourner les questions SANS les réponses correctes
            $questions = $quiz->questions->map(function ($q) {
                return [
                    'id' => $q->id,
                    'question' => $q->question,
                    'type' => $q->type,
                    'points' => $q->points,
                    'options' => $q->options->map(function ($o) {
                        return [
                            'id' => $o->id,
                            'text' => $o->option_text,
                        ];
                    }),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => [
                    'attempt_id' => $attempt->id,
                    'quiz' => [
                        'id' => $quiz->id,
                        'title' => $quiz->title,
                        'description' => $quiz->description,
                        'time_limit' => $quiz->time_limit,
                        'passing_score' => $quiz->passing_score,
                        'total_questions' => $quiz->questions->count(),
                    ],
                    'questions' => $questions,
                ]
            ]);
        });

        // Soumettre une réponse (apprenant)
        Route::middleware('auth:sanctum')->post('/quizzes/submit-answer', function (Request $request) {
            $request->validate([
                'attempt_id' => 'required|exists:quiz_attempts,id',
                'question_id' => 'required|exists:quiz_questions,id',
                'option_id' => 'nullable|exists:quiz_options,id',
                'text_answer' => 'nullable|string',
            ]);

            $question = QuizQuestion::findOrFail($request->question_id);
            $isCorrect = false;

            // Vérifier si la réponse est correcte
            if ($request->option_id) {
                $option = QuizOption::findOrFail($request->option_id);
                $isCorrect = $option->is_correct;
            }

            // Sauvegarder ou mettre à jour la réponse
            QuizAnswer::updateOrCreate(
                [
                    'attempt_id' => $request->attempt_id,
                    'question_id' => $request->question_id,
                ],
                [
                    'option_id' => $request->option_id,
                    'text_answer' => $request->text_answer,
                    'is_correct' => $isCorrect,
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Réponse enregistrée',
                'is_correct' => $isCorrect,
            ]);
        });

        // Terminer un quiz (apprenant)
        Route::middleware('auth:sanctum')->post('/quizzes/{attemptId}/finish', function ($attemptId) {
            $attempt = QuizAttempt::with('answers')->findOrFail($attemptId);
            $quiz = Quiz::with('questions')->findOrFail($attempt->quiz_id);

            // Calculer le score
            $totalQuestions = $attempt->total_questions;
            $correctAnswers = $attempt->answers()->where('is_correct', true)->count();
            $score = $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100) : 0;
            $passed = $score >= $quiz->passing_score;

            // Calculer le temps passé
            $timeSpent = $attempt->started_at ? now()->diffInSeconds($attempt->started_at) : 0;

            $attempt->update([
                'score' => $score,
                'correct_answers' => $correctAnswers,
                'passed' => $passed,
                'completed_at' => now(),
                'time_spent' => $timeSpent,
            ]);

            // Si réussi, marquer le module quiz correspondant comme complété
            if ($passed) {
                $module = DB::table('modules')
                    ->where('formation_id', $quiz->formation_id)
                    ->where('type', 'quiz')
                    ->first();

                if ($module) {
                    DB::table('module_progress')->updateOrInsert(
                        [
                            'user_id' => $attempt->user_id,
                            'module_id' => $module->id,
                        ],
                        [
                            'completed' => true,
                            'completed_at' => now(),
                            'score' => $score,
                            'updated_at' => now(),
                        ]
                    );
                }
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'attempt_id' => $attempt->id,
                    'score' => $score,
                    'passed' => $passed,
                    'total_questions' => $totalQuestions,
                    'correct_answers' => $correctAnswers,
                    'passing_score' => $quiz->passing_score,
                    'time_spent' => $timeSpent,
                    'message' => $passed
                        ? '🎉 Félicitations ! Vous avez réussi le quiz !'
                        : '💪 Continuez vos efforts ! Vous pouvez réessayer.',
                ]
            ]);
        });

        // Résultats d'un quiz pour l'apprenant
        Route::middleware('auth:sanctum')->get('/quizzes/{quizId}/results', function (Request $request, $quizId) {
            $user = $request->user();

            $attempts = QuizAttempt::where('quiz_id', $quizId)
                ->where('user_id', $user->id)
                ->with('answers.question')
                ->orderBy('created_at', 'desc')
                ->get();

            $bestScore = $attempts->max('score');
            $passed = $attempts->where('passed', true)->count() > 0;
            $lastAttempt = $attempts->first();

            return response()->json([
                'success' => true,
                'data' => [
                    'attempts' => $attempts,
                    'best_score' => $bestScore,
                    'passed' => $passed,
                    'total_attempts' => $attempts->count(),
                    'last_attempt' => $lastAttempt,
                ]
            ]);
        });

        // Résumé de tous les quiz pour le dashboard
        Route::middleware('auth:sanctum')->get('/quizzes/summary', function (Request $request) {
            $user = $request->user();

            // Récupérer toutes les formations de l'utilisateur
            $formationIds = Inscription::where('user_id', $user->id)
                ->pluck('formation_id');

            // Récupérer tous les quiz de ces formations
            $allQuizzes = Quiz::whereIn('formation_id', $formationIds)
                ->where('is_active', true)
                ->get();

            $summary = [
                'total_quizzes' => $allQuizzes->count(),
                'passed' => 0,
                'failed' => 0,
                'pending' => 0,
                'average_score' => 0,
                'total_attempts' => 0,
            ];

            $scores = [];

            foreach ($allQuizzes as $quiz) {
                $lastAttempt = QuizAttempt::where('quiz_id', $quiz->id)
                    ->where('user_id', $user->id)
                    ->orderBy('created_at', 'desc')
                    ->first();

                if ($lastAttempt) {
                    $scores[] = $lastAttempt->score;
                    if ($lastAttempt->passed) {
                        $summary['passed']++;
                    } else {
                        $summary['failed']++;
                    }
                } else {
                    $summary['pending']++;
                }
            }

            $summary['total_attempts'] = QuizAttempt::whereIn('quiz_id', $allQuizzes->pluck('id'))
                ->where('user_id', $user->id)
                ->count();

            $summary['average_score'] = count($scores) > 0 ? round(array_sum($scores) / count($scores)) : 0;

            return response()->json([
                'success' => true,
                'data' => $summary
            ]);
        });

        // Statistiques globales des quiz pour l'admin
        Route::middleware('auth:sanctum')->get('/quizzes/stats', function () {
            $totalQuizzes = Quiz::where('is_active', true)->count();
            $totalAttempts = QuizAttempt::count();

            $avgScore = QuizAttempt::where('passed', true)
                ->avg('score');

            $averageScore = $avgScore ? round($avgScore) : 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'total_quizzes' => $totalQuizzes,
                    'total_attempts' => $totalAttempts,
                    'average_score' => $averageScore,
                ]
            ]);
        });

        // ============================================
        // RESSOURCES feedback
        // ============================================

        // Ressources d'une formation complete
        Route::get('/formations/{formationId}/resources', function ($formationId) {
            $resources = Resource::where('formation_id', $formationId)
                ->where('is_active', true)
                ->orderBy('id', 'asc')
                ->get()
                ->map(function ($r) {
                    return [
                        'id' => $r->id,
                        'title' => $r->title,
                        'file_type' => $r->file_type,
                        'description' => $r->description,
                        'file_name' => $r->file_name,
                        'file_size' => $r->file_size,
                        'duration' => $r->duration,
                    ];
                });

            // ============================================
            // ÉVÉNEMENTS
            // ============================================


            // S'inscrire à un événement
            Route::post('/events/{slug}/register', function (Request $request, $slug) {
                $event = DB::table('events')->where('slug', $slug)->first();

                if (!$event) {
                    return response()->json(['success' => false, 'message' => 'Événement non trouvé'], 404);
                }

                $userId = $request->user()->id;

                // Vérifier si déjà inscrit
                $exists = DB::table('event_participants')
                    ->where('event_id', $event->id)
                    ->where('user_id', $userId)
                    ->exists();

                if ($exists) {
                    return response()->json(['success' => true, 'message' => 'Vous êtes déjà inscrit à cet événement', 'already_registered' => true]);
                }

                // Vérifier les places
                if ($event->max_participants) {
                    $count = DB::table('event_participants')
                        ->where('event_id', $event->id)
                        ->count();
                    if ($count >= $event->max_participants) {
                        return response()->json(['success' => false, 'message' => 'Complet'], 400);
                    }
                }

                DB::table('event_participants')->insert([
                    'event_id' => $event->id,
                    'user_id' => $userId,
                    'status' => 'registered',
                    'registered_at' => now(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                return response()->json(['success' => true, 'message' => 'Inscription réussie !']);
            });

            // Se désinscrire d'un événement
            Route::delete('/events/{eventId}/unregister', function (Request $request, $eventId) {
                DB::table('event_participants')
                    ->where('event_id', $eventId)
                    ->where('user_id', $request->user()->id)
                    ->delete();

                return response()->json(['success' => true, 'message' => 'Désinscription réussie']);
            });

            // ============================================
            // FEEDBACKS
            // ============================================

            // Mes feedbacks (apprenant)

            // ============================================
            // NOTES PERSONNELLES
            // ============================================

            Route::get('/notes', function (Request $request) {
                $user = $request->user();
                return response()->json(['success' => true, 'data' => $user->notes]);
            });

            Route::post('/notes', function (Request $request) {
                $user = $request->user();
                $user->update(['notes' => $request->notes]);
                return response()->json(['success' => true, 'message' => 'Notes sauvegardées !']);
            });

            // ============================================
            // INSCRIPTION RAPIDE À UNE FORMATION
            // ============================================



            // ============================================
            // PROFIL
            // ============================================

            // Profil de l'apprenant connecté
            Route::middleware('auth:sanctum')->get('/apprenant/profile', function (Request $request) {
                $user = $request->user();

                // Charger les relations utiles
                $user->load(['inscriptions.formation', 'certificates']);

                // Ajouter des stats supplémentaires
                $user->total_formations = $user->inscriptions()->count();
                $user->completed_formations = $user->inscriptions()->where('status', 'completed')->count();
                $user->certificates_count = $user->certificates()->count();

                // Ajouter l'URL complète de la photo si elle existe
                if ($user->photo) {
                    $user->photo_url = asset('storage/' . $user->photo);
                }

                return response()->json([
                    'success' => true,
                    'data' => $user
                ]);
            });

            // Mettre à jour le profil de l'apprenant
            Route::middleware('auth:sanctum')->put('/apprenant/profile', function (Request $request) {
                $user = $request->user();

                $request->validate([
                    'first_name' => 'sometimes|string|max:255',
                    'last_name' => 'sometimes|string|max:255',
                    'middle_name' => 'nullable|string|max:255',
                    'phone' => 'sometimes|string|max:20',
                    'whatsapp' => 'nullable|string|max:20',
                    'city' => 'sometimes|string|max:255',
                    'commune' => 'sometimes|string|max:255',
                    'quarter' => 'sometimes|string|max:255',
                    'profession' => 'nullable|string|max:255',
                    'bio' => 'nullable|string|max:500',
                ]);

                $user->update($request->only([
                    'first_name',
                    'last_name',
                    'middle_name',
                    'phone',
                    'whatsapp',
                    'city',
                    'commune',
                    'quarter',
                    'profession',
                    'bio'
                ]));

                return response()->json([
                    'success' => true,
                    'message' => 'Profil mis à jour !',
                    'data' => $user->fresh()
                ]);
            });


            Route::middleware('auth:sanctum')->post('/apprenant/profile/photo', function (Request $request) {
                $request->validate([
                    'photo' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
                ]);

                $user = $request->user();

                // Supprimer l'ancienne photo si elle existe
                if ($user->photo && Storage::disk('public')->exists($user->photo)) {
                    Storage::disk('public')->delete($user->photo);
                }

                // Stocker la nouvelle photo
                $path = $request->file('photo')->store('profile-photos', 'public');
                $user->update(['photo' => $path]);

                return response()->json([
                    'success' => true,
                    'message' => 'Photo de profil mise à jour !',
                    'photo_url' => asset('storage/' . $path)
                ]);
            });
        });

        // ============================================
        // ROUTES FORMATEUR
        // ============================================

        Route::middleware('auth:sanctum')->prefix('formateur')->group(function () {

            // ============================================
            // DASHBOARD FORMATEUR
            // ============================================
            Route::get('/dashboard', function (Request $request) {
                $formateurId = $request->user()->id;

                // Récupérer les IDs des formations du formateur
                $formationIds = DB::table('formateur_formation')
                    ->where('user_id', $formateurId)
                    ->pluck('formation_id');

                $formations = Formation::whereIn('id', $formationIds)->get();

                // Statistiques
                $totalStudents = Inscription::whereIn('formation_id', $formationIds)->count();
                $completedStudents = Inscription::whereIn('formation_id', $formationIds)
                    ->where('status', 'completed')->count();
                $pendingStudents = Inscription::whereIn('formation_id', $formationIds)
                    ->where('status', 'pending')->count();

                // Quiz créés par le formateur
                $totalQuizzes = Quiz::whereIn('formation_id', $formationIds)->count();

                // Ressources
                $totalResources = Resource::whereIn('formation_id', $formationIds)->count();

                // Feedbacks
                $feedbacks = DB::table('feedbacks')
                    ->whereIn('formation_id', $formationIds)
                    ->orWhere('formateur_id', $formateurId)
                    ->orderBy('created_at', 'desc')
                    ->limit(10)
                    ->get();

                // Inscriptions récentes
                $recentInscriptions = Inscription::whereIn('formation_id', $formationIds)
                    ->with(['user', 'formation'])
                    ->orderBy('created_at', 'desc')
                    ->limit(20)
                    ->get();

                $quizIds = Quiz::whereIn('formation_id', $formationIds)->pluck('id');
                $quizAttempts = QuizAttempt::whereIn('quiz_id', $quizIds)
                    ->with('quiz')
                    ->get();

                $passedQuizzes = $quizAttempts->where('passed', true)->count();
                $failedQuizzes = $quizAttempts->where('passed', false)->count();
                $quizIdsWithAttempts = $quizAttempts->pluck('quiz_id')->unique();
                $pendingQuizzes = Quiz::whereIn('formation_id', $formationIds)
                    ->where('is_active', true)
                    ->whereNotIn('id', $quizIdsWithAttempts)
                    ->count();

                return response()->json([
                    'success' => true,
                    'data' => [
                        'formations' => $formations,
                        'stats' => [
                            'total_formations' => $formations->count(),
                            'total_students' => $totalStudents,
                            'completed_students' => $completedStudents,
                            'pending_students' => $pendingStudents,
                            'total_quizzes' => $totalQuizzes,
                            'total_resources' => $totalResources,
                            'total_feedbacks' => $feedbacks->count(),
                            'quiz_stats' => [
                                'passed' => $passedQuizzes,
                                'failed' => $failedQuizzes,
                                'pending' => $pendingQuizzes,
                                'total_attempts' => $quizAttempts->count(),
                                'average_score' => round($quizAttempts->avg('score') ?? 0),
                            ],
                        ],
                        'recent_inscriptions' => $recentInscriptions,
                        'feedbacks' => $feedbacks,
                    ]
                ]);
            });

            // ============================================
            // GESTION DES MODULES (CONTENU DES FORMATIONS)
            // ============================================

            // Liste des modules d'une formation
            Route::get('/formations/{formationId}/modules', function (Request $request, $formationId) {
                // Vérifier que le formateur est bien assigné à cette formation
                $isAssigned = DB::table('formateur_formation')
                    ->where('user_id', $request->user()->id)
                    ->where('formation_id', $formationId)
                    ->exists();

                if (!$isAssigned) {
                    return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
                }

                $modules = DB::table('modules')
                    ->where('formation_id', $formationId)
                    ->orderBy('order')
                    ->get();

                return response()->json(['success' => true, 'data' => $modules]);
            });

            // Créer un module
            Route::post('/formations/{formationId}/modules', function (Request $request, $formationId) {
                $request->validate([
                    'title' => 'required|string|max:255',
                    'type' => 'required|in:video,document,quiz,assignment,resource',
                    'content' => 'nullable|string',
                    'video_url' => 'nullable|url',
                    'duration' => 'nullable|integer',
                    'order' => 'nullable|integer',
                ]);

                $moduleId = DB::table('modules')->insertGetId([
                    'formation_id' => $formationId,
                    'title' => $request->title,
                    'slug' => Str::slug($request->title . '-' . Str::random(5)),
                    'description' => $request->description,
                    'type' => $request->type,
                    'content' => $request->content,
                    'video_url' => $request->video_url,
                    'duration' => $request->duration,
                    'order' => $request->order ?? 0,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $module = DB::table('modules')->where('id', $moduleId)->first();
                return response()->json(['success' => true, 'message' => 'Module créé !', 'data' => $module], 201);
            });

            // Mettre à jour un module
            Route::put('/modules/{moduleId}', function (Request $request, $moduleId) {
                DB::table('modules')->where('id', $moduleId)->update([
                    'title' => $request->title,
                    'description' => $request->description,
                    'type' => $request->type,
                    'content' => $request->content,
                    'video_url' => $request->video_url,
                    'duration' => $request->duration,
                    'order' => $request->order,
                    'updated_at' => now(),
                ]);

                return response()->json(['success' => true, 'message' => 'Module mis à jour !']);
            });

            // Supprimer un module
            Route::delete('/modules/{moduleId}', function ($moduleId) {
                DB::table('modules')->where('id', $moduleId)->delete();
                return response()->json(['success' => true, 'message' => 'Module supprimé !']);
            });


            // Créer un quiz - DOIT être AVANT la route GET avec le même pattern
            Route::middleware('auth:sanctum')->post('/formations/{formationId}/quizzes', function (Request $request, $formationId) {
                try {
                    $request->validate([
                        'title' => 'required|string|max:255',
                        'description' => 'nullable|string',
                        'passing_score' => 'nullable|integer|min:0|max:100',
                        'time_limit' => 'nullable|integer|min:1',
                    ]);

                    $quiz = Quiz::create([
                        'formation_id' => $formationId,
                        'title' => $request->title,
                        'slug' => Str::slug($request->title . '-' . Str::random(5)),
                        'description' => $request->description,
                        'passing_score' => $request->passing_score ?? 70,
                        'time_limit' => $request->time_limit,
                        'is_active' => true,
                    ]);

                    return response()->json([
                        'success' => true,
                        'message' => 'Quiz créé avec succès !',
                        'data' => $quiz
                    ], 201);
                } catch (\Exception $e) {
                    \Log::error('Create quiz error: ' . $e->getMessage());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Liste des quiz d'une formation - APRÈS la route POST
            // Liste des quiz d'une formation (formateur)
            Route::middleware('auth:sanctum')->get('/formations/{formationId}/quizzes', function ($formationId) {
                try {
                    $quizzes = Quiz::where('formation_id', $formationId)
                        ->with([
                            'questions' => function ($q) {
                                $q->with('options')->orderBy('order');
                            }
                        ])
                        ->withCount('questions')
                        ->orderBy('order')
                        ->get();

                    return response()->json([
                        'success' => true,
                        'data' => $quizzes
                    ]);
                } catch (\Exception $e) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage(),
                        'data' => []
                    ]);
                }
            });

            // Route pour lister les questions d'un quiz
            Route::middleware('auth:sanctum')->get('/quizzes/{quizId}/questions', function ($quizId) {
                $questions = QuizQuestion::where('quiz_id', $quizId)
                    ->with('options')
                    ->orderBy('order')
                    ->get();

                return response()->json(['success' => true, 'data' => $questions]);
            });

            // Route pour supprimer une question
            Route::middleware('auth:sanctum')->delete('/questions/{questionId}', function ($questionId) {
                try {
                    $question = QuizQuestion::findOrFail($questionId);
                    $question->delete();
                    return response()->json(['success' => true, 'message' => 'Question supprimée']);
                } catch (\Exception $e) {
                    return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
                }
            });

            Route::middleware('auth:sanctum')->put('/quizzes/{quizId}', function (Request $request, $quizId) {
                $quiz = Quiz::findOrFail($quizId);

                $quiz->update([
                    'title' => $request->title ?? $quiz->title,
                    'description' => $request->description ?? $quiz->description,
                    'passing_score' => $request->passing_score ?? $quiz->passing_score,
                    'time_limit' => $request->time_limit ?? $quiz->time_limit,
                    'is_active' => $request->is_active ?? $quiz->is_active,
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Quiz mis à jour !',
                    'data' => $quiz
                ]);
            });

            // Supprimer un quiz (formateur)
            Route::middleware('auth:sanctum')->delete('/quizzes/{quizId}', function ($quizId) {
                $quiz = Quiz::findOrFail($quizId);
                $quiz->delete();

                return response()->json([
                    'success' => true,
                    'message' => 'Quiz supprimé !'
                ]);
            });

            // ============================================
            // ROUTES FORMATTEUR - GESTION DES QUESTIONS
            // ============================================

            // Ajouter une question à un quiz (formateur)
            Route::middleware('auth:sanctum')->post('/quiz-questions', function (Request $request) {
                try {
                    $quiz = Quiz::findOrFail($request->quiz_id);

                    $request->validate([
                        'question' => 'required|string',
                        'type' => 'required|in:multiple_choice,true_false,short_answer',
                        'points' => 'nullable|integer|min:1',
                        'explanation' => 'nullable|string',
                        'options' => 'required_if:type,multiple_choice,true_false|array',
                        'options.*.text' => 'required_if:type,multiple_choice,true_false|string',
                        'options.*.is_correct' => 'required_if:type,multiple_choice,true_false|boolean',
                    ]);

                    $question = QuizQuestion::create([
                        'quiz_id' => $quiz->id,
                        'question' => $request->question,
                        'type' => $request->type,
                        'points' => $request->points ?? 1,
                        'explanation' => $request->explanation,
                        'order' => QuizQuestion::where('quiz_id', $quiz->id)->max('order') + 1,
                    ]);

                    // Créer les options pour QCM et Vrai/Faux
                    if ($request->options && in_array($request->type, ['multiple_choice', 'true_false'])) {
                        foreach ($request->options as $i => $opt) {
                            QuizOption::create([
                                'question_id' => $question->id,
                                'option_text' => $opt['text'],
                                'is_correct' => $opt['is_correct'],
                                'order' => $i,
                            ]);
                        }
                    }

                    // Recharger avec les options
                    $question->load('options');

                    return response()->json([
                        'success' => true,
                        'message' => 'Question ajoutée avec succès !',
                        'data' => $question
                    ], 201);
                } catch (\Illuminate\Validation\ValidationException $e) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur de validation',
                        'errors' => $e->errors()
                    ], 422);
                } catch (\Exception $e) {
                    \Log::error('Add question error: ' . $e->getMessage());
                    \Log::error('Trace: ' . $e->getTraceAsString());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Modifier une question (formateur)
            Route::middleware('auth:sanctum')->put('/questions/{questionId}', function (Request $request, $questionId) {
                try {
                    $question = QuizQuestion::findOrFail($questionId);

                    $question->update([
                        'question' => $request->question ?? $question->question,
                        'type' => $request->type ?? $question->type,
                        'points' => $request->points ?? $question->points,
                        'explanation' => $request->explanation ?? $question->explanation,
                        'order' => $request->order ?? $question->order,
                    ]);

                    // Mettre à jour les options si fournies
                    if ($request->options && in_array($question->type, ['multiple_choice', 'true_false'])) {
                        // Supprimer les anciennes options
                        QuizOption::where('question_id', $question->id)->delete();

                        // Créer les nouvelles options
                        foreach ($request->options as $i => $opt) {
                            QuizOption::create([
                                'question_id' => $question->id,
                                'option_text' => $opt['text'],
                                'is_correct' => $opt['is_correct'] ?? false,
                                'order' => $i,
                            ]);
                        }
                    }

                    $question->load('options');

                    return response()->json([
                        'success' => true,
                        'message' => 'Question mise à jour !',
                        'data' => $question
                    ]);
                } catch (\Exception $e) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Supprimer une question (formateur)
            Route::middleware('auth:sanctum')->delete('/questions/{questionId}', function ($questionId) {
                try {
                    $question = QuizQuestion::findOrFail($questionId);
                    $question->delete(); // Les options sont supprimées en cascade

                    return response()->json([
                        'success' => true,
                        'message' => 'Question supprimée !'
                    ]);
                } catch (\Exception $e) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // ============================================
            // ROUTES FORMATTEUR - RÉSULTATS DES QUIZ
            // ============================================

            // Résultats d'un quiz (formateur)
            Route::middleware('auth:sanctum')->get('/quizzes/{quizId}/results', function ($quizId) {

                $quiz = Quiz::findOrFail($quizId);

                $attempts = QuizAttempt::where('quiz_id', $quizId)
                    ->with(['user', 'answers.question'])
                    ->orderBy('created_at', 'desc')
                    ->get();

                $stats = [
                    'total_attempts' => $attempts->count(),
                    'passed' => $attempts->where('passed', true)->count(),
                    'failed' => $attempts->where('passed', false)->count(),
                    'average_score' => round($attempts->avg('score') ?? 0),
                    'highest_score' => $attempts->max('score') ?? 0,
                    'lowest_score' => $attempts->min('score') ?? 0,
                ];

                return response()->json([
                    'success' => true,
                    'data' => [
                        'quiz' => $quiz,
                        'attempts' => $attempts,
                        'stats' => $stats,
                    ]
                ]);
            });

            // ============================================
            // RESSOURCES
            // ============================================

            Route::middleware('auth:sanctum')->get('/formations/{formationId}/resources', function ($formationId) {
                $resources = Resource::where('formation_id', $formationId)
                    ->orderBy('created_at', 'desc')
                    ->get();

                return response()->json(['success' => true, 'data' => $resources]);
            });

            // Upload de ressource avec fichier
            Route::middleware('auth:sanctum')->post('/formations/{formationId}/resources', function (Request $request, $formationId) {
                try {
                    \Log::info('Resource upload attempt', [
                        'user_id' => $request->user()->id ?? 'no user',
                        'formation_id' => $formationId,
                        'all_data' => $request->all(),
                        'has_file' => $request->hasFile('file'),
                        'file_info' => $request->hasFile('file') ? [
                            'name' => $request->file('file')->getClientOriginalName(),
                            'size' => $request->file('file')->getSize(),
                            'mime' => $request->file('file')->getMimeType()
                        ] : null
                    ]);

                    // Vérifier que le formateur est bien assigné à cette formation
                    $isAssigned = DB::table('formateur_formation')
                        ->where('user_id', $request->user()->id)
                        ->where('formation_id', $formationId)
                        ->exists();

                    if (!$isAssigned) {
                        return response()->json(['success' => false, 'message' => 'Non autorisé'], 403);
                    }

                    // Validation manuelle pour mieux gérer les erreurs
                    $errors = [];

                    if (empty($request->input('title'))) {
                        $errors['title'][] = 'Le titre est requis';
                    }

                    if (empty($request->input('type'))) {
                        $errors['type'][] = 'Le type est requis';
                    }

                    if ($request->hasFile('file')) {
                        $file = $request->file('file');
                        if ($file->getSize() > 102400 * 1024) { // 100MB en bytes
                            $errors['file'][] = 'Le fichier ne doit pas dépasser 100MB';
                        }
                    }

                    if (!empty($errors)) {
                        return response()->json([
                            'success' => false,
                            'message' => 'Erreur de validation',
                            'errors' => $errors
                        ], 422);
                    }

                    $resource = new Resource();
                    $resource->formation_id = $formationId;
                    $resource->user_id = $request->user()->id;
                    $resource->title = $request->title;
                    $resource->slug = Str::slug($request->title . '-' . Str::random(5));
                    $resource->type = $request->type;
                    $resource->description = $request->description;
                    $resource->is_downloadable = filter_var($request->is_downloadable, FILTER_VALIDATE_BOOLEAN) ?? true;

                    // Gérer l'upload de fichier
                    $hasFile = $request->hasFile('file');
                    \Log::info('File check', ['has_file' => $hasFile, 'external_url' => $request->external_url]);

                    if ($hasFile) {
                        $file = $request->file('file');
                        $type = $request->type;

                        // Déterminer le sous-dossier selon le type
                        $subFolder = match ($type) {
                            'video' => 'videos',
                            'audio' => 'audios',
                            'image' => 'images',
                            'pdf' => 'documents',
                            'document' => 'documents',
                            'presentation' => 'presentations',
                            'spreadsheet' => 'spreadsheets',
                            'archive' => 'archives',
                            default => 'others',
                        };

                        // Utiliser votre dossier materials
                        $folder = 'materials/' . $formationId . '/' . $subFolder;
                        $path = $file->store($folder, 'public');

                        $resource->file_path = $path;
                        $resource->file_name = $file->getClientOriginalName();
                        $resource->file_size = formatFileSize($file->getSize());
                        $resource->file_type = $file->getMimeType();
                    }

                    // Gérer le lien externe (seulement si pas de fichier uploadé)
                    if (!$request->hasFile('file') && $request->external_url) {
                        $resource->external_url = $request->external_url;
                    }

                    $resource->save();

                    // Recharger la ressource avec les relations
                    $resource->load('uploader');

                    return response()->json([
                        'success' => true,
                        'message' => 'Ressource ajoutée avec succès !',
                        'data' => $resource
                    ], 201);
                } catch (\Illuminate\Validation\ValidationException $e) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur de validation',
                        'errors' => $e->errors()
                    ], 422);
                } catch (\Exception $e) {
                    \Log::error('Upload resource error: ' . $e->getMessage());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur lors de l\'upload: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Créer un module avec upload de fichier
            Route::middleware('auth:sanctum')->post('/formations/{formationId}/modules', function (Request $request, $formationId) {
                try {
                    \Log::info('Module creation attempt', [
                        'user_id' => $request->user()->id ?? 'no user',
                        'formation_id' => $formationId,
                        'all_data' => $request->all(),
                        'has_file' => $request->hasFile('file'),
                        'file_info' => $request->hasFile('file') ? [
                            'name' => $request->file('file')->getClientOriginalName(),
                            'size' => $request->file('file')->getSize(),
                            'mime' => $request->file('file')->getMimeType()
                        ] : null
                    ]);

                    // Validation manuelle pour mieux gérer les erreurs
                    $errors = [];

                    if (empty($request->input('title'))) {
                        $errors['title'][] = 'Le titre est requis';
                    }

                    if (empty($request->input('type'))) {
                        $errors['type'][] = 'Le type est requis';
                    }

                    if ($request->hasFile('file')) {
                        $file = $request->file('file');
                        if ($file->getSize() > 512000 * 1024) { // 500MB en bytes
                            $errors['file'][] = 'Le fichier ne doit pas dépasser 500MB';
                        }
                    }

                    if (!empty($errors)) {
                        return response()->json([
                            'success' => false,
                            'message' => 'Erreur de validation',
                            'errors' => $errors
                        ], 422);
                    }

                    $moduleData = [
                        'formation_id' => $formationId,
                        'title' => $request->title,
                        'slug' => Str::slug($request->title . '-' . Str::random(5)),
                        'description' => $request->description,
                        'type' => $request->type,
                        'content' => $request->content,
                        'video_url' => $request->video_url,
                        'duration' => $request->duration,
                        'order' => $request->order ?? 0,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];

                    // Gérer l'upload de fichier
                    if ($request->hasFile('file')) {
                        $file = $request->file('file');
                        $type = $request->type;

                        // Déterminer le sous-dossier selon le type de module
                        $subFolder = match ($type) {
                            'video' => 'videos',
                            'audio' => 'audios',
                            'document' => 'documents',
                            'presentation' => 'presentations',
                            'assignment' => 'assignments',
                            default => 'others',
                        };

                        // Stocker dans materials/formation_id/type/
                        $folder = 'materials/' . $formationId . '/' . $subFolder;
                        $path = $file->store($folder, 'public');

                        $moduleData['file_path'] = $path;
                        $moduleData['file_name'] = $file->getClientOriginalName();
                        $moduleData['file_size'] = formatFileSize($file->getSize());
                        $moduleData['file_type'] = $file->getMimeType();
                    }

                    $moduleId = DB::table('modules')->insertGetId($moduleData);
                    $module = DB::table('modules')->where('id', $moduleId)->first();

                    return response()->json([
                        'success' => true,
                        'message' => 'Module créé avec succès !',
                        'data' => $module
                    ], 201);
                } catch (\Exception $e) {
                    \Log::error('Create module error: ' . $e->getMessage());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Mettre à jour une ressource (contenu rédigeable)
            Route::middleware('auth:sanctum')->put('/resources/{id}', function (Request $request, $id) {
                try {
                    $resource = Resource::findOrFail($id);

                    $resource->update([
                        'title' => $request->title ?? $resource->title,
                        'type' => $request->type ?? $resource->type,
                        'description' => $request->description ?? $resource->description,
                        'is_downloadable' => $request->is_downloadable ?? $resource->is_downloadable,
                        'external_url' => $request->external_url ?? $resource->external_url,
                    ]);

                    // Remplacer le fichier si un nouveau est uploadé
                    if ($request->hasFile('file')) {
                        // Supprimer l'ancien fichier
                        if ($resource->file_path && Storage::disk('public')->exists($resource->file_path)) {
                            Storage::disk('public')->delete($resource->file_path);
                        }

                        $file = $request->file('file');
                        $folder = 'resources/' . $resource->formation_id . '/' . $resource->type;
                        $path = $file->store($folder, 'public');

                        $resource->update([
                            'file_path' => $path,
                            'file_name' => $file->getClientOriginalName(),
                            'file_size' => formatFileSize($file->getSize()),
                            'file_type' => $file->getMimeType(),
                        ]);
                    }

                    return response()->json([
                        'success' => true,
                        'message' => 'Ressource mise à jour !',
                        'data' => $resource->fresh()
                    ]);
                } catch (\Exception $e) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            Route::middleware('auth:sanctum')->delete('/resources/{resourceId}', function ($resourceId) {
                $resource = Resource::findOrFail($resourceId);

                if ($resource->file_path && Storage::disk('public')->exists($resource->file_path)) {
                    Storage::disk('public')->delete($resource->file_path);
                }

                $resource->delete();
                return response()->json(['success' => true, 'message' => 'Ressource supprimée !']);
            });

            // ============================================
            // APPRENANTS
            // ============================================

            Route::get('/formations/{formationId}/students', function ($formationId) {
                $students = Inscription::where('formation_id', $formationId)
                    ->with(['user', 'formation'])
                    ->orderBy('created_at', 'desc')
                    ->get();

                return response()->json(['success' => true, 'data' => $students]);
            });

            // Progression d'un apprenant
            Route::get('/students/{userId}/progress/{formationId}', function ($userId, $formationId) {
                $progress = DB::table('module_progress')
                    ->join('modules', 'module_progress.module_id', '=', 'modules.id')
                    ->where('module_progress.user_id', $userId)
                    ->where('modules.formation_id', $formationId)
                    ->select('modules.title', 'module_progress.completed', 'module_progress.score', 'module_progress.completed_at')
                    ->get();

                return response()->json(['success' => true, 'data' => $progress]);
            });

            // ============================================
            // FEEDBACKS
            // ============================================

            Route::get('/feedbacks', function (Request $request) {
                $formateurId = $request->user()->id;
                $formationIds = DB::table('formateur_formation')
                    ->where('user_id', $formateurId)
                    ->pluck('formation_id');

                $feedbacks = DB::table('feedbacks')
                    ->whereIn('formation_id', $formationIds)
                    ->orWhere('formateur_id', $formateurId)
                    ->orderBy('created_at', 'desc')
                    ->get();

                // Ajouter les infos utilisateur
                $feedbacks = $feedbacks->map(function ($fb) {
                    $user = User::find($fb->user_id);
                    $fb->user_name = $user ? $user->first_name . ' ' . $user->last_name : 'Anonyme';
                    $fb->formation_title = Formation::find($fb->formation_id)->title ?? 'Formation';
                    return $fb;
                });

                return response()->json(['success' => true, 'data' => $feedbacks]);
            });

            Route::put('/feedbacks/{feedbackId}/approve', function ($feedbackId) {
                DB::table('feedbacks')->where('id', $feedbackId)->update([
                    'is_approved' => true,
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Feedback approuvé']);
            });

            // ============================================
            // ASSIGNER UN FORMATEUR À UNE FORMATION
            // ============================================

            Route::post('/assign', function (Request $request) {
                $request->validate([
                    'user_id' => 'required|exists:users,id',
                    'formation_id' => 'required|exists:formations,id',
                ]);

                // Vérifier si déjà assigné
                $exists = DB::table('formateur_formation')
                    ->where('user_id', $request->user_id)
                    ->where('formation_id', $request->formation_id)
                    ->exists();

                if ($exists) {
                    return response()->json(['success' => false, 'message' => 'Déjà assigné'], 400);
                }

                DB::table('formateur_formation')->insert([
                    'user_id' => $request->user_id,
                    'formation_id' => $request->formation_id,
                    'role' => $request->role ?? 'instructor',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                return response()->json(['success' => true, 'message' => 'Formateur assigné !']);
            });
        });

        Route::put('/events/{id}', function (Request $request, $id) {
            DB::table('events')->where('id', $id)->update([
                'title' => $request->title,
                'description' => $request->description,
                'type' => $request->type,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
                'location' => $request->location,
                'address' => $request->address,
                'max_participants' => $request->max_participants,
                'price' => $request->price ?? 0,
                'status' => $request->status ?? 'upcoming',
                'is_featured' => $request->is_featured ?? 0,
                'updated_at' => now(),
            ]);
            return response()->json(['success' => true, 'message' => 'Événement mis à jour']);
        });

        Route::delete('/events/{id}', function ($id) {
            DB::table('events')->where('id', $id)->delete();
            return response()->json(['success' => true, 'message' => 'Événement supprimé']);
        });

        // Inscriptions
        Route::get('/inscriptions', function () {
            return response()->json(['success' => true, 'data' => Inscription::with(['user', 'formation'])->orderBy('created_at', 'desc')->get()]);
        });

        Route::put('/inscriptions/{id}/status', function (Request $request, $id) {
            $inscription = Inscription::findOrFail($id);
            $inscription->update(['status' => $request->status]);
            return response()->json(['success' => true, 'message' => 'Statut mis à jour']);
        });

        // Quiz CRUD
        Route::post('/quizzes', function (Request $request) {
            $request->validate([
                'formation_id' => 'required|exists:formations,id',
                'title' => 'required|string|max:255',
            ]);

            $quiz = Quiz::create([
                'formation_id' => $request->formation_id,
                'title' => $request->title,
                'description' => $request->description,
                'passing_score' => $request->passing_score ?? 70,
                'time_limit' => $request->time_limit ?? 30,
                'is_active' => true,
            ]);

            return response()->json(['success' => true, 'data' => $quiz], 201);
        });

        Route::put('/quizzes/{id}', function (Request $request, $id) {
            $quiz = Quiz::findOrFail($id);
            $quiz->update($request->all());
            return response()->json(['success' => true, 'data' => $quiz]);
        });

        Route::delete('/quizzes/{id}', function ($id) {
            Quiz::findOrFail($id)->delete();
            return response()->json(['success' => true, 'message' => 'Quiz supprimé']);
        });

        // Questions CRUD
        Route::post('/quizzes/{quizId}/questions', function (Request $request, $quizId) {
            $request->validate([
                'question' => 'required|string',
                'type' => 'required|in:multiple_choice,true_false,short_answer',
                'options' => 'required_if:type,multiple_choice,true_false|array',
            ]);

            $question = QuizQuestion::create([
                'quiz_id' => $quizId,
                'question' => $request->question,
                'type' => $request->type,
                'points' => $request->points ?? 1,
                'order' => $request->order ?? 0,
            ]);

            if ($request->options) {
                foreach ($request->options as $index => $option) {
                    QuizOption::create([
                        'question_id' => $question->id,
                        'option_text' => $option['text'],
                        'is_correct' => $option['is_correct'] ?? false,
                        'order' => $index,
                    ]);
                }
            }

            return response()->json(['success' => true, 'data' => $question->load('options')], 201);
        });

        Route::delete('/questions/{id}', function ($id) {
            QuizQuestion::findOrFail($id)->delete();
            return response()->json(['success' => true, 'message' => 'Question supprimée']);
        });

        // Paiements
        Route::get('/payments', function () {
            $payments = Schema::hasTable('payments') ? DB::table('payments')->orderBy('created_at', 'desc')->get() : [];
            return response()->json(['success' => true, 'data' => $payments]);
        });

        Route::get('/dashboard', function () {
            return response()->json([
                'success' => true,
                'data' => [
                    'stats' => [
                        'total_users' => User::count(),
                        'new_users' => User::where('created_at', '>=', now()->subMonth())->count(),
                        'total_formations' => Formation::count(),
                        'active_formations' => Formation::where('status', 'published')->count(),
                        'total_inscriptions' => Inscription::count(),
                        'pending_inscriptions' => Inscription::where('status', 'pending')->count(),
                        'confirmed_inscriptions' => Inscription::where('status', 'confirmed')->count(),
                        'completed_inscriptions' => Inscription::where('status', 'completed')->count(),
                        'total_quizzes' => Quiz::count(),
                        'total_resources' => Resource::count(),
                        'total_events' => DB::table('events')->count(),
                        'upcoming_events' => DB::table('events')->where('start_date', '>', now())->count(),
                        'total_payments' => 0,
                        'pending_payments' => 0,
                    ],
                    'recent_inscriptions' => Inscription::with(['user', 'formation'])
                        ->orderBy('created_at', 'desc')
                        ->limit(10)
                        ->get(),
                    'recent_users' => User::orderBy('created_at', 'desc')->limit(5)->get(),
                ]
            ]);
        });

        // ============================================
        // ROUTES ADMIN
        // ============================================

        Route::middleware('auth:sanctum')->prefix('admin')->group(function () {

            // ============================================
            // GESTION DU BLOG
            // ============================================

            // Liste des articles (admin)
            Route::get('/blog', function (Request $request) {
                try {
                    if (!Schema::hasTable('blog_posts')) {
                        return response()->json(['success' => true, 'data' => []]);
                    }

                    $posts = DB::table('blog_posts')
                        ->orderBy('created_at', 'desc')
                        ->get();

                    return response()->json(['success' => true, 'data' => $posts]);
                } catch (\Exception $e) {
                    \Log::error('Admin blog error: ' . $e->getMessage());
                    return response()->json(['success' => false, 'message' => 'Erreur: ' . $e->getMessage()], 500);
                }
            });

            // Créer un article
            Route::post('/blog', function (Request $request) {
                try {
                    \Log::info('Blog post creation attempt', [
                        'user_id' => $request->user()->id ?? 'no user',
                        'all_data' => $request->all(),
                        'has_file' => $request->hasFile('image'),
                        'file_info' => $request->hasFile('image') ? [
                            'name' => $request->file('image')->getClientOriginalName(),
                            'size' => $request->file('image')->getSize(),
                            'mime' => $request->file('image')->getMimeType()
                        ] : null
                    ]);

                    $request->validate([
                        'title' => 'required|string|max:255',
                        'content' => 'required|string',
                        'status' => 'required|in:draft,published',
                    ]);

                    $slug = Str::slug($request->title) . '-' . Str::random(5);

                    $postData = [
                        'title' => $request->title,
                        'slug' => $slug,
                        'content' => $request->content,
                        'excerpt' => $request->excerpt ?? substr(strip_tags($request->content), 0, 150),
                        'category' => $request->category,
                        'status' => $request->status,
                        'author_id' => $request->user()->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];

                    // Gérer l'upload d'image
                    if ($request->hasFile('image')) {
                        $file = $request->file('image');
                        \Log::info('Image upload', ['file' => $file->getClientOriginalName()]);

                        $path = $file->store('blog-images', 'public');
                        $postData['image'] = $path;

                        \Log::info('Image stored', ['path' => $path]);
                    }

                    $postId = DB::table('blog_posts')->insertGetId($postData);
                    $post = DB::table('blog_posts')->where('id', $postId)->first();

                    \Log::info('Blog post created', ['id' => $postId, 'image' => $postData['image'] ?? 'none']);

                    return response()->json([
                        'success' => true,
                        'message' => 'Article créé avec succès !',
                        'data' => $post
                    ], 201);
                } catch (\Exception $e) {
                    \Log::error('Create blog post error: ' . $e->getMessage());
                    \Log::error('Trace: ' . $e->getTraceAsString());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Modifier un article
            Route::put('/blog/{id}', function (Request $request, $id) {
                try {
                    $post = DB::table('blog_posts')->where('id', $id)->first();

                    if (!$post) {
                        return response()->json(['success' => false, 'message' => 'Article non trouvé'], 404);
                    }

                    $updateData = [
                        'title' => $request->title ?? $post->title,
                        'content' => $request->content ?? $post->content,
                        'excerpt' => $request->excerpt ?? $post->excerpt,
                        'category' => $request->category ?? $post->category,
                        'status' => $request->status ?? $post->status,
                        'updated_at' => now(),
                    ];

                    // Gérer l'upload d'image
                    if ($request->hasFile('image')) {
                        // Supprimer l'ancienne image
                        if ($post->image && Storage::disk('public')->exists($post->image)) {
                            Storage::disk('public')->delete($post->image);
                        }

                        $file = $request->file('image');
                        $path = $file->store('blog-images', 'public');
                        $updateData['image'] = $path;
                    }

                    DB::table('blog_posts')->where('id', $id)->update($updateData);
                    $updatedPost = DB::table('blog_posts')->where('id', $id)->first();

                    return response()->json([
                        'success' => true,
                        'message' => 'Article mis à jour !',
                        'data' => $updatedPost
                    ]);
                } catch (\Exception $e) {
                    \Log::error('Update blog post error: ' . $e->getMessage());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Supprimer un article
            Route::delete('/blog/{id}', function ($id) {
                try {
                    $post = DB::table('blog_posts')->where('id', $id)->first();

                    if (!$post) {
                        return response()->json(['success' => false, 'message' => 'Article non trouvé'], 404);
                    }

                    // Supprimer l'image
                    if ($post->image && Storage::disk('public')->exists($post->image)) {
                        Storage::disk('public')->delete($post->image);
                    }

                    DB::table('blog_posts')->where('id', $id)->delete();

                    return response()->json(['success' => true, 'message' => 'Article supprimé !']);
                } catch (\Exception $e) {
                    \Log::error('Delete blog post error: ' . $e->getMessage());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });
            // ============================================
            // GESTION DES FEEDBACKS
            // ============================================

            // Liste des feedbacks
            Route::get('/feedbacks', function () {
                $feedbacks = DB::table('feedbacks')
                    ->orderBy('created_at', 'desc')
                    ->get();

                // Ajouter les infos utilisateur
                $feedbacks = $feedbacks->map(function ($fb) {
                    $user = User::find($fb->user_id);
                    $fb->user_name = $user ? $user->first_name . ' ' . $user->last_name : 'Anonyme';
                    $fb->formation_title = Formation::find($fb->formation_id)->title ?? 'Formation';
                    return $fb;
                });

                return response()->json(['success' => true, 'data' => $feedbacks]);
            });

            // ============================================
            // GESTION DES UTILISATEURS
            // ============================================

            // Liste des utilisateurs
            Route::get('/users', function (Request $request) {
                $query = User::query();

                if ($request->has('role')) {
                    $query->where('role', $request->role);
                }
                if ($request->has('search')) {
                    $search = $request->search;
                    $query->where(function ($q) use ($search) {
                        $q->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
                }

                $users = $query->orderBy('created_at', 'desc')->paginate(20);
                return response()->json(['success' => true, 'data' => $users]);
            });

            // Détail d'un utilisateur
            Route::get('/users/{id}', function ($id) {
                $user = User::with(['inscriptions.formation', 'certificates'])->findOrFail($id);
                return response()->json(['success' => true, 'data' => $user]);
            });

            // Créer un utilisateur
            Route::post('/users', function (Request $request) {
                $request->validate([
                    'first_name' => 'required|string|max:255',
                    'last_name' => 'required|string|max:255',
                    'email' => 'required|email|unique:users',
                    'password' => 'required|min:6',
                    'role' => 'required|in:admin,formateur,apprenant,partenaire',
                ]);

                $user = User::create([
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'email' => $request->email,
                    'phone' => $request->phone,
                    'password' => Hash::make($request->password),
                    'role' => $request->role,
                    'gender' => $request->gender,
                    'city' => $request->city,
                    'commune' => $request->commune,
                    'education_level' => $request->education_level,
                    'is_active' => true,
                ]);

                return response()->json(['success' => true, 'message' => 'Utilisateur créé', 'data' => $user], 201);
            });

            // Modifier un utilisateur
            Route::put('/users/{id}', function (Request $request, $id) {
                $user = User::findOrFail($id);
                $user->update($request->only([
                    'first_name',
                    'last_name',
                    'email',
                    'phone',
                    'role',
                    'gender',
                    'city',
                    'commune',
                    'education_level',
                    'profession',
                    'is_active'
                ]));

                if ($request->password) {
                    $user->update(['password' => Hash::make($request->password)]);
                }

                return response()->json(['success' => true, 'message' => 'Utilisateur mis à jour', 'data' => $user]);
            });

            // Supprimer un utilisateur
            Route::delete('/users/{id}', function ($id) {
                $user = User::findOrFail($id);
                $user->delete();
                return response()->json(['success' => true, 'message' => 'Utilisateur supprimé']);
            });

            // Activer/Désactiver un utilisateur
            Route::put('/users/{id}/toggle-active', function ($id) {
                $user = User::findOrFail($id);
                $user->update(['is_active' => !$user->is_active]);
                return response()->json([
                    'success' => true,
                    'message' => $user->is_active ? 'Utilisateur activé' : 'Utilisateur désactivé',
                    'is_active' => $user->is_active
                ]);
            });

            // ============================================
            // GESTION DES FORMATIONS
            // ============================================

            // Liste des formations (toutes)
            Route::get('/formations', function () {
                $formations = Formation::withCount('inscriptions')->orderBy('created_at', 'desc')->get();
                return response()->json(['success' => true, 'data' => $formations]);
            });

            // Créer une formation
            Route::post('/formations', function (Request $request) {
                $request->validate([
                    'title' => 'required|string|max:255',
                    'description' => 'required|string',
                ]);

                $formation = Formation::create([
                    'title' => $request->title,
                    'slug' => Str::slug($request->title . '-' . Str::random(5)),
                    'description' => $request->description,
                    'category' => $request->category,
                    'duration' => $request->duration,
                    'price' => $request->price ?? 0,
                    'status' => $request->status ?? 'draft',
                    'max_students' => $request->max_students,
                    'start_date' => $request->start_date,
                    'end_date' => $request->end_date,
                    'objectives' => $request->objectives,
                    'prerequisites' => $request->prerequisites,
                ]);

                return response()->json(['success' => true, 'message' => 'Formation créée !', 'data' => $formation], 201);
            });

            // Modifier une formation
            Route::put('/formations/{id}', function (Request $request, $id) {
                $formation = Formation::findOrFail($id);

                if ($request->has('title') && $request->title !== $formation->title) {
                    $request->merge(['slug' => Str::slug($request->title . '-' . Str::random(5))]);
                }

                $formation->update($request->all());
                return response()->json(['success' => true, 'message' => 'Formation mise à jour', 'data' => $formation]);
            });

            // Supprimer une formation
            Route::delete('/formations/{id}', function ($id) {
                Formation::findOrFail($id)->delete();
                return response()->json(['success' => true, 'message' => 'Formation supprimée']);
            });

            // ============================================
            // GESTION DES INSCRIPTIONS
            // ============================================

            // Liste des inscriptions
            Route::get('/inscriptions', function (Request $request) {
                $query = Inscription::with(['user', 'formation']);

                if ($request->has('status')) {
                    $query->where('status', $request->status);
                }
                if ($request->has('formation_id')) {
                    $query->where('formation_id', $request->formation_id);
                }

                $inscriptions = $query->orderBy('created_at', 'desc')->paginate(20);
                return response()->json(['success' => true, 'data' => $inscriptions]);
            });

            // Détail d'une inscription
            Route::get('/inscriptions/{id}', function ($id) {
                $inscription = Inscription::with(['user', 'formation', 'payment', 'certificate'])->findOrFail($id);
                return response()->json(['success' => true, 'data' => $inscription]);
            });

            // Changer le statut d'une inscription
            Route::put('/inscriptions/{id}/status', function (Request $request, $id) {
                $inscription = Inscription::findOrFail($id);
                $request->validate(['status' => 'required|in:pending,confirmed,rejected,completed']);

                $inscription->update([
                    'status' => $request->status,
                    'admin_notes' => $request->admin_notes,
                ]);

                return response()->json(['success' => true, 'message' => 'Statut mis à jour']);
            });

            // Supprimer une inscription
            Route::delete('/inscriptions/{id}', function ($id) {
                Inscription::findOrFail($id)->delete();
                return response()->json(['success' => true, 'message' => 'Inscription supprimée']);
            });

            // ============================================
            // GESTION DES ÉVÉNEMENTS
            // ============================================

            // Liste des événements
            Route::get('/events', function () {
                $events = DB::table('events')->orderBy('start_date', 'desc')->get();
                return response()->json(['success' => true, 'data' => $events]);
            });

            // Créer un événement
            Route::post('/events', function (Request $request) {
                $request->validate([
                    'title' => 'required|string|max:255',
                    'description' => 'required|string',
                    'type' => 'required|string',
                    'start_date' => 'required|date',
                    'end_date' => 'required|date|after:start_date',
                    'location' => 'required|string',
                ]);

                $id = DB::table('events')->insertGetId([
                    'title' => $request->title,
                    'slug' => Str::slug($request->title . '-' . Str::random(5)),
                    'description' => $request->description,
                    'type' => $request->type,
                    'start_date' => $request->start_date,
                    'end_date' => $request->end_date,
                    'location' => $request->location,
                    'address' => $request->address,
                    'max_participants' => $request->max_participants,
                    'price' => $request->price ?? 0,
                    'status' => $request->status ?? 'upcoming',
                    'is_featured' => $request->is_featured ?? 0,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $event = DB::table('events')->where('id', $id)->first();
                return response()->json(['success' => true, 'message' => 'Événement créé !', 'data' => $event], 201);
            });

            // Modifier un événement
            Route::put('/events/{id}', function (Request $request, $id) {
                DB::table('events')->where('id', $id)->update([
                    'title' => $request->title,
                    'description' => $request->description,
                    'type' => $request->type,
                    'start_date' => $request->start_date,
                    'end_date' => $request->end_date,
                    'location' => $request->location,
                    'address' => $request->address,
                    'max_participants' => $request->max_participants,
                    'price' => $request->price ?? 0,
                    'status' => $request->status ?? 'upcoming',
                    'is_featured' => $request->is_featured ?? 0,
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Événement mis à jour']);
            });

            // Supprimer un événement
            Route::delete('/events/{id}', function ($id) {
                DB::table('events')->where('id', $id)->delete();
                return response()->json(['success' => true, 'message' => 'Événement supprimé']);
            });

            // Participants d'un événement
            Route::get('/events/{id}/participants', function ($id) {
                $participants = DB::table('event_participants')
                    ->join('users', 'event_participants.user_id', '=', 'users.id')
                    ->where('event_participants.event_id', $id)
                    ->select('users.id', 'users.first_name', 'users.last_name', 'users.email', 'users.phone', 'event_participants.status', 'event_participants.registered_at')
                    ->get();

                return response()->json(['success' => true, 'data' => $participants]);
            });

            // ============================================
            // GESTION DES QUIZ
            // ============================================

            // Liste des quiz
            Route::get('/quizzes', function () {
                $quizzes = Quiz::with('formation')->withCount('questions')->orderBy('created_at', 'desc')->get();
                return response()->json(['success' => true, 'data' => $quizzes]);
            });

            // Supprimer un quiz
            Route::delete('/quizzes/{id}', function ($id) {
                Quiz::findOrFail($id)->delete();
                return response()->json(['success' => true, 'message' => 'Quiz supprimé']);
            });

            // ============================================
            // GESTION DES RESSOURCES
            // ============================================

            // Liste des ressources
            Route::get('/resources', function () {
                $resources = Resource::with('formation')->orderBy('created_at', 'desc')->get();
                return response()->json(['success' => true, 'data' => $resources]);
            });

            // Supprimer une ressource
            Route::delete('/resources/{id}', function ($id) {
                $resource = Resource::findOrFail($id);
                if ($resource->file_path && Storage::disk('public')->exists($resource->file_path)) {
                    Storage::disk('public')->delete($resource->file_path);
                }
                $resource->delete();
                return response()->json(['success' => true, 'message' => 'Ressource supprimée']);
            });

            // ============================================
            // GESTION DES MODULES
            // ============================================

            // Liste des modules
            Route::get('/modules', function () {
                $modules = DB::table('modules')
                    ->join('formations', 'modules.formation_id', '=', 'formations.id')
                    ->select('modules.*', 'formations.title as formation_title')
                    ->orderBy('modules.created_at', 'desc')
                    ->get();
                return response()->json(['success' => true, 'data' => $modules]);
            });

            // Supprimer un module
            Route::delete('/modules/{id}', function ($id) {
                DB::table('modules')->where('id', $id)->delete();
                return response()->json(['success' => true, 'message' => 'Module supprimé']);
            });

            // ============================================
            // ROUTES CERTIFICATS - ADMIN
            // ============================================

            // Liste des inscriptions pouvant être certifiées (formation terminée, pas encore de certificat)
            Route::middleware('auth:sanctum')->get('/certifiable', function () {
                $certifiable = Inscription::where('status', 'completed')
                    ->whereDoesntHave('certificate')
                    ->with(['user', 'formation'])
                    ->orderBy('updated_at', 'desc')
                    ->get();

                return response()->json(['success' => true, 'data' => $certifiable]);
            });

            // Liste de tous les certificats émis
            Route::get('/certificates', function () {
                $certificates = DB::table('certificates')
                    ->join('users', 'certificates.user_id', '=', 'users.id')
                    ->join('formations', 'certificates.formation_id', '=', 'formations.id')
                    ->select(
                        'certificates.*',
                        'users.first_name',
                        'users.last_name',
                        'users.email as user_email',
                        'formations.title as formation_title'
                    )
                    ->orderBy('certificates.created_at', 'desc')
                    ->get();

                return response()->json(['success' => true, 'data' => $certificates]);
            });

            // Certifier un apprenant (admin)
            Route::middleware('auth:sanctum')->post('/certify', function (Request $request) {
                $request->validate([
                    'user_id' => 'required|exists:users,id',
                    'formation_id' => 'required|exists:formations,id',
                    'inscription_id' => 'required|exists:inscriptions,id',
                    'grade' => 'nullable|string|in:Excellent,Très Bien,Bien,Satisfaisant',
                ]);

                // Vérifier si déjà certifié
                $exists = DB::table('certificates')
                    ->where('user_id', $request->user_id)
                    ->where('formation_id', $request->formation_id)
                    ->exists();

                if ($exists) {
                    return response()->json(['success' => false, 'message' => 'Déjà certifié'], 400);
                }

                // Générer un numéro de certificat unique
                $year = date('Y');
                $count = DB::table('certificates')->count() + 1;
                $certificateNumber = 'BMA-CERT-' . $year . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

                $certificateId = DB::table('certificates')->insertGetId([
                    'user_id' => $request->user_id,
                    'formation_id' => $request->formation_id,
                    'inscription_id' => $request->inscription_id,
                    'certificate_number' => $certificateNumber,
                    'issue_date' => now()->format('Y-m-d'),
                    'grade' => $request->grade ?? 'Satisfaisant',
                    'status' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Notification à l'apprenant
                $user = User::find($request->user_id);
                $formation = Formation::find($request->formation_id);
                NotificationService::certificateEarned($user, (object)[
                    'formation' => $formation,
                    'certificate_number' => $certificateNumber,
                ]);

                $certificate = DB::table('certificates')->where('id', $certificateId)->first();

                return response()->json([
                    'success' => true,
                    'message' => 'Certificat émis avec succès !',
                    'data' => $certificate
                ], 201);
            });

            // Révoquer un certificat
            Route::middleware('auth:sanctum')->put('/certificates/{id}/revoke', function ($id) {
                DB::table('certificates')->where('id', $id)->update([
                    'status' => 'revoked',
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Certificat révoqué']);
            });

            // Télécharger un certificat (admin ou apprenant propriétaire)
            // Télécharger un certificat - Accepter le token dans l'URL
            Route::get('/apprenant/certificates/{id}/download', function (Request $request, $id) {
                // Récupérer le token depuis l'URL ou le header
                $token = $request->query('token');

                if ($token) {
                    // Définir le token dans le header Authorization
                    $request->headers->set('Authorization', 'Bearer ' . $token);

                    // Authentifier manuellement l'utilisateur
                    $accessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
                    if ($accessToken && $accessToken->tokenable) {
                        auth()->setUser($accessToken->tokenable);
                    } else {
                        return response()->json([
                            'success' => false,
                            'message' => 'Token invalide ou expiré.'
                        ], 401);
                    }
                }

                // Vérifier que l'utilisateur est maintenant authentifié
                if (!auth()->check()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Non authentifié. Veuillez vous connecter.'
                    ], 401);
                }

                $certificate = DB::table('certificates')
                    ->where('id', $id)
                    ->where('user_id', auth()->id())
                    ->first();

                if (!$certificate) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Certificat non trouvé ou non autorisé'
                    ], 404);
                }

                // Si le PDF existe déjà
                if ($certificate->file_path && Storage::disk('public')->exists($certificate->file_path)) {
                    return Storage::disk('public')->download(
                        $certificate->file_path,
                        'certificat-' . $certificate->certificate_number . '.pdf'
                    );
                }

                // Sinon, générer le PDF
                $user = User::find($certificate->user_id);
                $formation = Formation::find($certificate->formation_id);

                $qrCode = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" . urlencode(url('/api/v1/verify-certificate/' . $certificate->certificate_number));

                $pdf = PDF::loadView('certificates.template', [
                    'certificate' => $certificate,
                    'user' => $user,
                    'formation' => $formation,
                    'issue_date' => date('d/m/Y', strtotime($certificate->issue_date)),
                    'qr_code' => $qrCode,
                ]);

                $pdf->setPaper('A4', 'landscape');

                return $pdf->download('certificat-' . $certificate->certificate_number . '.pdf');
            })->withoutMiddleware(['auth:sanctum']); // ← Ici on enlève le middleware auth:sanctum pour cette route

            // Vérification publique d'un certificat
            Route::get('/verify-certificate/{number}', function ($number) {
                $certificate = DB::table('certificates')
                    ->join('users', 'certificates.user_id', '=', 'users.id')
                    ->join('formations', 'certificates.formation_id', '=', 'formations.id')
                    ->where('certificate_number', $number)
                    ->where('status', 'active')
                    ->select(
                        'certificates.*',
                        'users.first_name',
                        'users.last_name',
                        'formations.title as formation_title'
                    )
                    ->first();

                if (!$certificate) {
                    return response()->json(['success' => false, 'message' => 'Certificat invalide ou révoqué'], 404);
                }

                return response()->json([
                    'success' => true,
                    'data' => [
                        'certificate_number' => $certificate->certificate_number,
                        'name' => $certificate->first_name . ' ' . $certificate->last_name,
                        'formation' => $certificate->formation_title,
                        'grade' => $certificate->grade,
                        'issue_date' => date('d/m/Y', strtotime($certificate->issue_date)),
                        'status' => $certificate->status,
                    ]
                ]);
            });

            // ============================================
            // GESTION DES PAIEMENTS
            // ============================================

            // Liste des paiements
            Route::get('/payments', function () {
                $payments = [];
                if (Schema::hasTable('payments')) {
                    $payments = DB::table('payments')
                        ->join('users', 'payments.user_id', '=', 'users.id')
                        ->select('payments.*', 'users.first_name', 'users.last_name', 'users.email')
                        ->orderBy('payments.created_at', 'desc')
                        ->get();
                }
                return response()->json(['success' => true, 'data' => $payments]);
            });

            // ============================================
            // GESTION DU BLOG
            // ============================================

            // Liste des articles
            Route::get('/blog', function () {
                $posts = DB::table('blog_posts')
                    ->leftJoin('users', 'blog_posts.author_id', '=', 'users.id')
                    ->select('blog_posts.*', 'users.first_name', 'users.last_name')
                    ->orderBy('blog_posts.created_at', 'desc')
                    ->get();
                return response()->json(['success' => true, 'data' => $posts]);
            });

            // Créer un article
            Route::post('/blog', function (Request $request) {
                try {
                    $request->validate([
                        'title' => 'required|string|max:255',
                        'content' => 'required|string',
                        'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120', // 5MB max
                    ]);

                    $data = [
                        'title' => $request->title,
                        'slug' => Str::slug($request->title . '-' . Str::random(5)),
                        'content' => $request->content,
                        'excerpt' => $request->excerpt ?? substr(strip_tags($request->content), 0, 150),
                        'category' => $request->category,
                        'author_id' => $request->user()->id,
                        'status' => $request->status ?? 'draft',
                        'published_at' => $request->status === 'published' ? now() : null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];

                    // Gérer l'upload d'image
                    if ($request->hasFile('image')) {
                        $file = $request->file('image');

                        // Vérifier que le fichier est valide
                        if (!$file->isValid()) {
                            return response()->json(['success' => false, 'message' => 'Fichier invalide'], 400);
                        }

                        // Stocker l'image dans storage/app/public/blog-images
                        $path = $file->store('blog-images', 'public');

                        if (!$path) {
                            return response()->json(['success' => false, 'message' => 'Erreur lors du stockage'], 500);
                        }

                        $data['image'] = $path;

                        \Log::info('Image blog uploadée: ' . $path);
                    }

                    $id = DB::table('blog_posts')->insertGetId($data);
                    $post = DB::table('blog_posts')->where('id', $id)->first();

                    // Ajouter l'URL complète de l'image
                    if ($post->image) {
                        $post->image_url = asset('storage/' . $post->image);
                    }

                    return response()->json([
                        'success' => true,
                        'message' => 'Article créé !',
                        'data' => $post
                    ], 201);
                } catch (\Exception $e) {
                    \Log::error('Blog create error: ' . $e->getMessage());
                    \Log::error('Trace: ' . $e->getTraceAsString());

                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            Route::put('/blog/{id}', function (Request $request, $id) {
                try {
                    $post = DB::table('blog_posts')->where('id', $id)->first();
                    if (!$post) {
                        return response()->json(['success' => false, 'message' => 'Article non trouvé'], 404);
                    }

                    $data = [
                        'title' => $request->title ?? $post->title,
                        'content' => $request->content ?? $post->content,
                        'excerpt' => $request->excerpt ?? $post->excerpt,
                        'category' => $request->category ?? $post->category,
                        'status' => $request->status ?? $post->status,
                        'published_at' => $request->status === 'published' ? now() : $post->published_at,
                        'updated_at' => now(),
                    ];

                    // Gérer l'upload de nouvelle image
                    if ($request->hasFile('image')) {
                        $file = $request->file('image');

                        if (!$file->isValid()) {
                            return response()->json(['success' => false, 'message' => 'Fichier invalide'], 400);
                        }

                        // Supprimer l'ancienne image si elle existe
                        if ($post->image && Storage::disk('public')->exists($post->image)) {
                            Storage::disk('public')->delete($post->image);
                        }

                        // Stocker la nouvelle image
                        $path = $file->store('blog-images', 'public');
                        $data['image'] = $path;
                    }

                    DB::table('blog_posts')->where('id', $id)->update($data);

                    $updatedPost = DB::table('blog_posts')->where('id', $id)->first();

                    return response()->json([
                        'success' => true,
                        'message' => 'Article mis à jour !',
                        'data' => $updatedPost
                    ]);
                } catch (\Exception $e) {
                    \Log::error('Blog update error: ' . $e->getMessage());
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur: ' . $e->getMessage()
                    ], 500);
                }
            });

            // Modifier un article
            Route::put('/blog/{id}', function (Request $request, $id) {
                $data = [
                    'title' => $request->title,
                    'content' => $request->content,
                    'excerpt' => $request->excerpt,
                    'category' => $request->category,
                    'status' => $request->status,
                    'updated_at' => now(),
                ];

                if ($request->slug)
                    $data['slug'] = $request->slug;
                if ($request->status === 'published' && !DB::table('blog_posts')->where('id', $id)->value('published_at')) {
                    $data['published_at'] = now();
                }

                DB::table('blog_posts')->where('id', $id)->update($data);
                return response()->json(['success' => true, 'message' => 'Article mis à jour']);
            });

            // Supprimer un article
            Route::delete('/blog/{id}', function ($id) {
                DB::table('blog_posts')->where('id', $id)->delete();
                return response()->json(['success' => true, 'message' => 'Article supprimé']);
            });


            Route::middleware('auth:sanctum')->put('/admin/feedbacks/{id}/approve', function (Request $request, $id) {
                DB::table('feedbacks')->where('id', $id)->update([
                    'is_approved' => $request->is_approved ?? true,
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Statut mis à jour']);
            });

            Route::middleware('auth:sanctum')->delete('/admin/feedbacks/{id}', function ($id) {
                DB::table('feedbacks')->where('id', $id)->delete();
                return response()->json(['success' => true, 'message' => 'Feedback supprimé']);
            });

            // ============================================
            // ROUTES TESTIMONIALS - ADMIN
            // ============================================

            Route::get('/testimonials', function () {
                $testimonials = DB::table('testimonials')
                    ->orderBy('created_at', 'desc')
                    ->get();

                return response()->json([
                    'success' => true,
                    'data' => $testimonials
                ]);
            });

            Route::middleware('auth:sanctum')->post('/admin/testimonials', function (Request $request) {
                $request->validate([
                    'name' => 'required|string',
                    'content' => 'required|string|min:20',
                    'rating' => 'nullable|integer|min:1|max:5',
                ]);

                $id = DB::table('testimonials')->insertGetId([
                    'user_id' => auth()->id(),
                    'name' => $request->name,
                    'formation' => $request->formation,
                    'content' => $request->content,
                    'rating' => $request->rating ?? 5,
                    'is_approved' => $request->is_approved ?? true,
                    'is_featured' => $request->is_featured ?? false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $testimonial = DB::table('testimonials')->where('id', $id)->first();
                return response()->json(['success' => true, 'data' => $testimonial], 201);
            });

            Route::middleware('auth:sanctum')->put('/admin/testimonials/{id}', function (Request $request, $id) {
                DB::table('testimonials')->where('id', $id)->update([
                    'name' => $request->name,
                    'formation' => $request->formation,
                    'content' => $request->content,
                    'rating' => $request->rating,
                    'is_approved' => $request->is_approved,
                    'is_featured' => $request->is_featured ?? false,
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Témoignage mis à jour']);
            });

            Route::delete('/testimonials/{id}', function ($id) {
                DB::table('testimonials')->where('id', $id)->delete();
                return response()->json(['success' => true, 'message' => 'Témoignage supprimé']);
            });

            // Approuver un témoignage
            Route::put('/testimonials/{id}/approve', function ($id) {
                DB::table('testimonials')->where('id', $id)->update([
                    'is_approved' => true,
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Témoignage approuvé']);
            });

            // Refuser/désapprouver un témoignage
            Route::put('/testimonials/{id}/reject', function ($id) {
                DB::table('testimonials')->where('id', $id)->update([
                    'is_approved' => false,
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Témoignage refusé']);
            });

            Route::put('/feedbacks/{id}/approve', function (Request $request, $id) {
                DB::table('feedbacks')->where('id', $id)->update([
                    'is_approved' => $request->is_approved ?? true,
                    'is_public' => $request->is_public ?? true,
                    'updated_at' => now(),
                ]);
                return response()->json(['success' => true, 'message' => 'Feedback mis à jour']);
            });

            // Supprimer un feedback
            Route::delete('/feedbacks/{id}', function ($id) {
                DB::table('feedbacks')->where('id', $id)->delete();
                return response()->json(['success' => true, 'message' => 'Feedback supprimé']);
            });

            // ============================================
            // ROUTES CONTACTS - ADMIN
            // ============================================

            // Liste des messages (admin)
            Route::get('/contacts', function () {
                $contacts = DB::table('contacts')
                    ->orderBy('created_at', 'desc')
                    ->get();

                return response()->json(['success' => true, 'data' => $contacts]);
            });

            // Marquer comme lu
            Route::put('/contacts/{id}/read', function ($id) {
                DB::table('contacts')->where('id', $id)->update([
                    'is_read' => true,
                    'replied_at' => now(),
                    'updated_at' => now(),
                ]);

                return response()->json(['success' => true, 'message' => 'Marqué comme lu']);
            });

            // Ajouter une note interne feedback
            Route::put('/contacts/{id}/notes', function (Request $request, $id) {
                DB::table('contacts')->where('id', $id)->update([
                    'notes' => $request->notes,
                    'updated_at' => now(),
                ]);

                return response()->json(['success' => true, 'message' => 'Note ajoutée']);
            });

            // Supprimer un message
            Route::delete('/contacts/{id}', function ($id) {
                DB::table('contacts')->where('id', $id)->delete();
                return response()->json(['success' => true, 'message' => 'Message supprimé']);
            });

            // Nombre de messages non lus (pour badge notification)
            Route::get('/contacts/unread-count', function () {
                $count = DB::table('contacts')->where('is_read', false)->count();
                return response()->json(['success' => true, 'count' => $count]);
            });

            // ============================================
            // STATISTIQUES AVANCÉES
            // ============================================

            Route::get('/statistics', function () {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'users_by_role' => User::select('role', DB::raw('count(*) as count'))->groupBy('role')->get(),
                        'users_by_city' => User::select('city', DB::raw('count(*) as count'))->groupBy('city')->orderByDesc('count')->limit(10)->get(),
                        'inscriptions_by_month' => Inscription::select(DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month"), DB::raw('count(*) as count'))
                            ->where('created_at', '>=', now()->subYear())
                            ->groupBy('month')
                            ->orderBy('month')
                            ->get(),
                        'formations_by_category' => Formation::select('category', DB::raw('count(*) as count'))->groupBy('category')->get(),
                        'top_formations' => Formation::withCount('inscriptions')->orderByDesc('inscriptions_count')->limit(5)->get(),
                        'events_by_type' => DB::table('events')->select('type', DB::raw('count(*) as count'))->groupBy('type')->get(),
                    ]
                ]);
            });
        });
    });
});
