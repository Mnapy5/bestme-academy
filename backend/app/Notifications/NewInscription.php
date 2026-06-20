<?php

namespace App\Notifications;

use App\Models\Inscription;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Messages\BroadcastMessage;

class NewInscription extends Notification
{
    use Queueable;

    protected $inscription;

    public function __construct(Inscription $inscription)
    {
        $this->inscription = $inscription;
    }

    public function via($notifiable)
    {
        return ['mail', 'database', 'broadcast'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
            ->subject('Nouvelle inscription - BestMe Academy')
            ->greeting('Bonjour ' . $notifiable->first_name . '!')
            ->line('Une nouvelle inscription a été effectuée.')
            ->line('Apprenant : ' . $this->inscription->full_name)
            ->line('Formation : ' . $this->inscription->formation->title)
            ->action('Voir les détails', url('/admin/inscriptions/' . $this->inscription->id))
            ->line('Merci de traiter cette inscription dans les plus brefs délais.');
    }

    public function toDatabase($notifiable)
    {
        return [
            'inscription_id' => $this->inscription->id,
            'message' => 'Nouvelle inscription de ' . $this->inscription->full_name,
            'formation' => $this->inscription->formation->title,
            'type' => 'new_inscription',
        ];
    }

    public function toBroadcast($notifiable)
    {
        return new BroadcastMessage([
            'inscription_id' => $this->inscription->id,
            'message' => 'Nouvelle inscription de ' . $this->inscription->full_name,
            'formation' => $this->inscription->formation->title,
        ]);
    }
}
