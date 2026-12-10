<?php

namespace Database\Seeders;

use App\Models\Deliverable;
use App\Models\Sprint;
use App\Models\User;
use App\Services\SnapshotImporter;
use App\Support\Domain;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Demo mode (DEMO_MODE=true): the fictional dataset shared with the frontend.
     * Otherwise: the curriculum baseline and one super admin (ADMIN_EMAIL / ADMIN_PASSWORD).
     */
    public function run(): void
    {
        if (config('lba.demo_mode')) {
            app(SnapshotImporter::class)->import(Domain::seed());
            $this->command?->info('Demo dataset loaded. Password for every demo account: '.config('lba.demo_password'));

            return;
        }

        foreach (Domain::curriculum() as $sp) {
            $sprint = Sprint::updateOrCreate(['week' => $sp['week']], ['phase' => $sp['phase'], 'title' => $sp['title'], 'outcome' => $sp['outcome'], 'tr_status' => $sp['trStatus']]);
            foreach ($sp['dels'] as $pos => $d) {
                Deliverable::updateOrCreate(['code' => $d['code']], ['sprint_id' => $sprint->id, 'title' => $d['title'], 'instruction' => $d['instruction'], 'tr_status' => $d['trStatus'], 'position' => $pos]);
            }
        }

        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');
        if ($email && $password) {
            User::updateOrCreate(['email' => strtolower($email)], [
                'first_name' => 'Platform',
                'last_name' => 'Admin',
                'password' => $password,
                'roles' => ['super_admin'],
                'locale' => 'en',
                'tz' => config('lba.default_timezone'),
                'email_verified_at' => now(),
            ]);
            $this->command?->info("Super admin ready: {$email}");
        }
    }
}
