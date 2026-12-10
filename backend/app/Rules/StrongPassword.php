<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** Same rule as the frontend: at least 10 characters, with letters and digits. */
class StrongPassword implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || mb_strlen($value) < 10 || mb_strlen($value) > 200 || ! preg_match('/[A-Za-z]/', $value) || ! preg_match('/\d/', $value)) {
            $fail('passwordRules');
        }
    }
}
