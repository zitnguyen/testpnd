<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NhatKyHoatDong extends Model
{
    use HasFactory;

    protected $table = 'nhat_ky_hoat_dong';
    protected $primaryKey = 'id_nhat_ky';
    public $timestamps = true;

    protected $fillable = [
        'id_tai_khoan',
        'hanh_dong',
        'chi_tiet',
        'active'
    ];

    protected $casts = [
        'id_nhat_ky' => 'integer',
        'id_tai_khoan' => 'integer',
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $attributes = [
        'active' => 1
    ];

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('active', 1);
    }

    public function scopeRecent($query, $days = 7)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    // Relationships
    public function taiKhoan()
    {
        return $this->belongsTo(TaiKhoan::class, 'id_tai_khoan', 'id_tai_khoan');
    }

    // Accessors
    public function getThoiGianAttribute()
    {
        return $this->created_at->format('d/m/Y H:i:s');
    }
}
