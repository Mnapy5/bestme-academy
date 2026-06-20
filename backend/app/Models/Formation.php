<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Formation extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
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
}
