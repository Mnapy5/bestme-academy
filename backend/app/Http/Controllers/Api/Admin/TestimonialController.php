<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use App\Notifications\TestimonialApproved;
use Illuminate\Http\Request;

class TestimonialController extends Controller
{
    /**
     * Liste tous les témoignages (y compris non approuvés) pour l'admin
     * Route: GET /api/v1/admin/testimonials
     */
    public function index(Request $request)
    {
        $testimonials = Testimonial::with('user')
            ->when($request->status === 'pending', function ($query) {
                return $query->where('is_approved', false);
            })
            ->when($request->status === 'approved', function ($query) {
                return $query->where('is_approved', true);
            })
            ->when($request->rating, function ($query, $rating) {
                return $query->where('rating', $rating);
            })
            ->when($request->search, function ($query, $search) {
                return $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('content', 'like', "%{$search}%")
                        ->orWhere('formation', 'like', "%{$search}%");
                });
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($testimonials);
    }

    /**
     * Approuver un témoignage
     * Route: POST /api/v1/admin/testimonials/{id}/approve
     */
    public function approve($id)
    {
        $testimonial = Testimonial::findOrFail($id);

        $testimonial->update([
            'is_approved' => true,
            'approved_at' => now(),
        ]);

        // Notifier l'utilisateur que son témoignage a été approuvé
        if ($testimonial->user) {
            $testimonial->user->notify(new TestimonialApproved($testimonial));
        }

        return response()->json([
            'success' => true,
            'message' => 'Témoignage approuvé avec succès.',
            'data' => $testimonial,
        ]);
    }

    /**
     * Rejeter un témoignage
     * Route: POST /api/v1/admin/testimonials/{id}/reject
     */
    public function reject(Request $request, $id)
    {
        $request->validate([
            'reason' => 'nullable|string|max:255',
        ]);

        $testimonial = Testimonial::findOrFail($id);

        $testimonial->update([
            'is_approved' => false,
            'rejection_reason' => $request->reason ?? 'Non conforme aux directives',
        ]);

        // Optionnel : notifier l'utilisateur du rejet
        // $testimonial->user->notify(new TestimonialRejected($testimonial));

        return response()->json([
            'success' => true,
            'message' => 'Témoignage rejeté.',
            'data' => $testimonial,
        ]);
    }

    /**
     * Mettre en avant / retirer un témoignage
     * Route: POST /api/v1/admin/testimonials/{id}/toggle-featured
     */
    public function toggleFeatured($id)
    {
        $testimonial = Testimonial::findOrFail($id);

        $testimonial->update([
            'is_featured' => !$testimonial->is_featured,
        ]);

        return response()->json([
            'success' => true,
            'message' => $testimonial->is_featured
                ? 'Témoignage mis en avant.'
                : 'Témoignage retiré de la mise en avant.',
            'data' => $testimonial,
        ]);
    }

    /**
     * Supprimer un témoignage (admin)
     * Route: DELETE /api/v1/admin/testimonials/{id}
     */
    public function destroy($id)
    {
        $testimonial = Testimonial::findOrFail($id);

        // Supprimer la photo si elle existe
        if ($testimonial->photo) {
            \Storage::disk('public')->delete($testimonial->photo);
        }

        $testimonial->delete();

        return response()->json([
            'success' => true,
            'message' => 'Témoignage supprimé définitivement.',
        ]);
    }

    /**
     * Statistiques des témoignages pour l'admin
     * Route: GET /api/v1/admin/testimonials/stats
     */
    public function stats()
    {
        $stats = [
            'total' => Testimonial::count(),
            'approved' => Testimonial::where('is_approved', true)->count(),
            'pending' => Testimonial::where('is_approved', false)->count(),
            'featured' => Testimonial::where('is_featured', true)->count(),
            'average_rating' => round(Testimonial::avg('rating'), 1),
            'recent' => Testimonial::with('user')
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get(),
            'ratings_distribution' => [
                '5' => Testimonial::where('rating', 5)->count(),
                '4' => Testimonial::where('rating', 4)->count(),
                '3' => Testimonial::where('rating', 3)->count(),
                '2' => Testimonial::where('rating', 2)->count(),
                '1' => Testimonial::where('rating', 1)->count(),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
