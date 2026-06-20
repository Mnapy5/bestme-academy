<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SMSService
{
    protected $apiKey;
    protected $apiUrl;
    protected $senderId;

    public function __construct()
    {
        $this->apiKey = config('services.sms.api_key');
        $this->apiUrl = config('services.sms.api_url');
        $this->senderId = config('services.sms.sender_id', 'BMAcademy');
    }

    public function send($phone, $message)
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ])->post($this->apiUrl . '/send', [
                'to' => $this->formatPhone($phone),
                'from' => $this->senderId,
                'message' => $message,
            ]);

            if ($response->successful()) {
                Log::info('SMS envoyé avec succès au ' . $phone);
                return true;
            }

            Log::error('Échec envoi SMS: ' . $response->body());
            return false;
        } catch (\Exception $e) {
            Log::error('Erreur SMS: ' . $e->getMessage());
            return false;
        }
    }

    public function sendWelcomeMessage($user)
    {
        $message = "Bienvenue {$user->first_name} à BestMe Academy! Votre inscription a été reçue. Nous vous contacterons bientôt. - BMA Team";
        return $this->send($user->phone, $message);
    }

    public function sendPaymentConfirmation($user, $payment)
    {
        $message = "Paiement confirmé! Réf: {$payment->transaction_id}, Montant: {$payment->amount} {$payment->currency}. Merci! - BMA";
        return $this->send($user->phone, $message);
    }

    private function formatPhone($phone)
    {
        // Format: +243XXXXXXXXX
        $phone = preg_replace('/[^0-9]/', '', $phone);
        if (strlen($phone) === 9) {
            $phone = '243' . $phone;
        }
        return '+' . $phone;
    }
}
