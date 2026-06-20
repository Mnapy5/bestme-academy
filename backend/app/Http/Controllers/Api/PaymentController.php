<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Inscription;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function initiatePayment(Request $request)
    {
        $request->validate([
            'inscription_id' => 'required|exists:inscriptions,id',
            'amount' => 'required|numeric|min:1',
            'payment_method' => 'required|in:mpesa,airtel_money',
            'phone_number' => 'required|string',
        ]);

        $inscription = Inscription::findOrFail($request->inscription_id);

        // Generate transaction ID
        $transactionId = 'BMA-' . Str::upper(Str::random(10));

        $payment = Payment::create([
            'user_id' => $request->user()->id,
            'inscription_id' => $inscription->id,
            'transaction_id' => $transactionId,
            'amount' => $request->amount,
            'payment_method' => $request->payment_method,
            'phone_number' => $request->phone_number,
            'status' => 'pending',
        ]);

        // Initiate M-Pesa payment
        if ($request->payment_method === 'mpesa') {
            $mpesaResponse = $this->initiateMpesaPayment($payment);

            $payment->update([
                'merchant_request_id' => $mpesaResponse['MerchantRequestID'] ?? null,
                'checkout_request_id' => $mpesaResponse['CheckoutRequestID'] ?? null,
            ]);
        }

        // Initiate Airtel Money payment
        if ($request->payment_method === 'airtel_money') {
            $this->initiateAirtelMoneyPayment($payment);
        }

        return response()->json([
            'payment' => $payment,
            'message' => 'Paiement initié. Veuillez vérifier votre téléphone pour confirmer.'
        ]);
    }

    private function initiateMpesaPayment(Payment $payment)
    {
        $consumerKey = config('services.mpesa.consumer_key');
        $consumerSecret = config('services.mpesa.consumer_secret');
        $passkey = config('services.mpesa.passkey');
        $shortcode = config('services.mpesa.shortcode');

        // Get access token
        $credentials = base64_encode($consumerKey . ':' . $consumerSecret);

        $ch = curl_init('https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials');
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Authorization: Basic ' . $credentials]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $response = json_decode(curl_exec($ch));
        curl_close($ch);

        $accessToken = $response->access_token;

        // STK Push
        $timestamp = now()->format('YmdHis');
        $password = base64_encode($shortcode . $passkey . $timestamp);

        $stkData = [
            'BusinessShortCode' => $shortcode,
            'Password' => $password,
            'Timestamp' => $timestamp,
            'TransactionType' => 'CustomerPayBillOnline',
            'Amount' => $payment->amount,
            'PartyA' => $payment->phone_number,
            'PartyB' => $shortcode,
            'PhoneNumber' => $payment->phone_number,
            'CallBackURL' => url('/api/payments/mpesa/callback'),
            'AccountReference' => $payment->transaction_id,
            'TransactionDesc' => 'BestMe Academy - Paiement formation',
        ];

        $ch = curl_init('https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest');
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $accessToken,
            'Content-Type: application/json'
        ]);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($stkData));
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $response = json_decode(curl_exec($ch), true);
        curl_close($ch);

        return $response;
    }

    public function mpesaCallback(Request $request)
    {
        $callbackData = $request->all();

        \Log::info('M-Pesa Callback:', $callbackData);

        if (isset($callbackData['Body']['stkCallback'])) {
            $stkCallback = $callbackData['Body']['stkCallback'];
            $checkoutRequestId = $stkCallback['CheckoutRequestID'];
            $resultCode = $stkCallback['ResultCode'];

            $payment = Payment::where('checkout_request_id', $checkoutRequestId)->first();

            if ($payment) {
                if ($resultCode === 0) {
                    $payment->update([
                        'status' => 'completed',
                        'result_code' => $resultCode,
                        'result_description' => $stkCallback['ResultDesc'],
                        'paid_at' => now(),
                    ]);

                    // Update inscription
                    if ($payment->inscription) {
                        $payment->inscription->update([
                            'is_paid' => true,
                            'payment_method' => 'mpesa',
                            'payment_reference' => $payment->transaction_id,
                        ]);
                    }
                } else {
                    $payment->update([
                        'status' => 'failed',
                        'result_code' => $resultCode,
                        'result_description' => $stkCallback['ResultDesc'],
                    ]);
                }
            }
        }

        return response()->json(['message' => 'Callback processed']);
    }

    public function getPaymentHistory(Request $request)
    {
        $payments = Payment::where('user_id', $request->user()->id)
            ->with('inscription.formation')
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($payments);
    }
}
