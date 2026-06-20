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
            background: #022B3F;
            color: white;
            padding: 30px;
            text-align: center;
        }

        .content {
            padding: 30px;
            background: #f9f9f9;
        }

        .button {
            display: inline-block;
            padding: 12px 30px;
            background: #009FFF;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
        }

        .details {
            background: white;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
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
            <h1>🎉 Inscription Confirmée !</h1>
        </div>
        <div class="content">
            <h2>Bonjour {{ $inscription->first_name }} !</h2>

            <p>Nous avons bien reçu votre inscription à BestMe Academy. Voici un récapitulatif :</p>

            <div class="details">
                <p><strong>Formation :</strong> {{ $inscription->formation->title }}</p>
                <p><strong>Date d'inscription :</strong> {{ $inscription->created_at->format('d/m/Y') }}</p>
                <p><strong>Statut :</strong> En attente de validation</p>
            </div>

            <p>Notre équipe va examiner votre dossier et vous tiendra informé(e) de la suite.</p>

            <a href="{{ url('/dashboard') }}" class="button">Accéder à mon tableau de bord</a>

            <p>Si vous avez des questions, n'hésitez pas à nous contacter :</p>
            <p>📧 contact@bestmeacademy.cd</p>
            <p>📱 +243 000 000 000</p>
        </div>
        <div class="footer">
            <p>© {{ date('Y') }} BestMe Academy. Former – Inspirer – Transformer</p>
        </div>
    </div>
</body>

</html>
