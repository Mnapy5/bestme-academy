<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }

        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            background: #28a745;
            color: white;
            padding: 30px;
            text-align: center;
        }

        .content {
            padding: 30px;
            background: #f9f9f9;
        }

        .receipt {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }

        .amount {
            font-size: 24px;
            color: #28a745;
            font-weight: bold;
        }

        .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 12px;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>✅ Paiement Confirmé</h1>
        </div>
        <div class="content">
            <h2>Bonjour {{ $payment->user->first_name }} !</h2>

            <p>Votre paiement a été traité avec succès. Voici les détails :</p>

            <div class="receipt">
                <p><strong>Référence :</strong> {{ $payment->transaction_id }}</p>
                <p><strong>Formation :</strong> {{ $payment->inscription->formation->title ?? 'N/A' }}</p>
                <p><strong>Méthode :</strong> {{ ucfirst($payment->payment_method) }}</p>
                <p class="amount">{{ number_format($payment->amount, 2) }} {{ $payment->currency }}</p>
                <p><strong>Date :</strong> {{ $payment->paid_at->format('d/m/Y à H:i') }}</p>
            </div>

            <p>Vous pouvez maintenant accéder à votre formation depuis votre tableau de bord.</p>

            <a href="{{ url('/dashboard') }}" class="button" style="display: inline-block; padding: 12px 30px; background: #009FFF; color: white; text-decoration: none; border-radius: 5px;">
                Accéder à ma formation
            </a>
        </div>
        <div class="footer">
            <p>© {{ date('Y') }} BestMe Academy. Merci de votre confiance !</p>
        </div>
    </div>
</body>

</html>
