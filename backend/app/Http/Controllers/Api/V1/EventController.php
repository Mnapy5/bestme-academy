<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Event;

class EventController extends Controller
{
    /**
     * Liste des événements
     */
    public function index(Request $request)
    {
        $events = Event::where('status', 'published')
            ->orderBy('event_date', 'asc')
            ->paginate(12);

        return response()->json($events);
    }

    /**
     * Événements mis en avant
     */
    public function featured(Request $request)
    {
        $events = Event::where('is_featured', true)
            ->where('status', 'published')
            ->orderBy('event_date', 'asc')
            ->limit(6)
            ->get();

        return response()->json($events);
    }

    /**
     * Détail d'un événement
     */
    public function show($slug)
    {
        $event = Event::where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        return response()->json($event);
    }
}
