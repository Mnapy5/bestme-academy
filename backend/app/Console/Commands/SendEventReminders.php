<?php

namespace App\Console\Commands;

use App\Models\Event;
use App\Models\EventParticipant;
use App\Notifications\EventReminder;
use Illuminate\Console\Command;

class SendEventReminders extends Command
{
    protected $signature = 'bma:send-event-reminders';
    protected $description = 'Envoie des rappels pour les événements à venir';

    public function handle()
    {
        $events = Event::where('start_date', '>', now())
            ->where('start_date', '<', now()->addDays(2))
            ->where('status', 'upcoming')
            ->get();

        foreach ($events as $event) {
            $participants = $event->participants;

            foreach ($participants as $participant) {
                $hoursUntilEvent = now()->diffInHours($event->start_date);

                if ($hoursUntilEvent <= 48 && $hoursUntilEvent > 24) {
                    $participant->notify(new EventReminder($event, '48h'));
                } elseif ($hoursUntilEvent <= 24 && $hoursUntilEvent > 2) {
                    $participant->notify(new EventReminder($event, '24h'));
                } elseif ($hoursUntilEvent <= 2) {
                    $participant->notify(new EventReminder($event, '2h'));
                }
            }
        }

        $this->info('Rappels envoyés pour ' . $events->count() . ' événements.');
    }
}
