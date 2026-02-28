<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DanhMuc extends Model
{
    use HasFactory;

    protected $table = 'danh_muc';
    protected $primaryKey = 'id_danh_muc';
    public $timestamps = true;

    protected $fillable = [
        'id_doanh_nghiep',
        'ten_danh_muc',
        'mo_ta',
        'active'
    ];

    protected $casts = [
        'id_danh_muc' => 'integer',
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

    public function monAns()
    {
        return $this->hasMany(MonAn::class, 'id_danh_muc', 'id_danh_muc');
    }

    public function danhMucCuaHangs()
    {
        return $this->hasMany(DanhMucCuaHang::class, 'id_danh_muc', 'id_danh_muc');
    }

    // Many-to-many relationship với CuaHang qua bảng pivot
    public function cuaHangs()
    {
        return $this->belongsToMany(CuaHang::class, 'danh_muc_cua_hang', 'id_danh_muc', 'id_cua_hang')
                    ->withPivot('active')
                    ->withTimestamps();
    }
}
