<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private AuthService $auth) {}

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'                  => 'required|string|min:2|max:100',
            'email'                 => 'required|email:rfc|unique:users,email|max:255',
            'password'              => [
                'required','string','min:8','max:128','confirmed',
                'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/',
            ],
        ], [
            'password.regex' => 'Password must include uppercase, lowercase, number, and special character.',
        ]);

        $user = $this->auth->register($data);

        return response()->json([
            'message' => 'Registration successful. Check your email for the verification code.',
            'email'   => $user->email,
        ], 201);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email|exists:users,email',
            'code'  => 'required|digits:6',
            'type'  => 'sometimes|in:email_verification,password_reset',
        ]);

        $verified = $this->auth->verifyOtp($data['email'], $data['code'], $data['type'] ?? 'email_verification');

        if (!$verified) {
            return response()->json(['message' => 'Invalid or expired OTP.'], 422);
        }

        return response()->json(['message' => 'Verified successfully.']);
    }

    public function resendOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => 'required|email|exists:users,email',
            'type'  => 'sometimes|in:email_verification,password_reset',
        ]);

        $this->auth->resendOtp($data['email'], $data['type'] ?? 'email_verification');

        return response()->json(['message' => 'OTP sent successfully.']);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'    => 'required|email|max:255',
            'password' => 'required|string|max:128',
        ]);

        $result = $this->auth->login(
            $data['email'],
            $data['password'],
            $request->header('User-Agent', 'unknown'),
            $request->ip()
        );

        return response()->json($result);
    }

    public function refreshToken(Request $request): JsonResponse
    {
        $data = $request->validate(['refresh_token' => 'required|string']);
        return response()->json($this->auth->refreshAccessToken($data['refresh_token']));
    }

    public function logout(Request $request): JsonResponse
    {
        $this->auth->logout(auth()->user(), $request->input('refresh_token'));
        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => 'required|email|max:255']);
        $this->auth->forgotPassword($request->email);
        return response()->json(['message' => 'If this email exists, a reset code has been sent.']);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'     => 'required|email|exists:users,email',
            'code'      => 'required|digits:6',
            'password'  => [
                'required','string','min:8','max:128','confirmed',
                'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/',
            ],
        ]);

        $this->auth->resetPassword($data['email'], $data['code'], $data['password']);

        return response()->json(['message' => 'Password reset successfully. Please log in again.']);
    }

    public function me(): JsonResponse
    {
        return response()->json(['user' => auth()->user()]);
    }
}
