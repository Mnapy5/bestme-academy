<?php

namespace App\Notifications;

use App\Models\Event;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class EventReminder extends Notification
{
    use Queueable;

    protected $event;
    protected $timeframe;

    public function __construct(Event $event, $timeframe)
    {
        $this->event = $event;
        $this->timeframe = $timeframe;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
            ->subject('Rappel : ' . $this->event->title . ' - BestMe Academy')
            ->greeting('Bonjour ' . $notifiable->first_name . '!')
            ->line('Ceci est un rappel pour l\'événement "' . $this->event->title . '"')
            ->line('Date : ' . $this->event->start_date->format('d/m/Y à H:i'))
            ->line('Lieu : ' . $this->event->location)
            ->line('L\'événement commence dans ' . $this->timeframe . ' !')
            ->action('Voir les détails', url('/evenements/' . $this->event->slug));
    }

    public function toDatabase($notifiable)
    {
        return [
            'event_id' => $this->event->id,
            'message' => 'Rappel : ' . $this->event->title . ' commence dans ' . $this->timeframe,
            'type' => 'event_reminder',
        ];
    }
}
