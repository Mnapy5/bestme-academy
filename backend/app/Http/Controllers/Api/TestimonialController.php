<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class TestimonialController extends Controller
{
    /**
     * Récupère tous les témoignages approuvés (pour le site public)
     * Route: GET /api/v1/testimonials
     */
    public function index(Request $request)
    {
        $testimonials = Testimonial::where('is_approved', true)
            ->when($request->featured, function ($query) {
                // Filtrer uniquement les témoignages mis en avant
                return $query->where('is_featured', true);
            })
            ->when($request->formation, function ($query, $formation) {
                // Filtrer par formation
                return $query->where('formation', 'like', "%{$formation}%");
            })
            ->when($request->rating, function ($query, $rating) {
                // Filtrer par note minimum
                return $query->where('rating', '>=', $rating);
            })
            ->orderBy('created_at', 'desc')
            ->limit($request->limit ?? 20) // Limiter le nombre de témoignages
            ->get();

        return response()->json([
            'success' => true,
            'data' => $testimonials,
            'total' => $testimonials->count(),
        ]);
    }

    /**
     * Récupère les témoignages mis en avant pour la page d'accueil
     * Route: GET /api/v1/testimonials/featured
     */
    public function featured()
    {
        $testimonials = Testimonial::where('is_approved', true)
            ->where('is_featured', true)
            ->inRandomOrder() // Aléatoire pour varier l'affichage
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $testimonials,
        ]);
    }

    /**
     * Soumettre un nouveau témoignage (par un utilisateur connecté)
     * Route: POST /api/v1/testimonials
     */
    public function store(Request $request)
    {
        $request->validate([
            'formation' => 'required|string|max:255',
            'content' => 'required|string|min:20|max:500',
            'rating' => 'required|integer|min:1|max:5',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg|max:2048', // Max 2MB
        ]);

        $user = $request->user();

        // Vérifier si l'utilisateur a déjà laissé un témoignage pour cette formation
        $existingTestimonial = Testimonial::where('user_id', $user->id)
            ->where('formation', $request->formation)
            ->first();

        if ($existingTestimonial) {
            return response()->json([
                'success' => false,
                'message' => 'Vous avez déjà laissé un témoignage pour cette formation.',
            ], 422);
        }

        // Gérer l'upload de la photo
        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('testimonials', 'public');
        }

        $testimonial = Testimonial::create([
            'user_id' => $user->id,
            'name' => $user->full_name,
            'formation' => $request->formation,
            'content' => $request->content,
            'rating' => $request->rating,
            'photo' => $photoPath ?? $user->photo,
            'is_approved' => false, // Doit être approuvé par un admin
            'is_featured' => false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Merci pour votre témoignage ! Il sera publié après validation.',
            'data' => $testimonial,
        ], 201);
    }

    /**
     * Récupère un témoignage spécifique
     * Route: GET /api/v1/testimonials/{id}
     */
    public function show($id)
    {
        $testimonial = Testimonial::where('is_approved', true)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $testimonial,
        ]);
    }

    /**
     * Mettre à jour son témoignage (par l'utilisateur propriétaire)
     * Route: PUT /api/v1/testimonials/{id}
     */
    public function update(Request $request, $id)
    {
        $testimonial = Testimonial::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $request->validate([
            'content' => 'sometimes|string|min:20|max:500',
            'rating' => 'sometimes|integer|min:1|max:5',
            'photo' => 'nullable|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        if ($request->hasFile('photo')) {
            // Supprimer l'ancienne photo
            if ($testimonial->photo) {
                Storage::disk('public')->delete($testimonial->photo);
            }
            $request->merge(['photo' => $request->file('photo')->store('testimonials', 'public')]);
        }

        $testimonial->update($request->only(['content', 'rating', 'photo']));

        return response()->json([
            'success' => true,
            'message' => 'Témoignage mis à jour avec succès.',
            'data' => $testimonial,
        ]);
    }

    /**
     * Supprimer son témoignage
     * Route: DELETE /api/v1/testimonials/{id}
     */
    public function destroy(Request $request, $id)
    {
        $testimonial = Testimonial::where('user_id', $request->user()->id)
            ->findOrFail($id);

        // Supprimer la photo si elle existe
        if ($testimonial->photo) {
            Storage::disk('public')->delete($testimonial->photo);
        }

        $testimonial->delete();

        return response()->json([
            'success' => true,
            'message' => 'Témoignage supprimé avec succès.',
        ]);
    }

    /**
     * Obtenir les statistiques des témoignages
     * Route: GET /api/v1/testimonials/stats
     */
    public function stats()
    {
        $stats = [
            'total' => Testimonial::where('is_approved', true)->count(),
            'average_rating' => round(Testimonial::where('is_approved', true)->avg('rating'), 1),
            'five_star' => Testimonial::where('is_approved', true)->where('rating', 5)->count(),
            'four_star' => Testimonial::where('is_approved', true)->where('rating', 4)->count(),
            'three_star' => Testimonial::where('is_approved', true)->where('rating', 3)->count(),
            'two_star' => Testimonial::where('is_approved', true)->where('rating', 2)->count(),
            'one_star' => Testimonial::where('is_approved', true)->where('rating', 1)->count(),
            'by_formation' => Testimonial::where('is_approved', true)
                ->selectRaw('formation, COUNT(*) as count, AVG(rating) as avg_rating')
                ->groupBy('formation')
                ->orderByDesc('count')
                ->limit(5)
                ->get(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
