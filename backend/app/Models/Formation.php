<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Formation extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'formateur_id',
        'title',
        'slug',
        'description',
        'objectives',
        'duration',
        'price',
        'image',
        'status',
        'max_students',
        'start_date',
        'end_date',
        'category',
        'prerequisites',
    ];

    protected $casts = [
        'objectives' => 'array',
        'prerequisites' => 'array',
        'start_date' => 'date',
        'end_date' => 'date',
        'price' => 'decimal:2',
    ];

    public function inscriptions()
    {
        return $this->hasMany(Inscription::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'inscriptions')
            ->withPivot(['status', 'created_at'])
            ->withTimestamps();
    }

    public function getAvailableSpotsAttribute()
    {
        if (!$this->max_students) {
            return null;
        }

        $inscribed = $this->inscriptions()
            ->whereIn('status', ['confirmed', 'pending'])
            ->count();

        return max(0, $this->max_students - $inscribed);
    }

    public function formateur()
    {
        return $this->belongsTo(User::class, 'formateur_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
