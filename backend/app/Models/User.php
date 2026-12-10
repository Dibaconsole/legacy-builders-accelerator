<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use App\Services\Notifier;
use App\Support\Permissions;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $first_name
 * @property string $last_name
 * @property string $email
 * @property array<int, string> $roles
 * @property string $locale
 * @property string $tz
 * @property bool $is_demo
 * @property Carbon|null $email_verified_at
 */
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasStringIds, Notifiable;

    protected $fillable = ['id', 'first_name', 'last_name', 'email', 'password', 'roles', 'locale', 'tz', 'is_demo', 'email_verified_at'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'roles' => 'array',
            'is_demo' => 'boolean',
        ];
    }

    public function fullName(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }

    public function hasRole(string $role): bool
    {
        return in_array($role, $this->roles ?? [], true);
    }

    /** @return array<int, string> */
    public function permissions(): array
    {
        return Permissions::for($this->roles ?? []);
    }

    public function hasPermission(string $permission): bool
    {
        return in_array($permission, $this->permissions(), true);
    }

    public function grantRole(string $role): void
    {
        if (! $this->hasRole($role)) {
            $this->roles = [...($this->roles ?? []), $role];
            $this->save();
        }
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'applicant_id');
    }

    public function enrollment(): HasOne
    {
        return $this->hasOne(Enrollment::class);
    }

    public function sendEmailVerificationNotification(): void
    {
        app(Notifier::class)->sendVerification($this);
    }

    public function sendPasswordResetNotification($token): void
    {
        app(Notifier::class)->sendPasswordReset($this, $token);
    }
}
