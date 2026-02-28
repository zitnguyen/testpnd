<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MonAn extends Model
{
    use HasFactory;

    protected $table = 'mon_an';
    protected $primaryKey = 'id_mon_an';
    public $timestamps = true;

    protected $fillable = [
        'id_danh_muc',
        'ten_mon_an',
        'mo_ta',
        'gia',
        'url_hinh',
        'active'
    ];

    protected $casts = [
        'id_mon_an' => 'integer',
        'id_danh_muc' => 'integer',
        'gia' => 'decimal:0',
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

    public function chiTietDonHangs()
    {
        return $this->hasMany(ChiTietDonHang::class, 'id_mon_an', 'id_mon_an');
    }

    public function trangThaiMonAns()
    {
        return $this->hasMany(TrangThaiMonAn::class, 'id_mon_an', 'id_mon_an');
    }

    public function monAnMonPhus()
    {
        return $this->hasMany(MonAnMonPhu::class, 'id_mon_an', 'id_mon_an');
    }

    // Many-to-many relationship với MonPhu qua bảng pivot
    public function monPhus()
    {
        return $this->belongsToMany(MonPhu::class, 'monan_monphu', 'id_mon_an', 'id_mon_phu')
                    ->withPivot('active')
                    ->withTimestamps();
    }

    // Accessors & Mutators
    public function setImageAttribute($image)
    {
        if ($image) {
            $path = $image->store('mon-an', 'public');
            $this->attributes['url_hinh'] = $path;
        }
    }

    public function getImageUrlAttribute()
    {
        if (!$this->url_hinh) {
            return asset('images/default.jpg');
        }

        if (Str::startsWith($this->url_hinh, ['/storage', 'http', 'https'])) {
            return $this->url_hinh;
        }

        return Storage::url($this->url_hinh);
    }

    public function getGiaFormattedAttribute()
    {
        return number_format($this->gia, 0, ',', '.') . ' VNĐ';
    }
}
