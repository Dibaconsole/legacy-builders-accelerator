<?php

namespace Tests\Feature;

use App\Models\Enrollment;
use App\Models\Submission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ProgramTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->seedDemo();
    }

    public function test_onboarding_validates_steps_and_activates_the_workspace(): void
    {
        $this->as('founder.accepted')->postJson('/api/applications/a4/enroll', ['agreement' => true, 'conduct' => true])->assertOk();
        $this->as('founder.accepted')->postJson('/api/onboarding/goals', ['data' => ['goal1' => 'x']])->assertJsonPath('error', 'required');

        $steps = [
            'profile' => ['firstName' => 'Grace', 'lastName' => 'Demo', 'bio' => 'Bio'],
            'company' => ['name' => 'NewCo', 'industry' => 'agriculture', 'stage' => 'idea'],
            'preferences' => ['lang' => 'fr', 'tz' => 'Africa/Lagos'],
            'goals' => ['goal1' => 'a', 'goal2' => 'b', 'goal3' => 'c'],
            'baseline' => array_combine(array_map(fn ($i) => "a{$i}", range(0, 7)), array_fill(0, 8, '3')),
        ];
        foreach ($steps as $step => $data) {
            $this->as('founder.accepted')->postJson("/api/onboarding/{$step}", ['data' => $data])->assertOk();
        }
        $this->assertSame('ONBOARDING', Enrollment::where('user_id', 'founder.accepted')->sole()->status);
        $this->as('founder.accepted')->postJson('/api/onboarding/orientation', ['data' => ['ack' => 'yes']])->assertOk();

        $enrollment = Enrollment::where('user_id', 'founder.accepted')->sole();
        $this->assertSame('ACTIVE', $enrollment->status);
        $this->assertSame('NewCo', $enrollment->venture['name']);
        $user = User::find('founder.accepted');
        $this->assertSame(['Grace', 'fr', 'Africa/Lagos'], [$user->first_name, $user->locale, $user->tz]);
    }

    public function test_submission_lifecycle_with_mentor_review(): void
    {
        $code = 'D08';
        $this->as('founder.enrolled')->putJson("/api/submissions/{$code}", ['content' => '', 'intent' => 'submit'])->assertJsonPath('error', 'evidenceRequired');
        $this->as('founder.enrolled')->putJson("/api/submissions/{$code}", ['content' => 'Draft', 'intent' => 'draft'])->assertJsonPath('result', 'draftSaved');
        $this->as('founder.enrolled')->putJson("/api/submissions/{$code}", ['content' => 'Final', 'links' => "https://drive.example.com/a\nnot-a-link", 'intent' => 'submit'])
            ->assertJsonPath('result', 'submitted');
        $sub = Submission::where('code', $code)->sole();
        $this->assertSame(['SUBMITTED', ['https://drive.example.com/a']], [$sub->status, $sub->links]);
        $this->as('founder.enrolled')->putJson("/api/submissions/{$code}", ['content' => 'Edit', 'intent' => 'draft'])->assertJsonPath('error', 'readOnlyNote');

        $this->as('mentor')->postJson("/api/founders/founder.enrolled/submissions/{$code}/review", ['decision' => 'REVISION_REQUIRED', 'feedback' => ''])->assertJsonPath('error', 'feedback_required');
        $this->as('mentor')->postJson("/api/founders/founder.enrolled/submissions/{$code}/review", ['decision' => 'REVISION_REQUIRED', 'feedback' => 'Add numbers'])->assertOk();
        $this->as('founder.enrolled')->putJson("/api/submissions/{$code}", ['content' => 'Final v2', 'intent' => 'submit'])->assertOk();
        $this->assertSame('RESUBMITTED', $sub->fresh()->status);
        $this->as('mentor')->postJson("/api/founders/founder.enrolled/submissions/{$code}/review", ['decision' => 'APPROVED'])->assertOk();

        $this->assertSame('APPROVED', $sub->fresh()->status);
        $this->assertSame(2, $sub->versions()->count());
        $this->as('founder.enrolled')->getJson('/api/state')->assertJsonPath("state.enrollments.0.subs.{$code}.status", 'APPROVED');
    }

    public function test_mentor_cannot_approve_own_work_and_non_founders_cannot_submit(): void
    {
        User::find('founder.enrolled')->grantRole('mentor');
        $this->as('founder.enrolled')->putJson('/api/submissions/D08', ['content' => 'x', 'intent' => 'submit'])->assertOk();
        $this->as('founder.enrolled')->postJson('/api/founders/founder.enrolled/submissions/D08/review', ['decision' => 'APPROVED'])->assertJsonPath('error', 'self_approval');
        $this->as('founder.draft')->putJson('/api/submissions/D08', ['content' => 'x', 'intent' => 'submit'])->assertForbidden();
    }
}
