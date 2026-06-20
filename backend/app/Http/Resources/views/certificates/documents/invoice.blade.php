<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <style>
        body {
            font-family: 'DejaVu Sans', sans-serif;
        }

        .invoice {
            padding: 40px;
        }

        .header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 40px;
        }

        .invoice-title {
            font-size: 32px;
            color: #022B3F;
            font-weight: bold;
        }

        .info {
            margin-bottom: 30px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }

        th,
        td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        th {
            background: #f8f9fa;
        }

        .total {
            font-size: 20px;
            font-weight: bold;
            text-align: right;
        }

        .footer {
            margin-top: 40px;
            text-align: center;
            color: #666;
        }
    </style>
</head>

<body>
    <div class="invoice">
        <div class="header">
            <div>
                <h1>BestMe Academy</h1>
                <p>123 Avenue de la Libération<br>Kinshasa/Gombe</p>
                <p>contact@bestmeacademy.cd</p>
            </div>
            <div>
                <div class="invoice-title">FACTURE</div>
                <p>N° {{ $invoice_number }}</p>
                <p>Date : {{ $date }}</p>
            </div>
        </div>

        <div class="info">
            <h3>Facturé à :</h3>
            <p>{{ $payment->user->full_name }}<br>
                {{ $payment->user->email }}<br>
                {{ $payment->user->phone }}
            </p>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Quantité</th>
                    <th>Prix unitaire</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>{{ $payment->inscription->formation->title ?? 'Formation' }}</td>
                    <td>1</td>
                    <td>{{ number_format($payment->amount, 2) }} {{ $payment->currency }}</td>
                    <td>{{ number_format($payment->amount, 2) }} {{ $payment->currency }}</td>
                </tr>
            </tbody>
        </table>

        <div class="total">
            Total : {{ number_format($payment->amount, 2) }} {{ $payment->currency }}
        </div>

        <div class="footer">
            <p>Merci de votre confiance !</p>
            <p>BestMe Academy - Former, Inspirer, Transformer</p>
        </div>
    </div>
</body>

</html>
