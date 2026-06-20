<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'inscription_id',
        'formation_id',
        'certificate_number',
        'issue_date',
        'grade',
        'status',
        'file_path',
        'metadata',
    ];

    protected $casts = [
        'issue_date' => 'date',
        'metadata' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function inscription()
    {
        return $this->belongsTo(Inscription::class);
    }

    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    public static function generateNumber()
    {
        $prefix = 'BMA-CERT-';
        $year = date('Y');
        $sequence = str_pad(self::count() + 1, 4, '0', STR_PAD_LEFT);
        return $prefix . $year . '-' . $sequence;
    }
}
