<?php

namespace Tests\Feature;

use App\Models\Cohort;
use App\Models\Deliverable;
use App\Models\Inquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AdminAndStateTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->seedDemo();
    }

    public function test_state_is_scoped_to_the_viewer(): void
    {
        $guest = $this->getJson('/api/state')->assertOk();
        $this->assertSame([0, 1, 16], [count($guest['state']['users']), count($guest['state']['cohorts']), count($guest['state']['sprints'])]);
        $this->assertCount(10, $guest['demo']['accounts']);

        $applicant = $this->as('founder.review')->getJson('/api/state')->json('state');
        $this->assertSame(['a3'], array_column($applicant['apps'], 'id'));
        $this->assertSame([], $applicant['apps'][0]['reviews']);
        $this->assertSame([], $applicant['audit']);

        $reviewer = $this->as('reviewer')->getJson('/api/state')->json('state');
        $this->assertEqualsCanonicalizing(['a3', 'a4', 'a5'], array_column($reviewer['apps'], 'id'));

        $admin = $this->as('admin')->getJson('/api/state')->json('state');
        $this->assertCount(5, $admin['apps']);
        $this->assertCount(10, $admin['users']);
    }

    public function test_cohorts_curriculum_roles_and_inquiries(): void
    {
        $this->as('content')->postJson('/api/cohorts', ['name' => 'X', 'status' => 'PLANNING', 'country' => 'CM', 'language' => 'en'])->assertForbidden();
        $this->as('programs')->postJson('/api/cohorts', ['name' => 'Cohort 2', 'status' => 'PLANNING', 'country' => 'sn', 'language' => 'fr', 'capacity' => 20, 'start' => '2027-09-01', 'end' => '2027-12-01'])->assertCreated();
        $cohort = Cohort::where('name', 'Cohort 2')->sole();
        $this->as('programs')->patchJson("/api/cohorts/{$cohort->id}/status", ['status' => 'ADMISSIONS_OPEN'])->assertOk();

        $this->as('content')->putJson('/api/deliverables/D01', ['title' => ['en' => 'T', 'fr' => 'T'], 'instruction' => ['en' => 'I', 'fr' => 'I'], 'trStatus' => 'APPROVED'])->assertOk();
        $this->assertSame('APPROVED', Deliverable::where('code', 'D01')->sole()->tr_status);
        $this->as('content')->putJson('/api/sprints/1', ['title' => ['en' => 'W1', 'fr' => 'S1'], 'outcome' => ['en' => 'o', 'fr' => 'o'], 'trStatus' => 'BOGUS'])->assertUnprocessable();

        $this->as('programs')->postJson('/api/users/mentor/roles', ['role' => 'speaker'])->assertForbidden();
        $this->as('admin')->postJson('/api/users/mentor/roles', ['role' => 'speaker'])->assertOk();
        $this->assertTrue(User::find('mentor')->hasRole('speaker'));
        $this->as('admin')->deleteJson('/api/users/admin/roles/super_admin')->assertJsonPath('error', 'cannot_revoke_self');
        $this->as('admin')->deleteJson('/api/users/mentor/roles/speaker')->assertOk();

        $this->postJson('/api/inquiries', ['type' => 'INVESTOR', 'name' => 'Fund', 'email' => 'fund@example.com', 'message' => 'Hello', 'data' => ['ticket' => '50k']])->assertCreated();
        $this->postJson('/api/inquiries', ['type' => 'CONTACT', 'name' => 'Bot', 'email' => 'b@example.com', 'message' => 'x', 'website' => 'spam'])->assertUnprocessable();
        $inquiry = Inquiry::sole();
        $this->as('founder.draft')->patchJson("/api/inquiries/{$inquiry->id}/handled")->assertForbidden();
        $this->as('content')->patchJson("/api/inquiries/{$inquiry->id}/handled")->assertOk();
    }

    public function test_notifications_read_all(): void
    {
        $this->as('programs')->postJson('/api/applications/a2/transition', ['to' => 'UNDER_REVIEW'])->assertOk();
        $this->as('founder.submitted')->getJson('/api/state')->assertJsonPath('state.notes.0.read', false);
        $this->as('founder.submitted')->postJson('/api/notifications/read-all')->assertJsonPath('state.notes.0.read', true);
    }

    public function test_demo_view_as_and_reset(): void
    {
        $this->postJson('/api/demo/view-as', ['userId' => 'mentor'])->assertJsonPath('state.current', 'mentor');
        User::find('mentor')->update(['first_name' => 'Changed']);
        $this->postJson('/api/demo/reset')->assertOk()->assertJsonPath('state.current', null);
        $this->assertNotSame('Changed', User::find('mentor')->first_name);
        $export = $this->getJson('/api/demo/export')->assertOk()->json();
        $this->assertCount(10, $export['users']);
        $this->postJson('/api/demo/import', $export)->assertOk();
    }
}
