<?php

namespace App\Providers;

use App\Models\User;
use App\Services\AuditLogger;
use App\Services\Notifier;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(Notifier::class);
        $this->app->singleton(AuditLogger::class);
    }

    public function boot(): void
    {
        // Platform permissions ("area:action") come from the role map shared with the frontend.
        Gate::before(function (User $user, string $ability) {
            if (str_contains($ability, ':')) {
                return $user->hasPermission($ability) ?: null;
            }

            return null;
        });

        RateLimiter::for('auth', fn (Request $r) => [
            Limit::perMinute(10)->by('auth|'.$r->ip()),
            Limit::perMinute(5)->by('auth|'.strtolower((string) $r->input('email')).'|'.$r->ip()),
        ]);
        RateLimiter::for('inquiries', fn (Request $r) => Limit::perHour(10)->by($r->ip()));
        RateLimiter::for('uploads', fn (Request $r) => Limit::perMinute(20)->by($r->user()?->id ?: $r->ip()));
        RateLimiter::for('demo', fn (Request $r) => Limit::perMinute(30)->by($r->ip()));
        RateLimiter::for('api', fn (Request $r) => Limit::perMinute(240)->by($r->user()?->id ?: $r->ip()));
    }
}
