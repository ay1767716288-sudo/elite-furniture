<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name', 'email', 'password',
        'email_verified', 'email_verified_at',
        'failed_login_attempts', 'locked_until', 'role',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified'    => 'boolean',
        'email_verified_at' => 'datetime',
        'locked_until'      => 'datetime',
    ];

    public function getJWTIdentifier(): mixed { return $this->getKey(); }

    public function getJWTCustomClaims(): array
    {
        return ['role' => $this->role, 'email' => $this->email];
    }

    public function otps()           { return $this->hasMany(Otp::class); }
    public function refreshTokens()  { return $this->hasMany(RefreshToken::class); }
    public function orders()         { return $this->hasMany(Order::class); }
    public function wishlist()       { return $this->hasMany(Wishlist::class); }
    public function reviews()        { return $this->hasMany(Review::class); }
    public function cartItems()      { return $this->hasMany(CartItem::class); }

    public function isAdmin(): bool  { return $this->role === 'admin'; }

    public function isLocked(): bool
    {
        return $this->locked_until && $this->locked_until->isFuture();
    }

    public function incrementFailedAttempts(): void
    {
        $this->increment('failed_login_attempts');
        if ($this->failed_login_attempts >= 5) {
            $this->update(['locked_until' => now()->addMinutes(15)]);
        }
    }

    public function resetFailedAttempts(): void
    {
        $this->update(['failed_login_attempts' => 0, 'locked_until' => null]);
    }
}
