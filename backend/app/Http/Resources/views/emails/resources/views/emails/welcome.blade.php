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
            background: linear-gradient(135deg, #022B3F, #009FFF);
            color: white;
            padding: 40px 20px;
            text-align: center;
        }

        .content {
            padding: 30px;
            background: #f9f9f9;
        }

        .steps {
            margin: 20px 0;
        }

        .step {
            background: white;
            padding: 15px;
            margin: 10px 0;
            border-radius: 8px;
            border-left: 4px solid #009FFF;
        }

        .button {
            display: inline-block;
            padding: 15px 35px;
            background: #009FFF;
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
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
            <h1>Bienvenue à BestMe Academy ! 🚀</h1>
        </div>
        <div class="content">
            <h2>Bonjour {{ $user->first_name }} !</h2>

            <p>Nous sommes ravis de vous compter parmi nous ! Votre compte a été créé avec succès.</p>

            <div class="steps">
                <h3>Prochaines étapes :</h3>

                <div class="step">
                    <strong>1. Complétez votre profil</strong>
                    <p>Ajoutez votre photo et vos informations pour personnaliser votre expérience.</p>
                </div>

                <div class="step">
                    <strong>2. Explorez nos formations</strong>
                    <p>Découvrez notre catalogue de formations et choisissez celle qui vous correspond.</p>
                </div>

                <div class="step">
                    <strong>3. Rejoignez la communauté</strong>
                    <p>Participez à nos événements et connectez-vous avec d'autres apprenants.</p>
                </div>
            </div>

            <a href="{{ url('/dashboard') }}" class="button">Accéder à mon espace</a>

            <p>À très bientôt !</p>
            <p>L'équipe BestMe Academy</p>
        </div>
        <div class="footer">
            <p>© {{ date('Y') }} BestMe Academy. Former – Inspirer – Transformer</p>
        </div>
    </div>
</body>

</html>
