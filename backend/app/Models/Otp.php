<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Otp extends Model
{
    protected $fillable = ['user_id','code','type','is_used','attempts','expires_at'];
    protected $casts    = ['is_used' => 'boolean', 'expires_at' => 'datetime'];

    public function user()      { return $this->belongsTo(User::class); }
    public function isExpired() { return $this->expires_at->isPast(); }
    public function isValid()   { return !$this->is_used && !$this->isExpired() && $this->attempts < 5; }
}
