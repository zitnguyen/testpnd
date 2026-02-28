<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ThanhToan extends Model
{
    use HasFactory;

    protected $table = 'thanh_toan';
    protected $primaryKey = 'id_thanh_toan';
    public $timestamps = true;

    protected $fillable = [
        'id_don_hang',
        'so_tien',
        'phuong_thuc_thanh_toan',
        'url_ma_qr',
        'active'
    ];

    protected $casts = [
        'id_thanh_toan' => 'integer',
        'id_don_hang' => 'integer',
        'so_tien' => 'decimal:0',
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

    public function scopeTienMat($query)
    {
        return $query->where('phuong_thuc_thanh_toan', 'Tiền mặt');
    }

    public function scopeChuyenKhoan($query)
    {
        return $query->where('phuong_thuc_thanh_toan', 'Chuyển khoản');
    }

    // Relationships
    public function donHang()
    {
        return $this->belongsTo(DonHang::class, 'id_don_hang', 'id_don_hang');
    }

    // Accessors
    public function getSoTienFormattedAttribute()
    {
        return number_format($this->so_tien, 0, ',', '.') . ' VNĐ';
    }

    public function getThoiGianThanhToanAttribute()
    {
        return $this->created_at->format('d/m/Y H:i:s');
    }

    // Methods
    public function isTienMat()
    {
        return $this->phuong_thuc_thanh_toan === 'Tiền mặt';
    }

    public function isChuyenKhoan()
    {
        return $this->phuong_thuc_thanh_toan === 'Chuyển khoản';
    }
}
