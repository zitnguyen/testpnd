<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CuaHang extends Model
{
    use HasFactory;

    protected $table = 'cua_hang';
    protected $primaryKey = 'id_cua_hang';
    public $timestamps = true;

    protected $fillable = [
        'id_doanh_nghiep',
        'ten_cua_hang',
        'dia_chi',
        'hinh_dai_dien',
        'mo_ta',
        'so_dien_thoai',
        'active'
    ];

    protected $casts = [
        'id_cua_hang' => 'integer',
        'id_doanh_nghiep' => 'integer',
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

    // Relationships
    public function doanhNghiep()
    {
        return $this->belongsTo(DoanhNghiep::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
    }

    public function taiKhoans()
    {
        return $this->hasMany(TaiKhoan::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function banAns()
    {
        return $this->hasMany(BanAn::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function donHangs()
    {
        return $this->hasMany(DonHang::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function danhMucCuaHangs()
    {
        return $this->hasMany(DanhMucCuaHang::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function trangThaiMonAns()
    {
        return $this->hasMany(TrangThaiMonAn::class, 'id_cua_hang', 'id_cua_hang');
    }

    // Many-to-many relationship với DanhMuc qua bảng pivot
    public function danhMucs()
    {
        return $this->belongsToMany(DanhMuc::class, 'danh_muc_cua_hang', 'id_cua_hang', 'id_danh_muc')
                    ->withPivot('active')
                    ->withTimestamps();
    }

    // Quan hệ gián tiếp với MonAn qua TrangThaiMonAn
    public function monAns()
    {
        return $this->hasManyThrough(
            MonAn::class,
            TrangThaiMonAn::class,
            'id_cua_hang', // Foreign key trên bảng trang_thai_mon_an
            'id_mon_an',   // Foreign key trên bảng mon_an
            'id_cua_hang', // Local key trên bảng cua_hang
            'id_mon_an'    // Local key trên bảng trang_thai_mon_an
        );
    }
}
