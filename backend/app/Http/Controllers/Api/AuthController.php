<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'phone' => 'required|string|max:20|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'gender' => 'required|in:M,F',
            'birth_date' => 'required|date',
            'city' => 'required|string|max:255',
            'commune' => 'required|string|max:255',
            'quarter' => 'required|string|max:255',
            'education_level' => 'required|string|max:255',
            'profession' => 'nullable|string|max:255',
            'interest_domain' => 'nullable|string|max:255',
            'photo' => 'nullable|image|max:2048',
        ]);

        $userData = $request->all();

        if ($request->hasFile('photo')) {
            $userData['photo'] = $request->file('photo')->store('profile-photos', 'public');
        }

        $userData['password'] = Hash::make($request->password);
        $userData['role'] = 'apprenant';

        $user = User::create($userData);
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
            'message' => 'Inscription réussie ! Bienvenue à BestMe Academy.'
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants fournis sont incorrects.'],
            ]);
        }

        $user = User::where('email', $request->email)->first();
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
            'message' => 'Connexion réussie !'
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie.'
        ]);
    }

    public function user(Request $request)
    {
        return response()->json($request->user()->load(['inscriptions.formation']));
    }

    public function updateProfile(Request $request)
    {
        $request->validate([
            'first_name' => 'sometimes|string|max:255',
            'last_name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|max:20|unique:users,phone,' . $request->user()->id,
            'photo' => 'nullable|image|max:2048',
            'city' => 'sometimes|string|max:255',
            'commune' => 'sometimes|string|max:255',
            'quarter' => 'sometimes|string|max:255',
            'profession' => 'nullable|string|max:255',
        ]);

        $user = $request->user();

        if ($request->hasFile('photo')) {
            // Delete old photo
            if ($user->photo) {
                \Storage::disk('public')->delete($user->photo);
            }
            $request->merge(['photo' => $request->file('photo')->store('profile-photos', 'public')]);
        }

        $user->update($request->all());

        return response()->json([
            'user' => $user,
            'message' => 'Profil mis à jour avec succès.'
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $status = Password::sendResetLink($request->only('email'));

        return $status === Password::RESET_LINK_SENT
            ? response()->json(['message' => 'Email de réinitialisation envoyé.'])
            : response()->json(['message' => 'Impossible d\'envoyer l\'email.'], 400);
    }
}
