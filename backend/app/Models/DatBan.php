<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DatBan extends Model
{
    use HasFactory;

    protected $table = 'dat_ban';
    protected $primaryKey = 'id_dat_ban';
    public $timestamps = true;

    protected $fillable = [
        'id_ban_an',
        'ten_khach',
        'so_dien_thoai',
        'thoi_gian_dat',
        'ghi_chu',
        'active'
    ];

    protected $casts = [
        'id_dat_ban' => 'integer',
        'id_ban_an' => 'integer',
        'thoi_gian_dat' => 'datetime',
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

    public function scopeHomNay($query)
    {
        return $query->whereDate('thoi_gian_dat', today());
    }

    public function scopeSapToi($query)
    {
        return $query->where('thoi_gian_dat', '>=', now());
    }

    // Relationships
    public function banAn()
    {
        return $this->belongsTo(BanAn::class, 'id_ban_an', 'id_ban_an');
    }

    // Accessors
    public function getThoiGianDatFormattedAttribute()
    {
        return $this->thoi_gian_dat->format('d/m/Y H:i');
    }
}
