<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChiTietDonHang extends Model
{
    use HasFactory;

    protected $table = 'chi_tiet_don_hang';
    protected $primaryKey = 'id_chi_tiet_don'; // ✅ ĐÚNG: Khóa chính
    public $timestamps = true;

    protected $fillable = [
        'id_don_hang',
        'id_mon_an',
        'so_luong',
        'gia',
        'ghi_chu',
        'trang_thai_che_bien', // Thêm cái này để lưu trạng thái món
        'thoi_gian_phuc_vu'
        // ❌ ĐÃ XÓA 'active' ĐỂ TRÁNH LỖI
    ];

    protected $casts = [
        'id_chi_tiet_don' => 'integer',
        'id_don_hang' => 'integer',
        'id_mon_an' => 'integer',
        'so_luong' => 'integer',
        'gia' => 'decimal:0',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
        // ❌ ĐÃ XÓA 'active' => 'boolean'
    ];

    protected $attributes = [
        'so_luong' => 1,
        // ❌ ĐÃ XÓA 'active' => 1
    ];

    // Relationships
    public function donHang()
    {
        return $this->belongsTo(DonHang::class, 'id_don_hang', 'id_don_hang');
    }

    public function monAn()
    {
        return $this->belongsTo(MonAn::class, 'id_mon_an', 'id_mon_an');
    }

    public function tuyChinhChiTietDons()
    {
        return $this->hasMany(TuyChinhChiTietDon::class, 'id_chi_tiet_don', 'id_chi_tiet_don');
    }

    public function getThanhTienAttribute()
    {
        return $this->so_luong * $this->gia;
    }
}