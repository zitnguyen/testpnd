<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BanAn extends Model
{
    use HasFactory;

    protected $table = 'ban_an';
    protected $primaryKey = 'id_ban_an';
    public $timestamps = true;

    protected $fillable = [
        'id_cua_hang',
        'ten_ban',
        'url_ma_qr',
        'suc_chua',
        'trang_thai',
        'active'
    ];

    protected $casts = [
        'id_ban_an' => 'integer',
        'id_cua_hang' => 'integer',
        'suc_chua' => 'integer',
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $attributes = [
        'trang_thai' => 'con_trong',
        'active' => 1
    ];

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('active', 1);
    }

    public function scopeConTrong($query)
    {
        return $query->where('trang_thai', 'con_trong');
    }

    public function scopeDangPhucVu($query)
    {
        return $query->where('trang_thai', 'dang_phuc_vu');
    }

    // Relationships
    public function cuaHang()
    {
        return $this->belongsTo(CuaHang::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function donHangs()
    {
        return $this->hasMany(DonHang::class, 'id_ban_an', 'id_ban_an');
    }

    public function datBans()
    {
        return $this->hasMany(DatBan::class, 'id_ban_an', 'id_ban_an');
    }

    // Accessors
    public function getTrangThaiTextAttribute()
    {
        return $this->trang_thai === 'con_trong' ? 'Còn trống' : 'Đang phục vụ';
    }

    // Methods
    public function isConTrong()
    {
        return $this->trang_thai === 'con_trong';
    }

    public function isDangPhucVu()
    {
        return $this->trang_thai === 'dang_phuc_vu';
    }
}
