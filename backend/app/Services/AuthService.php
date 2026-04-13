<?php

namespace App\Services;

use App\Models\Otp;
use App\Models\RefreshToken;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthService
{
    // ── Register ─────────────────────────────────────────────
    public function register(array $data): User
    {
        $user = User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        $this->generateAndSendOtp($user, 'email_verification');
        return $user;
    }

    // ── Verify OTP ───────────────────────────────────────────
    public function verifyOtp(string $email, string $code, string $type): bool
    {
        $user = User::where('email', $email)->firstOrFail();

        $otp = Otp::where('user_id', $user->id)
                  ->where('type', $type)
                  ->where('is_used', false)
                  ->latest()->first();

        if (!$otp) return false;

        $otp->increment('attempts');

        if (!$otp->isValid() || $otp->code !== $code) return false;

        $otp->update(['is_used' => true]);

        if ($type === 'email_verification') {
            $user->update([
                'email_verified'    => true,
                'email_verified_at' => now(),
            ]);
        }

        return true;
    }

    // ── Resend OTP ───────────────────────────────────────────
    public function resendOtp(string $email, string $type): void
    {
        $user = User::where('email', $email)->firstOrFail();

        $recent = Otp::where('user_id', $user->id)
                     ->where('type', $type)
                     ->where('created_at', '>=', now()->subMinutes(2))
                     ->exists();

        if ($recent) abort(429, 'Please wait 2 minutes before requesting a new OTP.');

        $this->generateAndSendOtp($user, $type);
    }

    // ── Login ────────────────────────────────────────────────
    public function login(string $email, string $password, string $device, string $ip): array
    {
        $user = User::where('email', $email)->first();

        if (!$user) abort(401, 'Invalid credentials.');

        if ($user->isLocked()) {
            $mins = now()->diffInMinutes($user->locked_until);
            abort(423, "Account locked. Try again in {$mins} minute(s).");
        }

        if (!Hash::check($password, $user->password)) {
            $user->incrementFailedAttempts();
            abort(401, 'Invalid credentials.');
        }

        if (!$user->email_verified) abort(403, 'Please verify your email first.');

        $user->resetFailedAttempts();

        $rawRefresh   = Str::random(64);
        $accessToken  = JWTAuth::fromUser($user);

        RefreshToken::create([
            'user_id'     => $user->id,
            'token'       => hash('sha256', $rawRefresh),
            'device_info' => substr($device, 0, 255),
            'ip_address'  => $ip,
            'expires_at'  => now()->addDays(7),
        ]);

        return [
            'user'          => $user->only('id','name','email','role'),
            'access_token'  => $accessToken,
            'refresh_token' => $rawRefresh,
            'token_type'    => 'Bearer',
            'expires_in'    => config('jwt.ttl') * 60,
        ];
    }

    // ── Refresh Token ────────────────────────────────────────
    public function refreshAccessToken(string $rawToken): array
    {
        $record = RefreshToken::where('token', hash('sha256', $rawToken))
                              ->where('is_revoked', false)
                              ->first();

        if (!$record || !$record->isValid()) abort(401, 'Invalid or expired refresh token.');

        $record->update(['is_revoked' => true]);

        $newRaw   = Str::random(64);
        $newAccess = JWTAuth::fromUser($record->user);

        RefreshToken::create([
            'user_id'     => $record->user_id,
            'token'       => hash('sha256', $newRaw),
            'device_info' => $record->device_info,
            'ip_address'  => $record->ip_address,
            'expires_at'  => now()->addDays(7),
        ]);

        return [
            'access_token'  => $newAccess,
            'refresh_token' => $newRaw,
            'token_type'    => 'Bearer',
            'expires_in'    => config('jwt.ttl') * 60,
        ];
    }

    // ── Logout ───────────────────────────────────────────────
    public function logout(User $user, ?string $rawToken): void
    {
        if ($rawToken) {
            RefreshToken::where('user_id', $user->id)
                        ->where('token', hash('sha256', $rawToken))
                        ->update(['is_revoked' => true]);
        }

        try { JWTAuth::invalidate(JWTAuth::getToken()); } catch (\Throwable) {}
    }

    // ── Forgot Password ──────────────────────────────────────
    public function forgotPassword(string $email): void
    {
        $user = User::where('email', $email)->first();
        if (!$user) return; // security: don't expose if email exists

        $this->generateAndSendOtp($user, 'password_reset');
    }

    // ── Reset Password ───────────────────────────────────────
    public function resetPassword(string $email, string $code, string $newPassword): void
    {
        if (!$this->verifyOtp($email, $code, 'password_reset')) {
            abort(422, 'Invalid or expired reset code.');
        }

        $user = User::where('email', $email)->firstOrFail();
        $user->update(['password' => Hash::make($newPassword)]);

        // Invalidate all sessions
        RefreshToken::where('user_id', $user->id)->update(['is_revoked' => true]);
    }

    // ── Private Helpers ──────────────────────────────────────
    private function generateAndSendOtp(User $user, string $type): void
    {
        // Invalidate previous
        Otp::where('user_id', $user->id)->where('type', $type)->where('is_used', false)
           ->update(['is_used' => true]);

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        Otp::create([
            'user_id'    => $user->id,
            'code'       => $code,
            'type'       => $type,
            'expires_at' => now()->addMinutes(10),
        ]);

        $user->notify(new \App\Notifications\OtpNotification($code, $type));
    }
}
