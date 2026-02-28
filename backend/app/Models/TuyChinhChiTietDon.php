<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TuyChinhChiTietDon extends Model
{
    use HasFactory;

    protected $table = 'tuychinh_chitietdon';
    protected $primaryKey = 'id_tuychon_chitietdon';
    public $timestamps = true;

    protected $fillable = [
        'id_monan_monphu',
        'id_chi_tiet_don',
        'so_luong',
        'active'
    ];

    protected $casts = [
        'id_tuychon_chitietdon' => 'integer',
        'id_monan_monphu' => 'integer',
        'id_chi_tiet_don' => 'integer',
        'so_luong' => 'integer',
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $attributes = [
        'so_luong' => 1,
        'active' => 1
    ];

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('active', 1);
    }

    // Relationships
    public function monAnMonPhu()
    {
        return $this->belongsTo(MonAnMonPhu::class, 'id_monan_monphu', 'id_monan_monphu');
    }

    public function chiTietDonHang()
    {
        return $this->belongsTo(ChiTietDonHang::class, 'id_chi_tiet_don', 'id_chi_tiet_don');
    }

    // Accessors thông qua relationships
    public function getMonPhuAttribute()
    {
        return $this->monAnMonPhu->monPhu ?? null;
    }

    public function getTenTuyChonAttribute()
    {
        return $this->monAnMonPhu->monPhu->ten_tuy_chon ?? '';
    }

    public function getGiaTuyChonAttribute()
    {
        return $this->monAnMonPhu->monPhu->gia_tuy_chon ?? 0;
    }

    public function getThanhTienTuyChonAttribute()
    {
        return $this->so_luong * ($this->monAnMonPhu->monPhu->gia_tuy_chon ?? 0);
    }
}
