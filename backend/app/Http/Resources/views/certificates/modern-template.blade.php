<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <style>
        @page {
            size: A4 landscape;
            margin: 0;
        }

        body {
            font-family: 'DejaVu Sans', sans-serif;
            margin: 0;
            padding: 0;
        }

        .certificate {
            width: 100%;
            height: 100vh;
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .border-design {
            position: absolute;
            top: 20px;
            left: 20px;
            right: 20px;
            bottom: 20px;
            border: 3px solid #022B3F;
            border-radius: 10px;
        }

        .content {
            text-align: center;
            padding: 60px;
            position: relative;
            z-index: 1;
        }

        .logo {
            font-size: 32px;
            font-weight: bold;
            color: #022B3F;
            margin-bottom: 30px;
        }

        .title {
            font-size: 48px;
            font-weight: bold;
            color: #022B3F;
            margin-bottom: 20px;
            text-transform: uppercase;
        }

        .subtitle {
            font-size: 18px;
            color: #666;
            margin-bottom: 40px;
        }

        .name {
            font-size: 36px;
            font-weight: bold;
            color: #009FFF;
            margin-bottom: 20px;
            border-bottom: 2px solid #009FFF;
            display: inline-block;
            padding-bottom: 10px;
        }

        .description {
            font-size: 16px;
            color: #666;
            max-width: 600px;
            margin: 0 auto 40px;
        }

        .footer {
            margin-top: 60px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .date {
            text-align: left;
        }

        .signature {
            text-align: right;
        }

        .qr-code {
            margin-top: 20px;
        }

        .qr-code img {
            width: 100px;
            height: 100px;
        }
    </style>
</head>

<body>
    <div class="certificate">
        <div class="border-design"></div>
        <div class="content">
            <div class="logo">BestMe Academy</div>
            <div class="title">Certificat de Réussite</div>
            <div class="subtitle">Ce certificat est décerné à</div>
            <div class="name">{{ $user->full_name }}</div>
            <div class="description">
                Pour avoir complété avec succès la formation<br>
                <strong>{{ $formation->title }}</strong><br>
                avec la mention <strong>{{ $certificate->grade ?? 'Satisfaisant' }}</strong>
            </div>
            <div class="footer">
                <div class="date">
                    <p>Délivré le {{ $issue_date }}</p>
                    <p>N° {{ $certificate->certificate_number }}</p>
                </div>
                <div class="signature">
                    <p>Le Directeur</p>
                    <p>BestMe Academy</p>
                </div>
            </div>
            <div class="qr-code">
                <img src="{{ $qr_code }}" alt="QR Code de vérification">
                <p style="font-size: 12px; color: #999;">Scannez pour vérifier l'authenticité</p>
            </div>
        </div>
    </div>
</body>

</html>
