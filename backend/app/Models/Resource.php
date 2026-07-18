<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Resource extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'formation_id',
        'user_id',
        'title',
        'slug',
        'description',
        'type',
        'file_type',
        'file_path',
        'file_name',
        'file_size',
        'external_url',
        'duration',
        'is_downloadable',
        'is_active',
        'order',
        'download_count',
    ];

    protected $casts = [
        'is_downloadable' => 'boolean',
        'is_active' => 'boolean',
        'duration' => 'integer',
        'download_count' => 'integer',
    ];

    public function formation()
    {
        return $this->belongsTo(Formation::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    public function incrementDownloadCount()
    {
        $this->increment('download_count');
    }

    public function getFileUrlAttribute()
    {
        if ($this->external_url) {
            return $this->external_url;
        }
        if ($this->file_path) {
            return asset('storage/' . $this->file_path);
        }
        return null;
    }

    public function getIconAttribute()
    {
        return match ($this->type) {
            'pdf' => '📄',
            'document' => '📝',
            'video' => '🎬',
            'audio' => '🎵',
            'image' => '🖼️',
            'archive' => '📦',
            'link' => '🔗',
            'presentation' => '📊',
            'spreadsheet' => '📈',
            default => '📁',
        };
    }
}
