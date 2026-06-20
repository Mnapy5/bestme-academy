<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Event extends Model
{
    use HasFactory, SoftDeletes;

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
    ];

    public function participants()
    {
        return $this->belongsToMany(User::class, 'event_participants')
            ->withPivot(['status', 'registered_at'])
            ->withTimestamps();
    }

    public function getAvailableSpotsAttribute()
    {
        if (!$this->max_participants) {
            return null;
        }

        return max(0, $this->max_participants - $this->participants()->count());
    }
}
