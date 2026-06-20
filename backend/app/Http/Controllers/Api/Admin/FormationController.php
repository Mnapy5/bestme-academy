<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Formation;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class FormationController extends Controller
{
    public function index()
    {
        $formations = Formation::withCount('inscriptions')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($formations);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'objectives' => 'nullable|array',
            'duration' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'category' => 'nullable|string',
            'max_students' => 'nullable|integer|min:1',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after:start_date',
            'status' => 'nullable|in:draft,published,archived',
        ]);

        $formation = Formation::create([
            ...$request->all(),
            'slug' => Str::slug($request->title),
        ]);

        return response()->json($formation, 201);
    }

    public function show($id)
    {
        $formation = Formation::with(['inscriptions.user'])->findOrFail($id);
        return response()->json($formation);
    }

    public function update(Request $request, $id)
    {
        $formation = Formation::findOrFail($id);

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'objectives' => 'nullable|array',
            'duration' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'category' => 'nullable|string',
            'max_students' => 'nullable|integer|min:1',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after:start_date',
            'status' => 'nullable|in:draft,published,archived',
        ]);

        if ($request->has('title') && $request->title !== $formation->title) {
            $request->merge(['slug' => Str::slug($request->title)]);
        }

        $formation->update($request->all());

        return response()->json($formation);
    }

    public function destroy($id)
    {
        $formation = Formation::findOrFail($id);
        $formation->delete();

        return response()->json(['message' => 'Formation supprimée avec succès']);
    }
}
