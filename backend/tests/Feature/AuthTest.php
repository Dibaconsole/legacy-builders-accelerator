<?php

namespace Tests\Feature;

use App\Mail\PlatformMail;
use App\Models\OutboxMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_creates_an_unverified_applicant_and_sends_the_verification_email(): void
    {
        Mail::fake();
        $res = $this->postJson('/api/auth/register', [
            'firstName' => 'Ada', 'lastName' => 'Test', 'email' => 'ADA@example.com', 'password' => 'Password1234', 'locale' => 'fr',
        ])->assertCreated();

        $user = User::where('email', 'ada@example.com')->firstOrFail();
        $this->assertSame(['applicant'], $user->roles);
        $this->assertNull($user->email_verified_at);
        $res->assertJsonPath('state.current', $user->id);
        Mail::assertSent(PlatformMail::class, fn ($m) => $m->hasTo('ada@example.com') && str_contains($m->actionUrl, '/api/auth/email/verify/'));
        $this->assertSame('Vérifiez votre e-mail Legacy Builders', OutboxMail::firstOrFail()->subject);
    }

    public function test_register_rejects_weak_passwords_and_taken_emails(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);
        $this->postJson('/api/auth/register', ['firstName' => 'A', 'lastName' => 'B', 'email' => 'new@example.com', 'password' => 'short'])
            ->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->postJson('/api/auth/register', ['firstName' => 'A', 'lastName' => 'B', 'email' => 'taken@example.com', 'password' => 'Password1234'])
            ->assertUnprocessable()->assertJsonPath('error', 'emailTaken');
    }

    public function test_login_and_logout(): void
    {
        $user = User::factory()->create(['email' => 'me@example.com']);
        $this->postJson('/api/auth/login', ['email' => 'me@example.com', 'password' => 'wrong-password1'])
            ->assertUnauthorized()->assertJsonPath('error', 'invalid');
        $this->postJson('/api/auth/login', ['email' => 'ME@example.com', 'password' => 'Password1234'])
            ->assertOk()->assertJsonPath('state.current', $user->id);
        $this->assertAuthenticatedAs($user);
        $this->postJson('/api/auth/logout')->assertOk()->assertJsonPath('state.current', null);
        $this->assertGuest('web');
    }

    public function test_the_signed_verification_link_verifies_and_redirects_to_the_frontend(): void
    {
        Mail::fake();
        $user = User::factory()->unverified()->create(['locale' => 'fr']);
        $user->sendEmailVerificationNotification();
        $url = OutboxMail::firstOrFail()->action_url;
        $path = str_replace('http://localhost:3000', '', $url);

        $this->get($path)->assertRedirect('http://localhost:3000/fr/verify-email?status=ok');
        $this->assertNotNull($user->fresh()->email_verified_at);

        $this->get(preg_replace('/signature=\w+/', 'signature=tampered', $path))->assertForbidden();
    }

    public function test_password_reset_flow(): void
    {
        Mail::fake();
        $user = User::factory()->create(['email' => 'reset@example.com']);
        $this->postJson('/api/auth/forgot-password', ['email' => 'reset@example.com'])->assertOk();
        $this->postJson('/api/auth/forgot-password', ['email' => 'nobody@example.com'])->assertOk();

        parse_str(parse_url(OutboxMail::firstOrFail()->action_url, PHP_URL_QUERY), $query);
        $this->postJson('/api/auth/reset-password', ['token' => 'bad', 'email' => 'reset@example.com', 'password' => 'NewPassword99'])
            ->assertUnprocessable()->assertJsonPath('error', 'invalidToken');
        $this->postJson('/api/auth/reset-password', ['token' => $query['token'], 'email' => 'reset@example.com', 'password' => 'NewPassword99'])->assertOk();
        $this->postJson('/api/auth/login', ['email' => 'reset@example.com', 'password' => 'NewPassword99'])->assertOk();
    }

    public function test_profile_update(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->patchJson('/api/me', ['locale' => 'fr', 'tz' => 'Africa/Lagos'])->assertOk();
        $this->assertSame('fr', $user->fresh()->locale);
        $this->actingAs($user)->patchJson('/api/me', ['tz' => 'Mars/Base'])->assertUnprocessable();
    }
}
