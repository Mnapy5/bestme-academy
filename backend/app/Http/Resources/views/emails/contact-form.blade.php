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
            padding: 20px;
            text-align: center;
        }

        .content {
            padding: 20px;
            background: #f9f9f9;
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
            <h1>BestMe Academy</h1>
            <p>Nouveau message de contact</p>
        </div>
        <div class="content">
            <p><strong>Nom :</strong> {{ $contact->name }}</p>
            <p><strong>Email :</strong> {{ $contact->email }}</p>
            <p><strong>Téléphone :</strong> {{ $contact->phone ?? 'Non renseigné' }}</p>
            <p><strong>Sujet :</strong> {{ $contact->subject }}</p>
            <hr>
            <p><strong>Message :</strong></p>
            <p>{{ $contact->message }}</p>
        </div>
        <div class="footer">
            <p>© {{ date('Y') }} BestMe Academy. Tous droits réservés.</p>
        </div>
    </div>
</body>

</html>
