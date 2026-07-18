<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Formation;

class FormationController extends Controller
{
    /**
     * Liste des formations publiées
     */
    public function index(Request $request)
    {
        $formations = Formation::where('status', 'published')
            ->with(['category', 'instructor'])
            ->paginate(12);

        return response()->json($formations);
    }

    /**
     * Détail d'une formation
     */
    public function show($slug)
    {
        $formation = Formation::where('slug', $slug)
            ->where('status', 'published')
            ->with(['category', 'instructor', 'inscriptions'])
            ->firstOrFail();

        return response()->json($formation);
    }

    /**
     * Mes formations (formateur uniquement)
     */
    public function myFormations(Request $request)
    {
        $formations = Formation::where('instructor_id', $request->user()->id)
            ->with(['category'])
            ->paginate(12);

        return response()->json($formations);
    }

    /**
     * Créer une formation (formateur uniquement)
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'required|string|unique:formations',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'category_id' => 'required|exists:categories,id',
            'status' => 'in:draft,published',
        ]);

        $formation = Formation::create([
            'title' => $request->title,
            'slug' => $request->slug,
            'description' => $request->description,
            'price' => $request->price,
            'category_id' => $request->category_id,
            'instructor_id' => $request->user()->id,
            'status' => $request->status ?? 'draft',
        ]);

        return response()->json($formation, 201);
    }
}
