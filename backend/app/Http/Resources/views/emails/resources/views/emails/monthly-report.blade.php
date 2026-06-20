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
        }

        .stat {
            background: #f9f9f9;
            padding: 15px;
            margin: 10px 0;
            border-radius: 8px;
        }

        .number {
            font-size: 28px;
            font-weight: bold;
            color: #009FFF;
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
            <h1>Rapport Mensuel</h1>
            <p>{{ $report['period'] }}</p>
        </div>
        <div class="content">
            <div class="stat">
                <span class="number">{{ $report['new_users'] }}</span>
                <p>Nouveaux utilisateurs</p>
            </div>

            <div class="stat">
                <span class="number">{{ $report['new_inscriptions'] }}</span>
                <p>Nouvelles inscriptions</p>
            </div>

            <div class="stat">
                <span class="number">${{ number_format($report['total_payments'], 2) }}</span>
                <p>Paiements reçus</p>
            </div>
        </div>
        <div class="footer">
            <p>Rapport automatique généré le {{ date('d/m/Y') }}</p>
        </div>
    </div>
</body>

</html>
