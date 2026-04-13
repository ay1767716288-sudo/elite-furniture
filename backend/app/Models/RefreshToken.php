<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class RefreshToken extends Model
{
    protected $fillable = ['user_id','token','device_info','ip_address','is_revoked','expires_at'];
    protected $casts    = ['is_revoked' => 'boolean', 'expires_at' => 'datetime'];

    public function user()    { return $this->belongsTo(User::class); }
    public function isValid() { return !$this->is_revoked && $this->expires_at->isFuture(); }
}
