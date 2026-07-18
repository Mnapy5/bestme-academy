<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Quiz extends Model
{
    protected $table = 'quizzes';

    protected $fillable = [
        'formation_id',
        'title',
        'slug',
        'description',
        'passing_score',
        'time_limit',
        'order',
        'is_active',
    ];

    protected $casts = [
        'passing_score' => 'integer',
        'time_limit' => 'integer',
        'order' => 'integer',
        'is_active' => 'boolean',
    ];

    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    public function questions()
    {
        return $this->hasMany(QuizQuestion::class, 'quiz_id')->orderBy('order');
    }

    public function attempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    // Pour le comptage automatique
    public function getQuestionsCountAttribute()
    {
        return $this->questions()->count();
    }
}
