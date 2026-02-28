<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TrangThaiMonAn extends Model
{
    use HasFactory;

    protected $table = 'trang_thai_mon_an';
    protected $primaryKey = 'id_trang_thai_mon_an';
    public $timestamps = true;

    protected $fillable = [
        'id_cua_hang',
        'id_mon_an',
        'trang_thai',
        'active'
    ];

    protected $casts = [
        'id_trang_thai_mon_an' => 'integer',
        'id_cua_hang' => 'integer',
        'id_mon_an' => 'integer',
        'active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $attributes = [
        'trang_thai' => 'con',
        'active' => 1
    ];

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('active', 1);
    }

    public function scopeCon($query)
    {
        return $query->where('trang_thai', 'con');
    }

    public function scopeKhong($query)
    {
        return $query->where('trang_thai', 'khong');
    }

    // Relationships
    public function cuaHang()
    {
        return $this->belongsTo(CuaHang::class, 'id_cua_hang', 'id_cua_hang');
    }

    public function monAn()
    {
        return $this->belongsTo(MonAn::class, 'id_mon_an', 'id_mon_an');
    }

    // Accessors
    public function getTrangThaiTextAttribute()
    {
        return $this->trang_thai === 'con' ? 'Còn món' : 'Hết món';
    }

    // Methods
    public function isCon()
    {
        return $this->trang_thai === 'con';
    }

    public function isKhong()
    {
        return $this->trang_thai === 'khong';
    }
}
