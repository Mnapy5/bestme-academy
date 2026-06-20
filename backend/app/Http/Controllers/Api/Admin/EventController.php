<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EventController extends Controller
{
    public function index()
    {
        $events = Event::withCount('participants')
            ->orderBy('start_date', 'desc')
            ->paginate(20);

        return response()->json($events);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'type' => 'required|in:conference,workshop,apero_business,competition,marche_sante,other',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'location' => 'required|string',
            'max_participants' => 'nullable|integer|min:1',
            'price' => 'nullable|numeric|min:0',
            'status' => 'nullable|in:upcoming,ongoing,completed,cancelled',
            'is_featured' => 'boolean',
        ]);

        $event = Event::create([
            ...$request->all(),
            'slug' => Str::slug($request->title),
        ]);

        return response()->json($event, 201);
    }

    public function show($id)
    {
        $event = Event::with('participants')->findOrFail($id);
        return response()->json($event);
    }

    public function update(Request $request, $id)
    {
        $event = Event::findOrFail($id);

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'type' => 'sometimes|in:conference,workshop,apero_business,competition,marche_sante,other',
            'start_date' => 'sometimes|date',
            'end_date' => 'sometimes|date|after:start_date',
            'location' => 'sometimes|string',
            'max_participants' => 'nullable|integer|min:1',
            'price' => 'nullable|numeric|min:0',
            'status' => 'nullable|in:upcoming,ongoing,completed,cancelled',
            'is_featured' => 'boolean',
        ]);

        if ($request->has('title') && $request->title !== $event->title) {
            $request->merge(['slug' => Str::slug($request->title)]);
        }

        $event->update($request->all());

        return response()->json($event);
    }

    public function destroy($id)
    {
        $event = Event::findOrFail($id);
        $event->delete();

        return response()->json(['message' => 'Événement supprimé avec succès']);
    }
}
