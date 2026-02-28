<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DanhMucCuaHang extends Model
{
    use HasFactory;

    protected $table = 'danh_muc_cua_hang';
    protected $primaryKey = 'id_danh_muc_cua_hang';
    public $timestamps = true;

    protected $fillable = [
        'id_danh_muc',
        'id_cua_hang',
        'active'
    ];

    protected $casts = [
        'id_danh_muc_cua_hang' => 'integer',
        'id_danh_muc' => 'integer',
        'id_cua_hang' => 'integer',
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
    public function danhMuc()
    {
        return $this->belongsTo(DanhMuc::class, 'id_danh_muc', 'id_danh_muc');
    }

    public function cuaHang()
    {
        return $this->belongsTo(CuaHang::class, 'id_cua_hang', 'id_cua_hang');
    }
}
