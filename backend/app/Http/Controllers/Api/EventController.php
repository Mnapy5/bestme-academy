<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventParticipant;
use Illuminate\Http\Request;
use Carbon\Carbon;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $events = Event::query()
            ->when($request->type, function ($query, $type) {
                return $query->where('type', $type);
            })
            ->when($request->status, function ($query, $status) {
                return $query->where('status', $status);
            })
            ->when($request->featured, function ($query) {
                return $query->where('is_featured', true);
            })
            ->when($request->upcoming, function ($query) {
                return $query->where('start_date', '>', now());
            })
            ->withCount('participants')
            ->orderBy('start_date', 'asc')
            ->paginate(12);

        return response()->json($events);
    }

    public function show($slug)
    {
        $event = Event::where('slug', $slug)
            ->with(['participants' => function ($query) {
                $query->select('users.id', 'first_name', 'last_name', 'photo')
                    ->limit(20);
            }])
            ->withCount('participants')
            ->firstOrFail();

        return response()->json($event);
    }

    public function monthlyCalendar(Request $request)
    {
        $year = $request->get('year', date('Y'));
        $month = $request->get('month', date('m'));

        $events = Event::whereYear('start_date', $year)
            ->whereMonth('start_date', $month)
            ->where('status', '!=', 'cancelled')
            ->select('id', 'title', 'slug', 'type', 'start_date', 'end_date', 'location')
            ->orderBy('start_date')
            ->get()
            ->groupBy(function ($event) {
                return Carbon::parse($event->start_date)->format('Y-m-d');
            });

        return response()->json($events);
    }

    public function register(Request $request, $slug)
    {
        $event = Event::where('slug', $slug)->firstOrFail();

        // Check if event is full
        if ($event->max_participants && $event->available_spots <= 0) {
            return response()->json([
                'message' => 'Désolé, cet événement est complet.'
            ], 400);
        }

        // Check if already registered
        $existingRegistration = EventParticipant::where('event_id', $event->id)
            ->where('user_id', $request->user()->id)
            ->first();

        if ($existingRegistration) {
            return response()->json([
                'message' => 'Vous êtes déjà inscrit à cet événement.'
            ], 400);
        }

        $registration = EventParticipant::create([
            'event_id' => $event->id,
            'user_id' => $request->user()->id,
            'status' => 'registered',
            'registered_at' => now(),
        ]);

        return response()->json([
            'registration' => $registration,
            'message' => 'Inscription à l\'événement réussie !'
        ], 201);
    }
}
