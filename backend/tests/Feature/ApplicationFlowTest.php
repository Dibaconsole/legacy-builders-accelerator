<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ApplicationFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->seedDemo();
    }

    public function test_start_creates_a_prefilled_draft_once(): void
    {
        $user = User::factory()->create(['first_name' => 'Ama']);
        $this->actingAs($user)->postJson('/api/applications')->assertOk()->assertJsonPath('path', '/apply/form/contact');
        $this->actingAs($user)->postJson('/api/applications')->assertOk();
        $app = Application::where('applicant_id', $user->id)->sole();
        $this->assertSame('Ama', $app->responses['contact']['firstName']);
        $this->assertSame('c1', $app->cohort_id);
    }

    public function test_autosave_sanitises_and_reports_format_errors(): void
    {
        $res = $this->as('founder.draft')->putJson('/api/applications/a1/sections/contact', [
            'values' => ['firstName' => "  Esther\0 ", 'phone' => 'not-a-phone', 'unknown' => 'dropped'],
        ])->assertOk();
        $res->assertJsonFragment(['field' => 'phone', 'code' => 'phone']);
        $contact = Application::find('a1')->responses['contact'];
        $this->assertSame('Esther', $contact['firstName']);
        $this->assertArrayNotHasKey('unknown', $contact);
    }

    public function test_only_the_owner_can_edit_and_only_while_draft(): void
    {
        $this->as('founder.submitted')->putJson('/api/applications/a1/sections/contact', ['values' => []])->assertNotFound();
        $this->as('founder.submitted')->putJson('/api/applications/a2/sections/contact', ['values' => []])
            ->assertUnprocessable()->assertJsonPath('error', 'read_only');
    }

    public function test_incomplete_application_cannot_be_submitted(): void
    {
        $this->as('founder.draft')->postJson('/api/applications/a1/submit')
            ->assertUnprocessable()->assertJsonPath('error', 'incomplete');
    }

    public function test_unverified_applicant_cannot_submit(): void
    {
        User::find('founder.draft')->forceFill(['email_verified_at' => null])->save();
        $this->as('founder.draft')->postJson('/api/applications/a1/submit')->assertJsonPath('error', 'unverified');
    }

    public function test_complete_application_is_submitted_and_the_applicant_notified(): void
    {
        $app = Application::find('a1');
        $app->update(['responses' => Application::find('a2')->responses]);
        $res = $this->as('founder.draft')->postJson('/api/applications/a1/submit')->assertOk();
        $this->assertSame('SUBMITTED', $app->fresh()->status);
        $this->assertNotNull($app->fresh()->submitted_at);
        $res->assertJsonPath('state.notes.0.title', 'Application received');
    }

    public function test_documents_upload_link_validation_and_download_authorisation(): void
    {
        Storage::fake('local');
        $this->as('founder.draft')->post('/api/applications/a1/documents', ['kind' => 'pitch_deck', 'file' => UploadedFile::fake()->create('deck.pdf', 200)], ['Accept' => 'application/json'])->assertCreated();
        $this->as('founder.draft')->post('/api/applications/a1/documents', ['kind' => 'pitch_deck', 'file' => UploadedFile::fake()->create('virus.exe', 10)], ['Accept' => 'application/json'])->assertJsonPath('error', 'type');
        $this->as('founder.draft')->postJson('/api/applications/a1/documents', ['kind' => 'demo', 'url' => 'http://insecure.example.com'])->assertJsonPath('error', 'url');
        $this->as('founder.draft')->postJson('/api/applications/a1/documents', ['kind' => 'demo', 'url' => 'https://example.com/demo'])->assertCreated();

        $doc = Application::find('a1')->documents()->whereNotNull('path')->sole();
        Storage::disk('local')->assertExists($doc->path);
        $this->as('founder.draft')->get("/api/documents/{$doc->id}/download")->assertOk();
        $this->as('founder.submitted')->get("/api/documents/{$doc->id}/download")->assertNotFound();
        $this->as('programs')->get("/api/documents/{$doc->id}/download")->assertOk();

        $this->as('founder.draft')->deleteJson("/api/applications/a1/documents/{$doc->id}")->assertOk();
        Storage::disk('local')->assertMissing($doc->path);
    }

    public function test_withdraw(): void
    {
        $this->as('founder.submitted')->postJson('/api/applications/a2/withdraw')->assertOk();
        $this->assertSame('WITHDRAWN', Application::find('a2')->status);
        $this->as('founder.submitted')->postJson('/api/applications/a2/withdraw')->assertJsonPath('error', 'invalid_transition');
    }

    public function test_accepted_applicant_enrolls_and_becomes_founder(): void
    {
        $this->as('founder.accepted')->postJson('/api/applications/a4/enroll', ['agreement' => true, 'conduct' => true])->assertOk();
        $user = User::find('founder.accepted');
        $this->assertTrue($user->hasRole('founder'));
        $this->assertSame('ENROLLED', Application::find('a4')->status);
        $this->assertSame('ONBOARDING', $user->enrollment->status);
        $this->as('founder.accepted')->postJson('/api/applications/a4/enroll', ['agreement' => true, 'conduct' => true])->assertJsonPath('error', 'not_accepted');
    }
}
