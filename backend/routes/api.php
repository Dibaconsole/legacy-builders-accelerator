<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AdmissionsController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DemoController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProgramController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\StateController;
use Illuminate\Support\Facades\Route;

/*
| JSON API consumed by the Next.js frontend (same-origin through its /api rewrite).
| Authentication: Sanctum SPA session cookies + XSRF token.
| Every mutation answers `{ state, ... }` with the refreshed, permission-scoped platform state.
*/

Route::get('/state', StateController::class);

Route::post('/inquiries', [PublicController::class, 'submitInquiry'])->middleware('throttle:inquiries');

Route::prefix('auth')->group(function () {
    Route::middleware('throttle:auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    });
    Route::get('/email/verify/{id}/{hash}', [AuthController::class, 'verify'])
        ->middleware(['signed:relative', 'throttle:6,1'])
        ->name('verification.verify');
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/email/resend', [AuthController::class, 'resendVerification'])->middleware('throttle:3,1');
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::patch('/me', [AuthController::class, 'updateProfile']);
    Route::post('/notifications/read-all', [NotificationController::class, 'readAll']);

    // Applicant
    Route::middleware('can:application:own')->group(function () {
        Route::post('/applications', [ApplicationController::class, 'start']);
        Route::put('/applications/{application}/sections/{section}', [ApplicationController::class, 'saveSection']);
        Route::post('/applications/{application}/documents', [ApplicationController::class, 'addDocument'])->middleware('throttle:uploads');
        Route::delete('/applications/{application}/documents/{document}', [ApplicationController::class, 'removeDocument']);
        Route::post('/applications/{application}/submit', [ApplicationController::class, 'submit']);
        Route::post('/applications/{application}/withdraw', [ApplicationController::class, 'withdraw']);
        Route::post('/applications/{application}/clarifications/{clarification}/answer', [ApplicationController::class, 'answerClarification']);
        Route::post('/applications/{application}/enroll', [ApplicationController::class, 'enroll']);
    });
    Route::get('/documents/{document}/download', [ApplicationController::class, 'download']);

    // Admissions team
    Route::post('/applications/{application}/transition', [AdmissionsController::class, 'transition'])
        ->middleware('can:admissions:view_all');
    Route::post('/applications/{application}/reviewers', [AdmissionsController::class, 'assignReviewer'])->middleware('can:admissions:assign');
    Route::post('/applications/{application}/reviews', [AdmissionsController::class, 'submitReview'])->middleware('can:admissions:review_assigned');
    Route::post('/applications/{application}/clarifications', [AdmissionsController::class, 'requestClarification'])->middleware('can:admissions:clarify');
    Route::post('/applications/{application}/interviews', [AdmissionsController::class, 'scheduleInterview'])->middleware('can:admissions:interview');

    // Founder workspace
    Route::post('/onboarding/{step}', [ProgramController::class, 'completeOnboardingStep'])->middleware('can:founder:workspace');
    Route::put('/submissions/{code}', [ProgramController::class, 'saveSubmission'])->middleware('can:founder:workspace');

    // Mentors
    Route::post('/founders/{founderId}/submissions/{code}/review', [ProgramController::class, 'reviewSubmission'])->middleware('can:submissions:review');

    // Administration
    Route::middleware('can:cohort:manage')->group(function () {
        Route::post('/cohorts', [AdminController::class, 'createCohort']);
        Route::patch('/cohorts/{cohort}/status', [AdminController::class, 'changeCohortStatus']);
    });
    Route::middleware('can:curriculum:manage')->group(function () {
        Route::put('/sprints/{week}', [AdminController::class, 'updateSprint'])->whereNumber('week');
        Route::put('/deliverables/{code}', [AdminController::class, 'updateDeliverable']);
    });
    Route::middleware('can:users:manage')->group(function () {
        Route::post('/users/{user}/roles', [AdminController::class, 'grantRole']);
        Route::delete('/users/{user}/roles/{role}', [AdminController::class, 'revokeRole']);
    });
    Route::patch('/inquiries/{inquiry}/handled', [AdminController::class, 'markInquiryHandled'])->middleware('can:inquiries:view');
});

if (config('lba.demo_mode')) {
    Route::prefix('demo')->middleware('throttle:demo')->group(function () {
        Route::post('/view-as', [DemoController::class, 'viewAs']);
        Route::post('/reset', [DemoController::class, 'reset']);
        Route::get('/export', [DemoController::class, 'export']);
        Route::post('/import', [DemoController::class, 'import']);
    });
}
