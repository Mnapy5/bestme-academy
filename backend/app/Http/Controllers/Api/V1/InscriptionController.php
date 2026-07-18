<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Inscription;
use App\Models\Formation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class InscriptionController extends Controller
{
    /**
     * Inscription d'un nouvel apprenant
     */
    public function store(Request $request)
    {
        try {
            // Validation
            $validator = Validator::make($request->all(), [
                'first_name' => 'required|string|max:255',
                'last_name' => 'required|string|max:255',
                'middle_name' => 'nullable|string|max:255',
                'email' => 'required|email|unique:users,email',
                'phone' => 'required|string|max:20',
                'whatsapp' => 'nullable|string|max:20',
                'password' => 'required|string|min:8|confirmed',
                'gender' => 'required|in:M,F',
                'birth_date' => 'required|date',
                'city' => 'required|string|max:255',
                'commune' => 'required|string|max:255',
                'quarter' => 'required|string|max:255',
                'education_level' => 'required|string|max:255',
                'profession' => 'nullable|string|max:255',
                'interest_domain' => 'nullable|string|max:255',
                'formation_id' => 'required|exists:formations,id',
                'motivation' => 'required|string|min:50',
                'photo' => 'nullable|image|max:2048',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Créer l'utilisateur
            $user = User::create([
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'middle_name' => $request->middle_name,
                'email' => $request->email,
                'phone' => $request->phone,
                'whatsapp' => $request->whatsapp,
                'password' => Hash::make($request->password),
                'gender' => $request->gender,
                'birth_date' => $request->birth_date,
                'city' => $request->city,
                'commune' => $request->commune,
                'quarter' => $request->quarter,
                'education_level' => $request->education_level,
                'profession' => $request->profession,
                'interest_domain' => $request->interest_domain,
                'role' => 'apprenant',
                'is_active' => true,
            ]);

            // Gérer la photo
            if ($request->hasFile('photo')) {
                $path = $request->file('photo')->store('profile-photos', 'public');
                $user->update(['photo' => $path]);
            }

            // Créer l'inscription
            $inscription = Inscription::create([
                'user_id' => $user->id,
                'formation_id' => $request->formation_id,
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'middle_name' => $request->middle_name,
                'gender' => $request->gender,
                'birth_date' => $request->birth_date,
                'phone' => $request->phone,
                'whatsapp' => $request->whatsapp,
                'email' => $request->email,
                'city' => $request->city,
                'commune' => $request->commune,
                'quarter' => $request->quarter,
                'education_level' => $request->education_level,
                'profession' => $request->profession,
                'interest_domain' => $request->interest_domain,
                'motivation' => $request->motivation,
                'status' => 'pending',
                'photo' => $user->photo,
            ]);

            // Créer le token
            $token = $user->createToken('auth-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Inscription réussie ! Bienvenue à BestMe Academy. Vous recevrez un email de confirmation.',
                'data' => [
                    'user' => $user->load('inscriptions.formation'),
                    'inscription' => $inscription,
                    'token' => $token,
                ]
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Erreur inscription: ' . $e->getMessage());
            \Log::error('Trace: ' . $e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'inscription: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Liste des inscriptions (admin)
     */
    public function index(Request $request)
    {
        $inscriptions = Inscription::with(['user', 'formation'])
            ->when($request->status, function ($query, $status) {
                return $query->where('status', $status);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $inscriptions
        ]);
    }

    /**
     * Détail d'une inscription
     */
    public function show($id)
    {
        $inscription = Inscription::with(['user', 'formation', 'payment', 'certificate'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $inscription
        ]);
    }

    /**
     * Mettre à jour le statut d'une inscription
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,rejected,completed',
            'admin_notes' => 'nullable|string',
        ]);

        $inscription = Inscription::findOrFail($id);
        $inscription->update([
            'status' => $request->status,
            'admin_notes' => $request->admin_notes,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Statut mis à jour',
            'data' => $inscription
        ]);
    }
}
