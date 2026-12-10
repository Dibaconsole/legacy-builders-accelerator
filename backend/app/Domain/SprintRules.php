<?php

namespace App\Domain;

/** Deliverable submission rules (port of services/sprint.service.ts). */
final class SprintRules
{
    public const EDITABLE = ['NOT_STARTED', 'IN_PROGRESS', 'REVISION_REQUIRED'];

    public const AWAITING_REVIEW = ['SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED'];

    public const DECISIONS = ['APPROVED', 'REVISION_REQUIRED', 'UNDER_REVIEW'];

    public static function isEditable(string $status): bool
    {
        return in_array($status, self::EDITABLE, true);
    }

    public static function submitStatusFor(string $status): ?string
    {
        return match ($status) {
            'NOT_STARTED', 'IN_PROGRESS' => 'SUBMITTED',
            'REVISION_REQUIRED' => 'RESUBMITTED',
            default => null,
        };
    }

    public static function draftStatusFor(string $status): string
    {
        return $status === 'NOT_STARTED' ? 'IN_PROGRESS' : $status;
    }

    public static function checkReview(string $status, ?string $reviewerId, string $submitterId, string $decision, string $feedback): true|string
    {
        if ($reviewerId === $submitterId) {
            return 'self_approval';
        }
        if (! in_array($status, self::AWAITING_REVIEW, true)) {
            return 'not_reviewable';
        }
        if ($decision === 'UNDER_REVIEW' && $status === 'UNDER_REVIEW') {
            return 'not_reviewable';
        }
        if ($decision === 'REVISION_REQUIRED' && mb_strlen(trim($feedback)) < 3) {
            return 'feedback_required';
        }

        return true;
    }

    /** Up to 10 secure links from free text. @return string[] */
    public static function parseEvidenceLinks(string $text): array
    {
        $links = array_filter(
            preg_split('/\s+/', $text) ?: [],
            fn ($s) => (bool) preg_match('/^https:\/\/[^\s]+\.[^\s]+$/i', $s) && strlen($s) <= 500,
        );

        return array_slice(array_values($links), 0, 10);
    }
}
