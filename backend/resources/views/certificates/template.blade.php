<!DOCTYPE html>
<html lang="fr">

<head>
    <meta charset="utf-8">
    <title>Certificat - BestMe Academy</title>
    <style>
        @page {
            size: A4 landscape;
            margin: 0;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'DejaVu Serif', 'Times New Roman', serif;
            color: #1a1a1a;
            width: 100%;
            height: 100%;
            background: #fdfdfb;
        }

        .certificate {
            width: 297mm;
            height: 210mm;
            position: relative;
            overflow: hidden;
            background: linear-gradient(135deg, #fdfbf7 0%, #f8f5ed 100%);
            page-break-after: avoid;
            page-break-inside: avoid;
        }

        /* ============================================ */
        /* ARRIÈRE-PLAN TEXTURÉ */
        /* ============================================ */
        .bg-pattern {
            position: absolute;
            inset: 0;
            opacity: 0.04;
            background-image: url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23022B3F' fill-opacity='1'%3E%3Cpath d='M50 50c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10c0-5.523 4.477-10 10-10s10 4.477 10 10c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10zM10 10c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10S0 25.523 0 20s4.477-10 10-10s10 4.477 10 10c0 5.523-4.477 10-10 10S0 25.523 0 20s4.477-10 10-10z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }

        /* ============================================ */
        /* CADRES DÉCORATIFS AMÉLIORÉS */
        /* ============================================ */
        .frame-outer {
            position: absolute;
            top: 15px;
            left: 15px;
            right: 15px;
            bottom: 15px;
            border: 4px double #022B3F;
            background: linear-gradient(to bottom, rgba(201, 168, 76, 0.02), rgba(201, 168, 76, 0.05));
        }

        .frame-middle {
            position: absolute;
            top: 24px;
            left: 24px;
            right: 24px;
            bottom: 24px;
            border: 1.5px solid #c9a84c;
        }

        .frame-inner {
            position: absolute;
            top: 32px;
            left: 32px;
            right: 32px;
            bottom: 32px;
            border: 0.5px solid #c9a84c;
        }

        /* ============================================ */
        /* COINS ORNEMENTAUX AMÉLIORÉS */
        /* ============================================ */
        .ornament-corner {
            position: absolute;
            width: 60px;
            height: 60px;
            z-index: 2;
        }

        .ornament-corner::before,
        .ornament-corner::after {
            content: '';
            position: absolute;
            background: #c9a84c;
        }

        .corner-tl {
            top: 15px;
            left: 15px;
        }

        .corner-tr {
            top: 15px;
            right: 15px;
        }

        .corner-bl {
            bottom: 15px;
            left: 15px;
        }

        .corner-br {
            bottom: 15px;
            right: 15px;
        }

        .ornament-corner::before {
            width: 50px;
            height: 3px;
            top: 0;
            left: 0;
        }

        .ornament-corner::after {
            width: 3px;
            height: 50px;
            top: 0;
            left: 0;
        }

        .corner-tr::before {
            left: auto;
            right: 0;
        }

        .corner-tr::after {
            left: auto;
            right: 0;
        }

        .corner-bl::before {
            top: auto;
            bottom: 0;
        }

        .corner-bl::after {
            top: auto;
            bottom: 0;
        }

        .corner-br::before {
            top: auto;
            bottom: 0;
            left: auto;
            right: 0;
        }

        .corner-br::after {
            top: auto;
            bottom: 0;
            left: auto;
            right: 0;
        }

        /* Point décoratif aux coins */
        .corner-dot {
            position: absolute;
            width: 10px;
            height: 10px;
            background: #c9a84c;
            border-radius: 50%;
            box-shadow: 0 0 0 2px #fdfbf7, 0 0 0 4px #c9a84c;
        }

        .corner-tl .corner-dot {
            top: -5px;
            left: -5px;
        }

        .corner-tr .corner-dot {
            top: -5px;
            right: -5px;
        }

        .corner-bl .corner-dot {
            bottom: -5px;
            left: -5px;
        }

        .corner-br .corner-dot {
            bottom: -5px;
            right: -5px;
        }

        /* ============================================ */
        /* EN-TÊTE AMÉLIORÉ */
        /* ============================================ */
        .header {
            position: relative;
            z-index: 3;
            text-align: center;
            padding-top: 50px;
        }

        .institution-name {
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 6px;
            text-transform: uppercase;
            color: #022B3F;
            font-family: 'DejaVu Serif', 'Times New Roman', serif;
            text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
        }

        .institution-name .highlight {
            color: #c9a84c;
            font-weight: bold;
        }

        .institution-subtitle {
            font-size: 12px;
            color: #555;
            letter-spacing: 8px;
            text-transform: uppercase;
            margin-top: 8px;
            font-weight: 500;
        }

        .header-line {
            width: 300px;
            height: 2px;
            background: linear-gradient(to right, transparent, #c9a84c, #022B3F, #c9a84c, transparent);
            margin: 25px auto;
            position: relative;
        }

        .header-line::before {
            content: '◆';
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            color: #c9a84c;
            font-size: 14px;
            background: #fdfbf7;
            padding: 0 10px;
        }

        /* ============================================ */
        /* CORPS DU DIPLÔME AMÉLIORÉ */
        /* ============================================ */
        .body-content {
            position: relative;
            z-index: 3;
            text-align: center;
            padding: 25px 100px 35px;
        }

        .award-title {
            font-size: 48px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 12px;
            color: #022B3F;
            font-family: 'DejaVu Serif', 'Times New Roman', serif;
            margin-bottom: 30px;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
            position: relative;
            display: inline-block;
        }

        .award-title::before,
        .award-title::after {
            content: '❖';
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            color: #c9a84c;
            font-size: 24px;
        }

        .award-title::before {
            left: -40px;
        }

        .award-title::after {
            right: -40px;
        }

        .presented-to {
            font-size: 15px;
            color: #666;
            font-style: italic;
            margin-bottom: 8px;
            letter-spacing: 2px;
            text-transform: uppercase;
        }

        .recipient-name {
            font-size: 42px;
            font-weight: bold;
            color: #022B3F;
            font-family: 'DejaVu Serif', 'Times New Roman', serif;
            font-style: italic;
            margin: 15px 0 25px;
            letter-spacing: 3px;
            text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
        }

        .name-underline {
            width: 400px;
            height: 2px;
            background: linear-gradient(to right, transparent, #c9a84c, #022B3F, #c9a84c, transparent);
            margin: 0 auto 30px;
            position: relative;
        }

        .name-underline::before {
            content: '◆';
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            color: #c9a84c;
            font-size: 12px;
            background: #fdfbf7;
            padding: 0 15px;
        }

        .achievement-text {
            font-size: 16px;
            color: #444;
            line-height: 2.2;
            max-width: 700px;
            margin: 0 auto 25px;
            text-align: justify;
            text-align-last: center;
        }

        .formation-name {
            font-size: 24px;
            font-weight: bold;
            color: #022B3F;
            margin: 20px 0;
            font-family: 'DejaVu Serif', 'Times New Roman', serif;
            letter-spacing: 2px;
            padding: 15px 30px;
            border-top: 1px solid #c9a84c;
            border-bottom: 1px solid #c9a84c;
            display: inline-block;
            background: rgba(201, 168, 76, 0.05);
        }

        .grade-section {
            margin: 25px 0;
        }

        .grade-label {
            font-size: 13px;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 4px;
            margin-bottom: 12px;
            font-weight: 500;
        }

        .grade-badge {
            display: inline-block;
            padding: 12px 40px;
            border: 2px solid #c9a84c;
            font-size: 18px;
            font-weight: bold;
            color: #022B3F;
            letter-spacing: 4px;
            text-transform: uppercase;
            background: linear-gradient(135deg, rgba(201, 168, 76, 0.1), rgba(201, 168, 76, 0.05));
            box-shadow: 0 2px 8px rgba(201, 168, 76, 0.2);
            position: relative;
        }

        .grade-badge::before,
        .grade-badge::after {
            content: '★';
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            color: #c9a84c;
            font-size: 14px;
        }

        .grade-badge::before {
            left: 10px;
        }

        .grade-badge::after {
            right: 10px;
        }

        .details-text {
            font-size: 14px;
            color: #666;
            margin-top: 25px;
            line-height: 2;
            font-style: italic;
        }

        /* ============================================ */
        /* PIED DE PAGE AMÉLIORÉ */
        /* ============================================ */
        .footer {
            position: relative;
            z-index: 3;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            padding: 0 100px;
            margin-top: 35px;
        }

        .footer-block {
            text-align: center;
            flex: 1;
        }

        .footer-block.left {
            text-align: left;
        }

        .footer-block.right {
            text-align: right;
        }

        .footer-label {
            font-size: 11px;
            color: #888;
            text-transform: uppercase;
            letter-spacing: 4px;
            margin-bottom: 10px;
            font-weight: 500;
        }

        .footer-value {
            font-size: 15px;
            font-weight: bold;
            color: #022B3F;
            letter-spacing: 1px;
        }

        .signature-block {
            text-align: center;
            padding-bottom: 10px;
        }

        .signature-image {
            width: 180px;
            height: 60px;
            margin: 0 auto 8px;
            border-bottom: 1px solid #022B3F;
            padding-bottom: 5px;
        }

        .signature-image svg {
            width: 100%;
            height: 100%;
        }

        .signature-name {
            font-size: 14px;
            font-weight: bold;
            color: #022B3F;
            letter-spacing: 1px;
        }

        .signature-title {
            font-size: 11px;
            color: #666;
            text-transform: uppercase;
            letter-spacing: 3px;
            margin-top: 3px;
        }

        /* ============================================ */
        /* SCEAU AMÉLIORÉ */
        /* ============================================ */
        .seal {
            position: absolute;
            bottom: 60px;
            right: 100px;
            width: 110px;
            height: 110px;
            z-index: 2;
            opacity: 0.85;
        }

        .seal-outer {
            width: 110px;
            height: 110px;
            border: 4px solid #c9a84c;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: radial-gradient(circle, rgba(201, 168, 76, 0.05), transparent);
            box-shadow: 0 0 20px rgba(201, 168, 76, 0.3);
        }

        .seal-inner {
            width: 90px;
            height: 90px;
            border: 2px solid #c9a84c;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            background: rgba(253, 251, 247, 0.8);
        }

        .seal-text {
            font-size: 9px;
            color: #c9a84c;
            font-weight: bold;
            letter-spacing: 1.5px;
            line-height: 1.6;
            text-transform: uppercase;
        }

        /* ============================================ */
        /* QR CODE ET NUMÉRO AMÉLIORÉS */
        /* ============================================ */
        .bottom-left {
            position: absolute;
            bottom: 55px;
            left: 100px;
            z-index: 3;
        }

        .cert-number {
            font-size: 11px;
            color: #777;
            letter-spacing: 2px;
            margin-bottom: 6px;
            font-weight: 500;
        }

        .verify-link {
            font-size: 9px;
            color: #999;
            letter-spacing: 1px;
            font-style: italic;
        }

        .qr-code {
            position: absolute;
            bottom: 55px;
            right: 240px;
            z-index: 3;
            width: 60px;
            height: 60px;
            background: white;
            padding: 4px;
            border: 2px solid #c9a84c;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .qr-code img {
            width: 100%;
            height: 100%;
        }

        /* ============================================ */
        /* FILIGRANE CENTRAL AMÉLIORÉ */
        /* ============================================ */
        .central-watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-30deg);
            font-size: 180px;
            color: rgba(2, 43, 63, 0.02);
            font-weight: bold;
            font-family: 'DejaVu Serif', 'Times New Roman', serif;
            white-space: nowrap;
            letter-spacing: 30px;
            z-index: 0;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.05);
        }

        /* ============================================ */
        /* ÉLÉMENTS DÉCORATIFS SUPPLÉMENTAIRES */
        /* ============================================ */
        .decorative-line {
            position: absolute;
            width: 100%;
            height: 1px;
            background: linear-gradient(to right, transparent, #c9a84c, transparent);
            opacity: 0.3;
            z-index: 1;
        }

        .decorative-line.top {
            top: 45px;
        }

        .decorative-line.bottom {
            bottom: 45px;
        }

        .laurel-left,
        .laurel-right {
            position: absolute;
            width: 80px;
            height: 100px;
            z-index: 1;
            opacity: 0.15;
        }

        .laurel-left {
            top: 50%;
            left: 50px;
            transform: translateY(-50%);
        }

        .laurel-right {
            top: 50%;
            right: 50px;
            transform: translateY(-50%) scaleX(-1);
        }
    </style>
</head>

<body>
    <div class="certificate">
        <!-- Motif d'arrière-plan -->
        <div class="bg-pattern"></div>

        <!-- Filigrane -->
        <div class="central-watermark">BMA</div>

        <!-- Lignes décoratives -->
        <div class="decorative-line top"></div>
        <div class="decorative-line bottom"></div>

        <!-- Cadres -->
        <div class="frame-outer"></div>
        <div class="frame-middle"></div>
        <div class="frame-inner"></div>

        <!-- Coins ornementaux -->
        <div class="ornament-corner corner-tl">
            <div class="corner-dot"></div>
        </div>
        <div class="ornament-corner corner-tr">
            <div class="corner-dot"></div>
        </div>
        <div class="ornament-corner corner-bl">
            <div class="corner-dot"></div>
        </div>
        <div class="ornament-corner corner-br">
            <div class="corner-dot"></div>
        </div>

        <!-- En-tête -->
        <div class="header">
            <div class="institution-name">
                <span>BestMe</span><span class="highlight"> Academy</span>
            </div>
            <div class="institution-subtitle">Centre de Formation Professionnelle</div>
            <div class="header-line"></div>
        </div>

        <!-- Corps -->
        <div class="body-content">
            <div class="award-title">Diplôme</div>

            <p class="presented-to">Décerné à</p>

            <div class="recipient-name">
                {{ $user->first_name ?? '' }} {{ $user->last_name ?? '' }}
            </div>
            <div class="name-underline"></div>

            <p class="achievement-text">
                Le Centre de Formation Professionnelle <strong>BestMe Academy</strong> certifie que la personne susmentionnée a suivi avec succès la formation intitulée
                <strong>{{ $formation->title ?? 'Formation' }}</strong> et a satisfait à toutes les exigences nécessaires pour l'obtention de ce diplôme.
            </p>

            <div class="formation-name">
                {{ $formation->title ?? 'Formation' }}
            </div>

            @if(!empty($certificate->grade))
            <div class="grade-section">
                <div class="grade-label">Mention</div>
                <div class="grade-badge">{{ $certificate->grade }}</div>
            </div>
            @endif

            <p class="details-text">
                Formation d'une durée de {{ $formation->duration ?? 'N/A' }}
                <br>
                En foi de quoi, ce diplôme est délivré pour valoir ce que de droit.
            </p>
        </div>

        <!-- Pied de page -->
        <div class="footer">
            <div class="footer-block left">
                <div class="footer-label">Délivré le</div>
                <div class="footer-value">{{ $issue_date ?? date('d/m/Y') }}</div>
            </div>

            <div class="footer-block signature-block">
                <div class="signature-image">
                    <svg viewBox="0 0 180 60" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10,40 Q30,20 50,30 T90,20 T130,35 T160,15 T175,30"
                            fill="none" stroke="#022B3F" stroke-width="2" opacity="0.7" />
                        <line x1="10" y1="48" x2="170" y2="48" stroke="#022B3F" stroke-width="0.8" opacity="0.4" />
                    </svg>
                </div>
                <div class="signature-name">Le Directeur Général</div>
                <div class="signature-title">BestMe Academy</div>
            </div>

            <div class="footer-block right">
                <div class="footer-label">Lieu</div>
                <div class="footer-value">Kinshasa, RDC</div>
            </div>
        </div>

        <!-- Sceau -->
        <div class="seal">
            <div class="seal-outer">
                <div class="seal-inner">
                    <div class="seal-text">
                        BestMe<br>Academy<br>
                        ★<br>Excellence<br>& Savoir
                    </div>
                </div>
            </div>
        </div>

        <!-- Numéro de certificat -->
        <div class="bottom-left">
            <div class="cert-number">N° {{ $certificate->certificate_number ?? 'N/A' }}</div>
            <div class="verify-link">Vérification : bestmeacademy.cd/verify</div>
        </div>

        <!-- QR Code -->
        @if(!empty($qr_code))
        <div class="qr-code">
            <img src="{{ $qr_code }}" alt="QR Code" />
        </div>
        @endif
    </div>
</body>

</html>
