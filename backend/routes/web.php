<?php

use Illuminate\Support\Facades\Route;

// Page d'accueil (optionnelle)
Route::get('/', function () {
    return response()->json([
        'name' => 'BestMe Academy API',
        'version' => '1.0',
        'status' => 'running'
    ]);
});

// Route nommée pour éviter l'erreur "Route [login] not defined"
Route::get('/login', function () {
    return response()->json([
        'success' => false,
        'message' => 'Veuillez vous connecter via l\'API.'
    ], 401);
})->name('login');
