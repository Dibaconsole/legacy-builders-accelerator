<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Rules\StrongPassword;
use App\Services\AuditLogger;
use App\Services\Onboarding;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'firstName' => ['required', 'string', 'max:80'],
            'lastName' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email:rfc', 'max:255'],
            'password' => ['required', 'string', new StrongPassword],
            'locale' => ['nullable', Rule::in(['en', 'fr'])],
            'tz' => ['nullable', 'timezone:all'],
        ]);
        $email = Str::lower(trim($data['email']));
        if (User::query()->where('email', $email)->exists()) {
            throw new DomainException('emailTaken');
        }

        $user = User::create([
            'first_name' => trim($data['firstName']),
            'last_name' => trim($data['lastName']),
            'email' => $email,
            'password' => $data['password'],
            'roles' => ['applicant'],
            'locale' => $data['locale'] ?? 'en',
            'tz' => $data['tz'] ?? config('lba.default_timezone'),
        ]);
        Auth::login($user);
        $request->session()->regenerate();
        $user->sendEmailVerificationNotification();
        $this->audit('user.signup', $email);

        return $this->respond(status: 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email'], 'password' => ['required', 'string']]);
        if (! Auth::attempt(['email' => Str::lower(trim($data['email'])), 'password' => $data['password']], $request->boolean('remember'))) {
            throw new DomainException('invalid', 401);
        }
        $request->session()->regenerate();
        $this->audit('auth.signin', $request->user()->email);

        return $this->respond();
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return $this->respond();
    }

    public function resendVerification(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user->hasVerifiedEmail()) {
            $user->sendEmailVerificationNotification();
        }

        return $this->respond(['sent' => ! $user->hasVerifiedEmail()]);
    }

    /** Link from the verification email (signed, relative to the frontend proxy). */
    public function verify(Request $request, string $id, string $hash): RedirectResponse
    {
        $user = User::find($id);
        $locale = $user?->locale ?? 'en';
        $ok = $user && hash_equals(sha1($user->getEmailForVerification()), $hash);
        if ($ok && ! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
            app(AuditLogger::class)->log('user.email_verified', $user->email, $user->id);
        }
        if ($ok && $user->enrollment) {
            app(Onboarding::class)->refreshActivation($user->enrollment, $user);
        }

        return redirect()->away(config('lba.frontend_url')."/{$locale}/verify-email?status=".($ok ? 'ok' : 'invalid'));
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => ['required', 'email']]);
        // Same answer whether the account exists or not (no account enumeration).
        Password::sendResetLink(['email' => Str::lower(trim($request->string('email')))]);

        return response()->json(['ok' => true]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', new StrongPassword],
        ]);
        $status = Password::reset(
            ['email' => Str::lower(trim($data['email'])), 'password' => $data['password'], 'token' => $data['token']],
            function (User $user, string $password) {
                $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();
                event(new PasswordReset($user));
                app(AuditLogger::class)->log('auth.password_reset', $user->email, $user->id);
            },
        );
        if ($status !== Password::PASSWORD_RESET) {
            throw new DomainException('invalidToken');
        }

        return response()->json(['ok' => true]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first' => ['sometimes', 'string', 'min:1', 'max:80'],
            'last' => ['sometimes', 'string', 'min:1', 'max:80'],
            'locale' => ['sometimes', Rule::in(['en', 'fr'])],
            'tz' => ['sometimes', 'timezone:all'],
        ]);
        $user = $request->user();
        $user->fill(array_filter([
            'first_name' => isset($data['first']) ? trim($data['first']) : null,
            'last_name' => isset($data['last']) ? trim($data['last']) : null,
            'locale' => $data['locale'] ?? null,
            'tz' => $data['tz'] ?? null,
        ]))->save();

        return $this->respond();
    }
}
