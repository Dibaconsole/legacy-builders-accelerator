<?php

namespace App\Support;

/**
 * Shared domain definitions exported from the frontend (npm run export:backend-data):
 * application form, admissions rubric, onboarding steps, curriculum baseline, roles.
 */
final class Domain
{
    /** @var array<string, mixed> */
    private static array $cache = [];

    /** @return mixed */
    public static function load(string $name)
    {
        return self::$cache[$name] ??= json_decode(
            (string) file_get_contents(resource_path("data/{$name}.json")),
            true,
            flags: JSON_THROW_ON_ERROR,
        );
    }

    /** @return array<int, array<string, mixed>> */
    public static function formSections(): array
    {
        return self::load('application-form');
    }

    /** @return array<string, mixed>|null */
    public static function section(string $key): ?array
    {
        foreach (self::formSections() as $section) {
            if ($section['key'] === $key) {
                return $section;
            }
        }

        return null;
    }

    /** @return array<int, array{key: string, weight: int}> */
    public static function rubric(): array
    {
        return self::load('admissions-rubric');
    }

    /** @return array{steps: string[], required: string[], selfService: string[]} */
    public static function onboarding(): array
    {
        return self::load('onboarding');
    }

    /** @return array{roles: string[], permissions: string[], rolePermissions: array<string, string[]>} */
    public static function roles(): array
    {
        return self::load('roles');
    }

    /** @return array<int, array<string, mixed>> */
    public static function curriculum(): array
    {
        return self::load('curriculum');
    }

    /** @return array<string, mixed> */
    public static function seed(): array
    {
        return self::load('seed');
    }
}
