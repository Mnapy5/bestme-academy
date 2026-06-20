<?php

namespace App\Services;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use App\Models\Certificate;

class PdfService
{
    public function generateCertificate(Certificate $certificate)
    {
        $certificate->load(['user', 'formation', 'inscription']);

        $data = [
            'certificate' => $certificate,
            'user' => $certificate->user,
            'formation' => $certificate->formation,
            'issue_date' => $certificate->issue_date->format('d/m/Y'),
            'qr_code' => $this->generateQRCode($certificate),
        ];

        $pdf = PDF::loadView('certificates.modern-template', $data);
        $pdf->setPaper('A4', 'landscape');
        $pdf->setOptions([
            'dpi' => 150,
            'defaultFont' => 'sans-serif',
            'isHtml5ParserEnabled' => true,
            'isRemoteEnabled' => true,
        ]);

        // Add watermark
        $pdf->getDomPDF()->getCanvas()->page_text(
            720,
            550,
            'BestMe Academy',
            null,
            40,
            [0.9, 0.9, 0.9]
        );

        return $pdf;
    }

    private function generateQRCode($certificate)
    {
        // Generate QR code for verification
        $verificationUrl = url("/verify-certificate/{$certificate->certificate_number}");
        return "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=" . urlencode($verificationUrl);
    }

    public function generateAttendanceSheet($formation)
    {
        $students = $formation->inscriptions()
            ->where('status', 'confirmed')
            ->with('user')
            ->get();

        $pdf = PDF::loadView('documents.attendance-sheet', [
            'formation' => $formation,
            'students' => $students,
            'date' => now()->format('d/m/Y'),
        ]);

        return $pdf;
    }

    public function generateInvoice($payment)
    {
        $payment->load(['user', 'inscription.formation']);

        $pdf = PDF::loadView('documents.invoice', [
            'payment' => $payment,
            'invoice_number' => 'FACT-' . str_pad($payment->id, 6, '0', STR_PAD_LEFT),
            'date' => $payment->created_at->format('d/m/Y'),
        ]);

        return $pdf;
    }
}
