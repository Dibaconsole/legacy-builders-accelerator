<?php

namespace App\Services;

use App\Models\Enrollment;
use App\Models\User;
use App\Support\Domain;

class Onboarding
{
    /** Required fields per self-service step (same as OnboardingStepForm). */
    public const REQUIRED = [
        'profile' => ['firstName', 'lastName', 'bio'],
        'company' => ['name'],
        'preferences' => [],
        'goals' => ['goal1', 'goal2', 'goal3'],
        'baseline' => ['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7'],
        'cofounders' => [],
        'orientation' => ['ack'],
    ];

    /** Values recorded with each step. */
    public const KEYS = [
        'profile' => ['firstName', 'lastName', 'bio'],
        'company' => ['name', 'industry', 'stage'],
        'preferences' => ['lang', 'tz'],
        'goals' => ['goal1', 'goal2', 'goal3'],
        'baseline' => ['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7'],
        'cofounders' => ['emails'],
        'orientation' => ['ack'],
    ];

    /** Activate the workspace once every required step is done (email verification counts when verified). */
    public function refreshActivation(Enrollment $enrollment, User $user): void
    {
        if ($enrollment->status !== 'ONBOARDING') {
            return;
        }
        $steps = $enrollment->steps ?? [];
        foreach (Domain::onboarding()['required'] as $step) {
            $done = ! empty($steps[$step]['done']) || ($step === 'verify_email' && $user->hasVerifiedEmail());
            if (! $done) {
                return;
            }
        }
        $enrollment->status = 'ACTIVE';
        $enrollment->save();
    }
}
