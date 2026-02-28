<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MonAnMonPhu extends Model
{
    use HasFactory;

    protected $table = 'monan_monphu';
    protected $primaryKey = 'id_monan_monphu';
    public $timestamps = true;

    protected $fillable = [
        'id_mon_an',
        'id_mon_phu',
        'active'
    ];

    protected $casts = [
        'id_monan_monphu' => 'integer',
        'id_mon_an' => 'integer',
        'id_mon_phu' => 'integer',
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
    public function monAn()
    {
        return $this->belongsTo(MonAn::class, 'id_mon_an', 'id_mon_an');
    }

    public function monPhu()
    {
        return $this->belongsTo(MonPhu::class, 'id_mon_phu', 'id_mon_phu');
    }

    public function tuyChinhChiTietDons()
    {
        return $this->hasMany(TuyChinhChiTietDon::class, 'id_monan_monphu', 'id_monan_monphu');
    }
}
