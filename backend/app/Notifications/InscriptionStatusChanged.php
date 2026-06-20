<?php

namespace App\Notifications;

use App\Models\Inscription;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class InscriptionStatusChanged extends Notification
{
    use Queueable;

    protected $inscription;

    public function __construct(Inscription $inscription)
    {
        $this->inscription = $inscription;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        $statusMessages = [
            'confirmed' => 'a été confirmée',
            'rejected' => 'a été refusée',
            'completed' => 'est terminée',
        ];

        $message = $statusMessages[$this->inscription->status] ?? 'a changé de statut';

        return (new MailMessage)
            ->subject('Mise à jour de votre inscription - BestMe Academy')
            ->greeting('Bonjour ' . $notifiable->first_name . '!')
            ->line('Votre inscription pour la formation "' . $this->inscription->formation->title . '" ' . $message . '.')
            ->line('Statut actuel : ' . ucfirst($this->inscription->status))
            ->action('Voir les détails', url('/dashboard'))
            ->line('Si vous avez des questions, n\'hésitez pas à nous contacter.');
    }

    public function toDatabase($notifiable)
    {
        return [
            'inscription_id' => $this->inscription->id,
            'message' => 'Votre inscription pour ' . $this->inscription->formation->title . ' est maintenant ' . $this->inscription->status,
            'type' => 'inscription_status_changed',
        ];
    }
}
