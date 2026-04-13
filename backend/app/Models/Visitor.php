<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Visitor extends Model
{
    protected $fillable = ['ip_address','user_agent','page','user_id','session_id'];

    public function user() { return $this->belongsTo(User::class)->withDefault(); }
}
