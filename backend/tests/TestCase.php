<?php

namespace Tests;

use App\Models\User;
use App\Services\SnapshotImporter;
use App\Support\Domain;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        // Requests come from the SPA origin, so Sanctum starts the session (as in the browser).
        $this->withHeader('Origin', 'http://localhost:3000')->withHeader('Referer', 'http://localhost:3000/');
    }

    /** Load the demo dataset shared with the frontend. */
    protected function seedDemo(): void
    {
        app(SnapshotImporter::class)->import(Domain::seed());
    }

    protected function as(string $userId): static
    {
        // Guards cache the resolved user: forget them so each call really switches identity.
        $this->app['auth']->forgetGuards();

        return $this->actingAs(User::findOrFail($userId), 'web');
    }
}
