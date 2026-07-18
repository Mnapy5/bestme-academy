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

    /**
     * Génère un numéro de certificat unique
     */
    public static function generateCertificateNumber(): string
    {
        $year = date('Y');
        $count = self::count() + 1;
        $sequence = str_pad($count, 4, '0', STR_PAD_LEFT);

        return "BMA-CERT-{$year}-{$sequence}";
    }

    /**
     * Les mentions possibles
     */
    public static function grades(): array
    {
        return [
            'excellent' => 'Excellent',
            'tres_bien' => 'Très Bien',
            'bien' => 'Bien',
            'satisfaisant' => 'Satisfaisant',
            'passable' => 'Passable',
        ];
    }

    /**
     * Vérifie si le certificat est valide
     */
    public function isValid(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Vérifie si le certificat est révoqué
     */
    public function isRevoked(): bool
    {
        return $this->status === 'revoked';
    }

    /**
     * Vérifie si le certificat est expiré
     */
    public function isExpired(): bool
    {
        return $this->status === 'expired';
    }

    /**
     * Révoque le certificat
     */
    public function revoke(string $reason = null): void
    {
        $this->update([
            'status' => 'revoked',
            'metadata' => array_merge($this->metadata ?? [], [
                'revoked_at' => now()->toDateTimeString(),
                'revoked_reason' => $reason,
            ]),
        ]);
    }

    // Relations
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

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeRevoked($query)
    {
        return $query->where('status', 'revoked');
    }

    public function scopeByGrade($query, string $grade)
    {
        return $query->where('grade', $grade);
    }

    public function scopeByYear($query, int $year)
    {
        return $query->whereYear('issue_date', $year);
    }
}
