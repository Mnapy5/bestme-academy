<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inscription;
use App\Notifications\InscriptionStatusChanged;
use Illuminate\Http\Request;

class InscriptionController extends Controller
{
    public function index(Request $request)
    {
        $inscriptions = Inscription::with(['user', 'formation'])
            ->when($request->status, function ($query, $status) {
                return $query->where('status', $status);
            })
            ->when($request->formation_id, function ($query, $formationId) {
                return $query->where('formation_id', $formationId);
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($inscriptions);
    }

    public function show($id)
    {
        $inscription = Inscription::with(['user', 'formation', 'payment', 'certificate'])
            ->findOrFail($id);

        return response()->json($inscription);
    }

    public function update(Request $request, $id)
    {
        $inscription = Inscription::findOrFail($id);

        $request->validate([
            'status' => 'sometimes|in:pending,confirmed,rejected,completed',
            'admin_notes' => 'nullable|string',
            'amount_paid' => 'nullable|numeric|min:0',
            'is_paid' => 'sometimes|boolean',
        ]);

        $oldStatus = $inscription->status;
        $inscription->update($request->all());

        // Notify user if status changed
        if ($oldStatus !== $inscription->status && $inscription->user) {
            $inscription->user->notify(new InscriptionStatusChanged($inscription));
        }

        return response()->json($inscription);
    }

    public function destroy($id)
    {
        $inscription = Inscription::findOrFail($id);
        $inscription->delete();

        return response()->json(['message' => 'Inscription supprimée avec succès']);
    }
}
