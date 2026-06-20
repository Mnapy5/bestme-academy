<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Inscription extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'formation_id',
        'first_name',
        'last_name',
        'middle_name',
        'gender',
        'birth_date',
        'phone',
        'whatsapp',
        'email',
        'city',
        'commune',
        'quarter',
        'education_level',
        'profession',
        'interest_domain',
        'motivation',
        'photo',
        'status',
        'amount_paid',
        'is_paid',
        'payment_method',
        'payment_reference',
        'admin_notes',
    ];

    protected $casts = [
        'birth_date' => 'date',
        'amount_paid' => 'decimal:2',
        'is_paid' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    public function certificate()
    {
        return $this->hasOne(Certificate::class);
    }

    public function getFullNameAttribute()
    {
        return trim("{$this->first_name} {$this->middle_name} {$this->last_name}");
    }
}
