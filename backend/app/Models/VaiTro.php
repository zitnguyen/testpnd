<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VaiTro extends Model
{
    use HasFactory;

    protected $table = 'vai_tro';
    protected $primaryKey = 'id_vai_tro';
    public $timestamps = true;

    protected $fillable = [
        'ten_vai_tro',
        'ghi_chu',
        'active'
    ];

    protected $casts = [
        'id_vai_tro' => 'integer',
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
    public function taiKhoans()
    {
        return $this->hasMany(TaiKhoan::class, 'id_vai_tro', 'id_vai_tro');
    }

    public function users()
    {
        return $this->hasMany(User::class, 'id_vai_tro', 'id_vai_tro');
    }
}
