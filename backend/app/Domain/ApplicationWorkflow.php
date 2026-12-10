<?php

namespace App\Domain;

use App\Support\Domain;

/** Status workflow and admissions scoring (port of services/application.service.ts). */
final class ApplicationWorkflow
{
    public const TRANSITIONS = [
        'DRAFT' => ['SUBMITTED', 'WITHDRAWN'],
        'SUBMITTED' => ['UNDER_REVIEW', 'WITHDRAWN'],
        'UNDER_REVIEW' => ['INTERVIEW', 'DECISION_PENDING', 'WITHDRAWN'],
        'INTERVIEW' => ['DECISION_PENDING', 'WITHDRAWN'],
        'DECISION_PENDING' => ['ACCEPTED', 'WAITLISTED', 'DECLINED', 'INTERVIEW', 'WITHDRAWN'],
        'WAITLISTED' => ['ACCEPTED', 'DECLINED', 'WITHDRAWN'],
        'ACCEPTED' => ['ENROLLED', 'WITHDRAWN'],
        'DECLINED' => [],
        'ENROLLED' => [],
        'WITHDRAWN' => [],
    ];

    public const DECISIONS = ['ACCEPTED', 'WAITLISTED', 'DECLINED'];

    public const RECOMMENDATIONS = ['STRONG_YES', 'YES', 'MAYBE', 'NO'];

    public static function statuses(): array
    {
        return array_keys(self::TRANSITIONS);
    }

    public static function canTransition(string $from, string $to): bool
    {
        return in_array($to, self::TRANSITIONS[$from] ?? [], true);
    }

    /** @return true|string true, or a refusal reason */
    public static function checkTransition(string $from, string $to, int $completedReviews, int $minReviews, bool $canDecide, bool $canManage): true|string
    {
        if (! self::canTransition($from, $to)) {
            return 'invalid_transition';
        }
        if ($to === 'ENROLLED' || $to === 'SUBMITTED') {
            return 'applicant_only';
        }
        if (in_array($to, self::DECISIONS, true)) {
            if (! $canDecide) {
                return 'forbidden';
            }
            if ($completedReviews < $minReviews) {
                return 'needs_reviews';
            }
        } elseif (! $canManage) {
            return 'forbidden';
        }

        return true;
    }

    /**
     * Weighted rubric score out of 100, null if any score is not an integer 1–5.
     *
     * @param  array<string, mixed>  $scores
     */
    public static function weightedScore(array $scores): ?float
    {
        $total = 0.0;
        foreach (Domain::rubric() as $criterion) {
            $n = $scores[$criterion['key']] ?? null;
            if (! is_numeric($n) || (int) $n != $n || $n < 1 || $n > 5) {
                return null;
            }
            $total += (((int) $n - 1) / 4) * $criterion['weight'];
        }

        return round($total, 1);
    }
}
