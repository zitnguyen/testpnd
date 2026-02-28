<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'tai_khoan';
    protected $primaryKey = 'id_tai_khoan';
    public $timestamps = true;

    protected $fillable = [
        'id_cua_hang',
        'id_vai_tro',
        'id_doanh_nghiep',
        'ho_ten',
        'sdt',
        'email',
        'mat_khau',
        'active'
    ];

    protected $hidden = [
        'mat_khau',
        'remember_token',
    ];

    protected $casts = [
        'id_tai_khoan' => 'integer',
        'id_cua_hang' => 'integer',
        'id_vai_tro' => 'integer',
        'id_doanh_nghiep' => 'integer',
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'mat_khau' => 'hashed',
    ];

    protected $attributes = [
        'active' => 1
    ];

    // Override password field for Laravel Auth
    public function getAuthPassword()
    {
        return $this->mat_khau;
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('active', 1);
    }

    // Relationships
    public function cuaHang()
    {
        return $this->belongsTo(CuaHang::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function vaiTro()
    {
        return $this->belongsTo(VaiTro::class, 'id_vai_tro', 'id_vai_tro');
    }

    public function doanhNghiep()
    {
        return $this->belongsTo(DoanhNghiep::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
    }

    public function nhatKyHoatDongs()
    {
        return $this->hasMany(NhatKyHoatDong::class, 'id_tai_khoan', 'id_tai_khoan');
    }

    // Methods
    public function laAdmin()
    {
        return $this->id_vai_tro === 1;
    }

    public function laQuanLy()
    {
        return $this->vaiTro->ten_vai_tro === 'Quản lý';
    }

    // Accessors
    public function getTenVaiTroAttribute()
    {
        return $this->vaiTro->ten_vai_tro ?? 'Chưa xác định';
    }

    public function getTenCuaHangAttribute()
    {
        return $this->cuaHang->ten_cua_hang ?? 'Chưa xác định';
    }
}
