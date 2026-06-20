<?php

namespace App\Notifications;

use App\Models\Testimonial;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class TestimonialApproved extends Notification
{
    use Queueable;

    protected $testimonial;

    public function __construct(Testimonial $testimonial)
    {
        $this->testimonial = $testimonial;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
            ->subject('Votre témoignage a été publié - BestMe Academy')
            ->greeting('Bonjour ' . $notifiable->first_name . '!')
            ->line('Votre témoignage pour la formation "' . $this->testimonial->formation . '" a été approuvé et est maintenant visible sur notre site.')
            ->line('Merci de contribuer à inspirer d\'autres jeunes !')
            ->action('Voir mon témoignage', url('/formations'))
            ->line('Continuez à briller !');
    }

    public function toDatabase($notifiable)
    {
        return [
            'testimonial_id' => $this->testimonial->id,
            'message' => 'Votre témoignage pour ' . $this->testimonial->formation . ' a été publié !',
            'type' => 'testimonial_approved',
        ];
    }
}
