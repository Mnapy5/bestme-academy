<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Event extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'events';

    protected $fillable = [
        'title',
        'slug',
        'description',
        'type',
        'start_date',
        'end_date',
        'location',
        'address',
        'latitude',
        'longitude',
        'max_participants',
        'price',
        'image',
        'status',
        'is_featured',
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'price' => 'decimal:2',
        'is_featured' => 'boolean',
        'max_participants' => 'integer',
    ];

    /**
     * Participants de l'événement
     */
    public function participants()
    {
        return $this->belongsToMany(User::class, 'event_participants')
            ->withPivot(['status', 'registered_at', 'notes'])
            ->withTimestamps();
    }

    /**
     * Nombre de places disponibles
     */
    public function getAvailableSpotsAttribute()
    {
        if (!$this->max_participants) {
            return null;
        }

        $participantsCount = $this->participants()->count();
        return max(0, $this->max_participants - $participantsCount);
    }

    /**
     * Vérifie si l'événement est complet
     */
    public function getIsFullAttribute()
    {
        if (!$this->max_participants) {
            return false;
        }

        return $this->participants()->count() >= $this->max_participants;
    }

    // Scopes
    public function scopeUpcoming($query)
    {
        return $query->where('start_date', '>', now());
    }

    public function scopeOngoing($query)
    {
        return $query->where('start_date', '<=', now())
            ->where('end_date', '>=', now());
    }

    public function scopeCompleted($query)
    {
        return $query->where('end_date', '<', now());
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }
}
