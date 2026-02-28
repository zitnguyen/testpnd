<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoanhNghiep extends Model
{
    use HasFactory;

    protected $table = 'doanh_nghiep';
    protected $primaryKey = 'id_doanh_nghiep';
    public $timestamps = true;

    protected $fillable = [
        'ten_doanh_nghiep',
        'dia_chi',
        'hinh_dai_dien',
        'mo_ta',
        'active'
    ];

    protected $casts = [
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
    public function cuaHangs()
    {
        return $this->hasMany(CuaHang::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
    }

    public function taiKhoans()
    {
        return $this->hasMany(TaiKhoan::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
    }

    public function danhMucs()
    {
        return $this->hasMany(DanhMuc::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
    }

    public function monPhus()
    {
        return $this->hasMany(MonPhu::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
    }
}










