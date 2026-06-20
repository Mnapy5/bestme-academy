<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Formation;
use App\Models\Inscription;
use Illuminate\Http\Request;

class FormationController extends Controller
{
    public function index(Request $request)
    {
        $formations = Formation::where('status', 'published')
            ->when($request->category, function ($query, $category) {
                return $query->where('category', $category);
            })
            ->withCount(['inscriptions as enrolled_count'])
            ->orderBy('created_at', 'desc')
            ->paginate(12);

        return response()->json($formations);
    }

    public function show($slug)
    {
        $formation = Formation::where('slug', $slug)
            ->where('status', 'published')
            ->withCount(['inscriptions as enrolled_count'])
            ->firstOrFail();

        return response()->json($formation);
    }

    public function enroll(Request $request, $slug)
    {
        $formation = Formation::where('slug', $slug)->firstOrFail();

        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'gender' => 'required|in:M,F',
            'birth_date' => 'required|date',
            'phone' => 'required|string|max:20',
            'whatsapp' => 'nullable|string|max:20',
            'email' => 'required|email',
            'city' => 'required|string|max:255',
            'commune' => 'required|string|max:255',
            'quarter' => 'required|string|max:255',
            'education_level' => 'required|string|max:255',
            'profession' => 'nullable|string|max:255',
            'interest_domain' => 'nullable|string|max:255',
            'motivation' => 'required|string|min:50',
            'photo' => 'nullable|image|max:2048',
        ]);

        // Check availability
        if ($formation->max_students && $formation->available_spots <= 0) {
            return response()->json([
                'message' => 'Désolé, cette formation est complète.'
            ], 400);
        }

        $inscriptionData = $request->all();
        $inscriptionData['formation_id'] = $formation->id;

        if ($request->user()) {
            $inscriptionData['user_id'] = $request->user()->id;
        }

        if ($request->hasFile('photo')) {
            $inscriptionData['photo'] = $request->file('photo')->store('inscription-photos', 'public');
        }

        $inscription = Inscription::create($inscriptionData);

        // Send confirmation email
        // Mail::to($request->email)->send(new InscriptionConfirmation($inscription));

        return response()->json([
            'inscription' => $inscription,
            'message' => 'Votre inscription a été enregistrée avec succès ! Vous recevrez un email de confirmation.'
        ], 201);
    }

    public function categories()
    {
        $categories = Formation::where('status', 'published')
            ->distinct()
            ->pluck('category')
            ->filter();

        return response()->json($categories);
    }
}
