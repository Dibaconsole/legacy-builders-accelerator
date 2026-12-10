<?php

namespace Tests\Feature;

use App\Models\AdmissionReview;
use App\Models\Application;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AdmissionsTest extends TestCase
{
    use RefreshDatabase;

    private const SCORES = ['founder' => 5, 'problem' => 4, 'market' => 3, 'model' => 4, 'africa' => 5, 'commitment' => 4];

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->seedDemo();
    }

    public function test_reviewers_cannot_move_statuses_and_applicants_cannot_review(): void
    {
        $this->as('reviewer')->postJson('/api/applications/a2/transition', ['to' => 'UNDER_REVIEW'])->assertForbidden();
        $this->as('founder.draft')->postJson('/api/applications/a2/reviews', ['scores' => self::SCORES, 'recommendation' => 'YES'])->assertForbidden();
    }

    public function test_full_admissions_flow(): void
    {
        $this->as('programs')->postJson('/api/applications/a2/transition', ['to' => 'UNDER_REVIEW', 'note' => 'Looks good'])->assertOk();
        $this->as('programs')->postJson('/api/applications/a2/reviewers', ['reviewerId' => 'reviewer'])->assertOk();
        $this->as('programs')->postJson('/api/applications/a2/reviewers', ['reviewerId' => 'founder.draft'])->assertJsonPath('error', 'not_a_reviewer');

        $this->as('programs')->postJson('/api/applications/a2/transition', ['to' => 'DECISION_PENDING'])->assertOk();
        $this->as('programs')->postJson('/api/applications/a2/transition', ['to' => 'ACCEPTED'])->assertJsonPath('error', 'needs_reviews');

        $this->as('reviewer')->postJson('/api/applications/a2/reviews', ['scores' => ['founder' => 9], 'recommendation' => 'YES'])->assertJsonPath('error', 'invalid');
        $this->as('reviewer')->postJson('/api/applications/a2/reviews', ['scores' => self::SCORES, 'recommendation' => 'YES', 'comments' => 'Strong'])->assertOk();
        $this->assertSame(80.0, AdmissionReview::where('application_id', 'a2')->sole()->weighted_score);

        $res = $this->as('programs')->postJson('/api/applications/a2/transition', ['to' => 'ACCEPTED'])->assertOk();
        $this->assertSame('ACCEPTED', Application::find('a2')->status);
        $this->assertSame(['SUBMITTED', 'UNDER_REVIEW', 'DECISION_PENDING', 'ACCEPTED'], Application::find('a2')->events->pluck('to_status')->all());

        $this->as('founder.submitted')->getJson('/api/state')
            ->assertJsonPath('state.notes.0.title', 'Vous êtes admis(e) à Legacy Builders Accelerator')
            ->assertJsonPath('state.apps.0.reviews', []);
    }

    public function test_invalid_transition_is_refused(): void
    {
        $this->as('programs')->postJson('/api/applications/a2/transition', ['to' => 'ENROLLED'])->assertForbidden();
    }

    public function test_conflict_of_interest_does_not_count_as_a_review(): void
    {
        $this->as('reviewer')->postJson('/api/applications/a3/reviews', ['conflict' => true, 'comments' => 'I know the founder'])->assertOk();
        $this->as('programs')->postJson('/api/applications/a3/transition', ['to' => 'DECISION_PENDING'])->assertOk();
        $this->as('programs')->postJson('/api/applications/a3/transition', ['to' => 'DECLINED'])->assertJsonPath('error', 'needs_reviews');
    }

    public function test_clarification_round_trip_and_interview(): void
    {
        $this->as('programs')->postJson('/api/applications/a3/clarifications', ['message' => 'What is your CAC?'])->assertOk();
        $clar = Application::find('a3')->clarifications()->sole();
        $this->as('founder.review')->postJson("/api/applications/a3/clarifications/{$clar->id}/answer", ['response' => '12 USD'])->assertOk();
        $this->assertSame('12 USD', $clar->fresh()->response);

        $this->as('programs')->postJson('/api/applications/a3/interviews', ['when' => '2027-01-10T09:00:00Z', 'duration' => 30, 'url' => 'https://meet.example.com/x'])->assertOk();
        $this->assertSame('INTERVIEW', Application::find('a3')->status);
        $this->as('programs')->postJson('/api/applications/a3/interviews', ['when' => 'tomorrow-ish', 'url' => 'http://insecure'])->assertUnprocessable();
    }
}
