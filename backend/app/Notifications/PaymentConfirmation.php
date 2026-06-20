<?php

namespace App\Notifications;

use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class PaymentConfirmation extends Notification
{
    use Queueable;

    protected $payment;

    public function __construct(Payment $payment)
    {
        $this->payment = $payment;
    }

    public function via($notifiable)
    {
        return ['mail', 'database'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
            ->subject('Confirmation de paiement - BestMe Academy')
            ->greeting('Bonjour ' . $notifiable->first_name . '!')
            ->line('Votre paiement a été confirmé avec succès.')
            ->line('Montant : ' . number_format($this->payment->amount, 2) . ' ' . $this->payment->currency)
            ->line('Référence : ' . $this->payment->transaction_id)
            ->line('Méthode : ' . ucfirst($this->payment->payment_method))
            ->action('Voir mon tableau de bord', url('/dashboard'))
            ->line('Merci de votre confiance !');
    }

    public function toDatabase($notifiable)
    {
        return [
            'payment_id' => $this->payment->id,
            'message' => 'Paiement de ' . number_format($this->payment->amount, 2) . ' ' . $this->payment->currency . ' confirmé',
            'type' => 'payment_confirmed',
        ];
    }
}
