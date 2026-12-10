<?php

namespace App\Services;

use App\Mail\PlatformMail;
use App\Models\AppNotification;
use App\Models\OutboxMail;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\URL;
use Throwable;

/**
 * In-app notifications + transactional emails in the recipient's language.
 * Every email is also copied to the outbox table (outbox page, audit of what was sent).
 */
class Notifier
{
    /**
     * @param  array{en: string, fr: string}  $title
     * @param  array{en: string, fr: string}  $body
     * @param  string|null  $link  locale-less frontend path, e.g. "/apply/status"
     */
    public function notify(User|string|null $user, array $title, array $body, ?string $link = null): void
    {
        $user = is_string($user) ? User::find($user) : $user;
        if (! $user) {
            return;
        }
        $lang = $user->locale === 'fr' ? 'fr' : 'en';
        AppNotification::create([
            'user_id' => $user->id,
            'title' => $title[$lang],
            'body' => $body[$lang],
            'link' => $link,
        ]);
        $this->mail($user, $title[$lang], $body[$lang], $link ? $this->frontendUrl($lang, $link) : null);
    }

    public function sendVerification(User $user): void
    {
        $fr = $user->locale === 'fr';
        $path = URL::temporarySignedRoute(
            'verification.verify',
            now()->addHours(48),
            ['id' => $user->id, 'hash' => sha1($user->getEmailForVerification())],
            absolute: false,
        );
        $this->mail(
            $user,
            $fr ? 'Vérifiez votre e-mail Legacy Builders' : 'Verify your Legacy Builders email',
            $fr
                ? 'Bienvenue chez Legacy Builders Accelerator. Cliquez ci-dessous pour vérifier votre adresse e-mail.'
                : 'Welcome to Legacy Builders Accelerator. Click below to verify your email address.',
            config('lba.frontend_url').$path,
            $fr ? 'Vérifier mon e-mail' : 'Verify my email',
            verifyFor: $user->id,
        );
    }

    public function sendPasswordReset(User $user, string $token): void
    {
        $fr = $user->locale === 'fr';
        $lang = $fr ? 'fr' : 'en';
        $url = $this->frontendUrl($lang, '/reset-password?'.http_build_query(['token' => $token, 'email' => $user->email]));
        $this->mail(
            $user,
            $fr ? 'Réinitialisation de votre mot de passe' : 'Reset your password',
            $fr
                ? 'Vous avez demandé à réinitialiser votre mot de passe. Ce lien expire dans 60 minutes. Ignorez cet e-mail si vous n\'êtes pas à l\'origine de la demande.'
                : 'You asked to reset your password. This link expires in 60 minutes. Ignore this email if you did not request it.',
            $url,
            $fr ? 'Choisir un nouveau mot de passe' : 'Choose a new password',
        );
    }

    public function frontendUrl(string $lang, string $path): string
    {
        return config('lba.frontend_url')."/{$lang}{$path}";
    }

    private function mail(User $user, string $subject, string $body, ?string $url = null, ?string $label = null, ?string $verifyFor = null): void
    {
        OutboxMail::create([
            'to' => $user->email,
            'subject' => $subject,
            'body' => $body,
            'verify_for' => $verifyFor,
            'action_url' => $url,
            'created_at' => now(),
        ]);

        try {
            $mail = new PlatformMail($subject, $body, $url, $label, $user->locale === 'fr' ? 'fr' : 'en');
            $pending = Mail::to($user->email, $user->fullName());
            config('lba.queue_mail') ? $pending->queue($mail) : $pending->send($mail);
        } catch (Throwable $e) {
            // Delivery problems must never break the business action; the outbox keeps a copy.
            Log::error('Mail delivery failed', ['to' => $user->email, 'error' => $e->getMessage()]);
        }
    }
}
