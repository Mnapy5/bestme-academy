<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;

class CertificateController extends Controller
{
    public function index(Request $request)
    {
        $certificates = Certificate::where('user_id', $request->user()->id)
            ->with('formation')
            ->orderBy('issue_date', 'desc')
            ->get();

        return response()->json($certificates);
    }

    public function download(Request $request, $id)
    {
        $certificate = Certificate::where('user_id', $request->user()->id)
            ->findOrFail($id);

        // Generate PDF if not exists
        if (!$certificate->file_path || !Storage::exists($certificate->file_path)) {
            $pdf = $this->generateCertificatePDF($certificate);
            return $pdf->download("certificat-{$certificate->certificate_number}.pdf");
        }

        return Storage::download($certificate->file_path);
    }

    private function generateCertificatePDF($certificate)
    {
        $certificate->load(['user', 'formation', 'inscription']);

        $pdf = PDF::loadView('certificates.template', [
            'certificate' => $certificate,
            'user' => $certificate->user,
            'formation' => $certificate->formation,
        ]);

        $pdf->setPaper('A4', 'landscape');

        // Save PDF
        $filename = "certificates/{$certificate->certificate_number}.pdf";
        Storage::put($filename, $pdf->output());
        $certificate->update(['file_path' => $filename]);

        return $pdf;
    }
}
