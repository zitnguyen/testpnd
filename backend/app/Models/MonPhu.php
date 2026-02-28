<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

class MonPhu extends Model
{
    use HasFactory;

    protected $table = 'mon_phu';
    protected $primaryKey = 'id_mon_phu';
    public $timestamps = true;

    protected $fillable = [
        'id_doanh_nghiep',
        'id_mon_an',
        'ten_tuy_chon',
        'gia_tuy_chon',
        'active'
    ];

    protected $casts = [
        'id_mon_phu' => 'integer',
        'id_doanh_nghiep' => 'integer',
        'gia_tuy_chon' => 'integer',
        'active' => 'boolean',
        'trang_thai_mon_phu' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    protected $attributes = [
        'gia_tuy_chon' => 0,
        'active' => 1
    ];

    // Scopes
    public function scopeActive($query)
    {
        // CHỈ lọc theo cột hoạt động chung của món phụ
        return $query->where('active', 1);
    }

    /**
     * Lọc theo cột trạng thái áp dụng cho món ăn (trang_thai_mon_phu)
     */
    public function scopeApplied($query)
    {
        if (Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
            return $query->where('trang_thai_mon_phu', 1);
        }
        // nếu không có cột mới, xem như mọi món phụ đang áp dụng
        return $query;
    }

    /**
     * Lọc theo trạng thái áp dụng cho món (0/1/2) nếu bảng có cột trang_thai_mon_phu
     */
    public function scopeTrangThaiMonPhu($query, $value)
    {
        if (Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
            return $query->where('trang_thai_mon_phu', $value);
        }
        // nếu schema cũ không có cột mới, giả định 1 ~ active
        if ((int) $value === 1) {
            return $query->where('active', 1);
        }
        return $query->where('active', '!=', 1);
    }

    public function scopeMienPhi($query)
    {
        return $query->where('gia_tuy_chon', 0);
    }

    public function scopeTinhPhi($query)
    {
        return $query->where('gia_tuy_chon', '>', 0);
    }

    // Relationships
    public function doanhNghiep()
    {
        return $this->belongsTo(DoanhNghiep::class, 'id_doanh_nghiep', 'id_doanh_nghiep');
    }

    // Belongs to relationship với MonAn (nếu có cột id_mon_an)
    public function monAn()
    {
        return $this->belongsTo(MonAn::class, 'id_mon_an', 'id_mon_an');
    }

    public function monAnMonPhus()
    {
        return $this->hasMany(MonAnMonPhu::class, 'id_mon_phu', 'id_mon_phu');
    }

    // Many-to-many relationship với MonAn qua bảng pivot
    public function monAns()
    {
        return $this->belongsToMany(MonAn::class, 'monan_monphu', 'id_mon_phu', 'id_mon_an')
                    ->withPivot('active')
                    ->withTimestamps();
    }

    // Accessors
    public function getGiaFormattedAttribute()
    {
        return $this->gia_tuy_chon > 0 
            ? '+' . number_format($this->gia_tuy_chon, 0, ',', '.') . ' VNĐ'
            : 'Miễn phí';
    }

    public function isMienPhi()
    {
        return $this->gia_tuy_chon == 0;
    }

    public function isTinhPhi()
    {
        return $this->gia_tuy_chon > 0;
    }
}
