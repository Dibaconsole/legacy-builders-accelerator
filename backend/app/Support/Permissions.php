<?php

namespace App\Support;

final class Permissions
{
    /** Any of these grants access to the staff area. */
    public const STAFF = ['admissions:view_all', 'admissions:review_assigned', 'cohort:manage', 'curriculum:manage', 'users:manage'];

    /**
     * @param  array<int, string>  $roles
     * @return array<int, string>
     */
    public static function for(array $roles): array
    {
        $map = Domain::roles()['rolePermissions'];
        $set = [];
        foreach ($roles as $role) {
            foreach ($map[$role] ?? [] as $permission) {
                $set[$permission] = true;
            }
        }

        return array_keys($set);
    }

    /** @return array<int, string> */
    public static function roles(): array
    {
        return Domain::roles()['roles'];
    }
}
