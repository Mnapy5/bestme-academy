<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    protected $fillable = [
        'first_name',
        'last_name',
        'middle_name',
        'email',
        'phone',
        'whatsapp',
        'password',
        'gender',
        'birth_date',
        'city',
        'commune',
        'quarter',
        'education_level',
        'profession',
        'interest_domain',
        'photo',
        'bio',
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'birth_date' => 'date',
        'is_active' => 'boolean',
    ];

    public function inscriptions()
    {
        return $this->hasMany(Inscription::class);
    }

    public function formations()
    {
        return $this->belongsToMany(Formation::class, 'inscriptions')
            ->withPivot(['status', 'created_at'])
            ->withTimestamps();
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function certificates()
    {
        return $this->hasMany(Certificate::class);
    }

    public function events()
    {
        return $this->belongsToMany(Event::class, 'event_participants')
            ->withPivot(['status', 'registered_at'])
            ->withTimestamps();
    }

    public function getFullNameAttribute()
    {
        return trim("{$this->first_name} {$this->middle_name} {$this->last_name}");
    }

    public function getActiveFormationsAttribute()
    {
        return $this->inscriptions()
            ->whereIn('status', ['confirmed', 'completed'])
            ->with('formation')
            ->get();
    }
}
