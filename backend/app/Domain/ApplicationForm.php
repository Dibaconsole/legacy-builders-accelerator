<?php

namespace App\Domain;

use App\Exceptions\DomainException;
use App\Support\Domain;

/** Server-side port of services/application.service.ts (sanitising, validation, progress). */
final class ApplicationForm
{
    private const EMAIL_RE = '/^[^\s@]+@[^\s@]+\.[^\s@]+$/u';

    private const PHONE_RE = '/^\+?[0-9 ()\-]{6,30}$/';

    private const URL_RE = '/^https?:\/\/[^\s]+\.[^\s]+/i';

    public const MAX_REPEATER_ROWS = 10;

    /** @param array<string, mixed> $values */
    public static function isFieldVisible(array $field, array $values): bool
    {
        if (empty($field['showIf'])) {
            return true;
        }

        return in_array((string) ($values[$field['showIf']['field']] ?? ''), $field['showIf']['in'], true);
    }

    public static function normalizeValue(array $field, mixed $value): mixed
    {
        if ($value === null) {
            return null;
        }
        switch ($field['type']) {
            case 'checkbox':
                return $value === true || $value === 'true' || $value === 'on' || $value === 1 || $value === '1';
            case 'repeater':
                if (! is_array($value) || ! array_is_list($value)) {
                    return [];
                }
                $rows = [];
                foreach (array_slice($value, 0, self::MAX_REPEATER_ROWS) as $row) {
                    $clean = [];
                    foreach ($field['fields'] ?? [] as $sub) {
                        $v = self::normalizeValue($sub, is_array($row) ? ($row[$sub['name']] ?? null) : null);
                        if ($v !== null && $v !== '') {
                            $clean[$sub['name']] = $v;
                        }
                    }
                    $rows[] = (object) $clean;
                }

                return $rows;
            default:
                if (is_array($value) || is_object($value)) {
                    return null;
                }
                if (is_bool($value)) {
                    $value = $value ? 'true' : 'false';
                }
                $text = trim(str_replace("\0", '', (string) $value));

                return mb_substr($text, 0, $field['max'] ?? 5000);
        }
    }

    /**
     * @param  array<string, mixed>  $raw
     * @return array<string, mixed>
     */
    public static function sanitizeSection(string $key, array $raw): array
    {
        $section = Domain::section($key) ?? throw new DomainException('unknown_section', 404);
        $out = [];
        foreach ($section['fields'] as $field) {
            $v = self::normalizeValue($field, $raw[$field['name']] ?? null);
            if ($v !== null && $v !== '') {
                $out[$field['name']] = $v;
            }
            $na = $raw[$field['name'].'__na'] ?? null;
            if (! empty($field['allowUnknown']) && ($na === true || $na === 'true')) {
                $out[$field['name'].'__na'] = true;
            }
        }

        return $out;
    }

    public static function isMissing(array $field, mixed $value, array $values): bool
    {
        if (! empty($field['allowUnknown']) && ($values[$field['name'].'__na'] ?? null) === true) {
            return false;
        }
        if ($field['type'] === 'checkbox') {
            return $value !== true;
        }
        if ($field['type'] === 'repeater') {
            return ! is_array($value) || count($value) === 0;
        }

        return $value === null || trim(is_scalar($value) ? (string) $value : '') === '';
    }

    public static function formatError(array $field, mixed $value): ?string
    {
        if ($value === null || $value === '' || is_array($value) || is_object($value)) {
            return null;
        }
        $s = is_bool($value) ? ($value ? 'true' : 'false') : (string) $value;

        return match (true) {
            $field['type'] === 'email' && ! preg_match(self::EMAIL_RE, $s) => 'email',
            $field['type'] === 'url' && ! preg_match(self::URL_RE, $s) => 'url',
            $field['type'] === 'tel' && ! preg_match(self::PHONE_RE, $s) => 'phone',
            $field['type'] === 'number' && (! is_numeric($s) || (float) $s < 0) => 'number',
            isset($field['max']) && mb_strlen($s) > $field['max'] => 'max',
            default => null,
        };
    }

    /**
     * @param  array<string, mixed>  $values
     * @return array<int, array{section: string, field: string, code: string}>
     */
    public static function validateSection(array $section, array $values, bool $strict): array
    {
        $errors = [];
        foreach ($section['fields'] as $field) {
            if (! self::isFieldVisible($field, $values)) {
                continue;
            }
            $value = $values[$field['name']] ?? null;
            if ($strict && ! empty($field['required']) && self::isMissing($field, $value, $values)) {
                $errors[] = ['section' => $section['key'], 'field' => $field['name'], 'code' => 'required'];

                continue;
            }
            if ($field['type'] === 'repeater' && is_array($value)) {
                foreach ($value as $index => $row) {
                    $row = (array) $row;
                    foreach ($field['fields'] ?? [] as $sub) {
                        $subValue = $row[$sub['name']] ?? null;
                        $path = "{$field['name']}.{$index}.{$sub['name']}";
                        if ($strict && ! empty($sub['required']) && self::isMissing($sub, $subValue, $row)) {
                            $errors[] = ['section' => $section['key'], 'field' => $path, 'code' => 'required'];
                        }
                        if ($code = self::formatError($sub, $subValue)) {
                            $errors[] = ['section' => $section['key'], 'field' => $path, 'code' => $code];
                        }
                    }
                }

                continue;
            }
            if ($code = self::formatError($field, $value)) {
                $errors[] = ['section' => $section['key'], 'field' => $field['name'], 'code' => $code];
            }
        }

        return $errors;
    }

    /**
     * All blocking errors across the application.
     *
     * @param  array<string, array<string, mixed>>  $responses
     */
    public static function validateApplication(array $responses): array
    {
        $errors = [];
        foreach (Domain::formSections() as $section) {
            $values = self::decode($responses[$section['key']] ?? []);
            array_push($errors, ...self::validateSection($section, $values, true));
        }

        return $errors;
    }

    /** JSON round-trip turns repeater rows into arrays: keep them comparable. */
    private static function decode(mixed $values): array
    {
        return is_array($values) ? $values : (array) $values;
    }
}
