<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Formation;
use App\Models\Inscription;
use App\Models\Event;
use App\Models\Payment;

class AdminController extends Controller
{
    /**
     * Liste des utilisateurs avec filtres
     */
    public function users(Request $request)
    {
        $query = User::query();

        if ($request->has('role') && $request->role) {
            $query->where('role', $request->role);
        }

        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->paginate(20);

        return response()->json($users);
    }

    /**
     * Supprimer un utilisateur
     */
    public function deleteUser($id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json([
            'message' => 'Utilisateur supprimé avec succès'
        ]);
    }

    /**
     * Liste des formations (admin)
     */
    public function formations(Request $request)
    {
        $formations = Formation::with(['category', 'instructor'])
            ->paginate(20);

        return response()->json($formations);
    }

    /**
     * Créer une formation (admin)
     */
    public function createFormation(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'required|string|unique:formations',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'category_id' => 'required|exists:categories,id',
            'instructor_id' => 'required|exists:users,id',
            'status' => 'in:draft,published,archived',
        ]);

        $formation = Formation::create($request->all());

        return response()->json($formation, 201);
    }

    /**
     * Mettre à jour une formation
     */
    public function updateFormation(Request $request, $id)
    {
        $formation = Formation::findOrFail($id);

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|unique:formations,slug,' . $id,
            'description' => 'sometimes|string',
            'price' => 'sometimes|numeric|min:0',
            'status' => 'in:draft,published,archived',
        ]);

        $formation->update($request->all());

        return response()->json($formation);
    }

    /**
     * Supprimer une formation
     */
    public function deleteFormation($id)
    {
        $formation = Formation::findOrFail($id);
        $formation->delete();

        return response()->json([
            'message' => 'Formation supprimée avec succès'
        ]);
    }

    /**
     * Liste des inscriptions
     */
    public function inscriptions(Request $request)
    {
        $inscriptions = Inscription::with(['user', 'formation'])
            ->paginate(20);

        return response()->json($inscriptions);
    }

    /**
     * Liste des événements (admin)
     */
    public function events(Request $request)
    {
        $events = Event::paginate(20);

        return response()->json($events);
    }

    /**
     * Créer un événement
     */
    public function createEvent(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'required|string|unique:events',
            'description' => 'required|string',
            'event_date' => 'required|date',
            'location' => 'nullable|string|max:255',
            'is_featured' => 'boolean',
            'status' => 'in:draft,published',
        ]);

        $event = Event::create($request->all());

        return response()->json($event, 201);
    }

    /**
     * Liste des paiements
     */
    public function payments(Request $request)
    {
        $payments = Payment::with(['user', 'formation'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($payments);
    }
}
