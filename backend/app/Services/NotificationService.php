<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class NotificationService
{
    /**
     * Créer une notification pour un utilisateur
     */
    public static function create($userId, $type, $title, $message, $icon = 'bell', $link = null)
    {
        DB::table('notifications')->insert([
            'user_id' => $userId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'icon' => $icon,
            'link' => $link,
            'is_read' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    /**
     * Notifier une inscription à une formation
     */
    public static function newEnrollment($user, $formation)
    {
        self::create(
            $user->id,
            'success',
            'Inscription confirmée !',
            "Vous êtes inscrit à la formation \"{$formation->title}\".",
            'academic-cap',
            '/apprenant'
        );
    }

    /**
     * Notifier un nouveau quiz disponible
     */
    public static function newQuizAvailable($user, $quiz)
    {
        self::create(
            $user->id,
            'info',
            'Nouveau quiz disponible',
            "Le quiz \"{$quiz->title}\" est maintenant disponible.",
            'question-mark-circle',
            "/formations/{$quiz->formation_id}/learn"
        );
    }

    /**
     * Notifier la réussite d'un quiz
     */
    public static function quizPassed($user, $quiz, $score)
    {
        self::create(
            $user->id,
            'success',
            'Quiz réussi ! 🎉',
            "Félicitations ! Vous avez réussi le quiz \"{$quiz->title}\" avec un score de {$score}%.",
            'trophy',
            '/apprenant'
        );
    }

    /**
     * Notifier un nouveau certificat
     */
    public static function certificateEarned($user, $certificate)
    {
        self::create(
            $user->id,
            'success',
            'Certificat obtenu ! 🏆',
            "Vous avez obtenu votre certificat pour la formation \"{$certificate->formation->title}\".",
            'document-text',
            '/apprenant'
        );
    }

    /**
     * Notifier un événement à venir
     */
    public static function upcomingEvent($user, $event)
    {
        self::create(
            $user->id,
            'info',
            'Événement à venir',
            "L'événement \"{$event->title}\" aura lieu le " . date('d/m/Y', strtotime($event->start_date)) . ".",
            'calendar',
            "/evenements/{$event->slug}"
        );
    }

    /**
     * Notifier un nouveau message
     */
    public static function newMessage($user, $from, $subject)
    {
        self::create(
            $user->id,
            'info',
            'Nouveau message',
            "De : {$from} - Sujet : {$subject}",
            'envelope',
            '/admin/contacts'
        );
    }
}
