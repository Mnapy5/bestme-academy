<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FormationController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\CertificateController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Controllers\Api\TestimonialController;
use App\Http\Controllers\Api\NewsletterController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::prefix('v1')->group(function () {

    // Auth
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);

    // Formations
    Route::get('formations', [FormationController::class, 'index']);
    Route::get('formations/{slug}', [FormationController::class, 'show']);
    Route::get('formation-categories', [FormationController::class, 'categories']);
    Route::post('formations/{slug}/enroll', [FormationController::class, 'enroll']);

    // Events
    Route::get('events', [EventController::class, 'index']);
    Route::get('events/{slug}', [EventController::class, 'show']);
    Route::get('events/calendar/monthly', [EventController::class, 'monthlyCalendar']);

    // Blog
    Route::get('blog', [BlogController::class, 'index']);
    Route::get('blog/{slug}', [BlogController::class, 'show']);

    // Testimonials
    Route::get('testimonials', [TestimonialController::class, 'index']);

    // Contact
    Route::post('contact', [ContactController::class, 'send']);

    // Newsletter
    Route::post('newsletter/subscribe', [NewsletterController::class, 'subscribe']);

    // Payments callback
    Route::post('payments/mpesa/callback', [PaymentController::class, 'mpesaCallback']);
    Route::post('payments/airtel/callback', [PaymentController::class, 'airtelCallback']);
});

// Protected routes
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('user', [AuthController::class, 'user']);
    Route::put('profile', [AuthController::class, 'updateProfile']);

    // Payments
    Route::post('payments/initiate', [PaymentController::class, 'initiatePayment']);
    Route::get('payments/history', [PaymentController::class, 'getPaymentHistory']);

    // Certificates
    Route::get('certificates', [CertificateController::class, 'index']);
    Route::get('certificates/{id}/download', [CertificateController::class, 'download']);

    // Events Registration
    Route::post('events/{slug}/register', [EventController::class, 'register']);

    // Dashboard
    Route::get('dashboard/apprenant', [DashboardController::class, 'apprenantDashboard']);

    // Notifications
    Route::get('notifications', [DashboardController::class, 'notifications']);
    Route::post('notifications/{id}/read', [DashboardController::class, 'markAsRead']);
    Route::post('notifications/read-all', [DashboardController::class, 'markAllAsRead']);
});

// Admin routes
Route::prefix('v1/admin')->middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'adminDashboard']);
    Route::get('statistics', [DashboardController::class, 'adminStatistics']);

    Route::apiResource('formations', \App\Http\Controllers\Api\Admin\FormationController::class);
    Route::apiResource('events', \App\Http\Controllers\Api\Admin\EventController::class);
    Route::apiResource('users', \App\Http\Controllers\Api\Admin\UserController::class);
    Route::apiResource('inscriptions', \App\Http\Controllers\Api\Admin\InscriptionController::class);
});

// Formateur routes
Route::prefix('v1/formateur')->middleware(['auth:sanctum', 'role:formateur'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'formateurDashboard']);
});
