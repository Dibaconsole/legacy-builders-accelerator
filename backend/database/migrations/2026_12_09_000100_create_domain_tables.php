<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cohorts', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('name');
            $table->string('country', 2);
            $table->string('language', 2);
            $table->string('format', 32)->default('virtual');
            $table->unsignedInteger('capacity')->nullable();
            $table->string('status', 32)->index();
            $table->date('deadline')->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->boolean('is_demo')->default(false);
            $table->timestamps();
        });

        Schema::create('applications', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('applicant_id', 40)->index();
            $table->string('cohort_id', 40)->nullable()->index();
            $table->string('status', 32)->index();
            $table->json('responses');
            $table->timestamp('submitted_at')->nullable();
            $table->boolean('is_demo')->default(false);
            $table->timestamps();
            $table->foreign('applicant_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('cohort_id')->references('id')->on('cohorts')->nullOnDelete();
        });

        Schema::create('application_documents', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('application_id', 40)->index();
            $table->string('kind', 64);
            $table->string('url', 500)->nullable();
            $table->string('name')->nullable();
            $table->unsignedBigInteger('size')->nullable();
            $table->string('path')->nullable();
            $table->string('mime', 128)->nullable();
            $table->timestamps();
            $table->foreign('application_id')->references('id')->on('applications')->cascadeOnDelete();
        });

        Schema::create('application_events', function (Blueprint $table) {
            $table->id();
            $table->string('application_id', 40)->index();
            $table->string('from_status', 32);
            $table->string('to_status', 32);
            $table->string('actor_id', 40)->nullable();
            $table->text('note')->nullable();
            $table->timestamp('created_at')->nullable();
            $table->foreign('application_id')->references('id')->on('applications')->cascadeOnDelete();
        });

        Schema::create('admission_reviews', function (Blueprint $table) {
            $table->id();
            $table->string('application_id', 40);
            $table->string('reviewer_id', 40);
            $table->json('scores')->nullable();
            $table->decimal('weighted_score', 5, 1)->nullable();
            $table->string('recommendation', 16)->nullable();
            $table->text('comments')->nullable();
            $table->boolean('conflict')->default(false);
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
            $table->unique(['application_id', 'reviewer_id']);
            $table->foreign('application_id')->references('id')->on('applications')->cascadeOnDelete();
            $table->foreign('reviewer_id')->references('id')->on('users')->cascadeOnDelete();
        });

        Schema::create('clarifications', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('application_id', 40)->index();
            $table->text('message');
            $table->text('response')->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->timestamps();
            $table->foreign('application_id')->references('id')->on('applications')->cascadeOnDelete();
        });

        Schema::create('interviews', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('application_id', 40)->index();
            $table->timestamp('scheduled_at');
            $table->string('tz', 64)->nullable();
            $table->unsignedSmallInteger('duration')->default(45);
            $table->string('url', 500)->nullable();
            $table->string('status', 32)->default('SCHEDULED');
            $table->string('scheduled_by', 40)->nullable();
            $table->timestamps();
            $table->foreign('application_id')->references('id')->on('applications')->cascadeOnDelete();
        });

        Schema::create('sprints', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('week')->unique();
            $table->unsignedSmallInteger('phase');
            $table->json('title');
            $table->json('outcome');
            $table->string('tr_status', 16);
            $table->timestamps();
        });

        Schema::create('deliverables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sprint_id')->constrained()->cascadeOnDelete();
            $table->string('code', 16)->unique();
            $table->json('title');
            $table->json('instruction');
            $table->string('tr_status', 16);
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->string('user_id', 40)->unique();
            $table->string('cohort_id', 40)->index();
            $table->string('status', 16);
            $table->json('venture');
            $table->json('steps');
            $table->timestamps();
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('cohort_id')->references('id')->on('cohorts')->cascadeOnDelete();
        });

        Schema::create('submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
            $table->string('code', 16);
            $table->string('status', 24);
            $table->text('content');
            $table->json('links');
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
            $table->unique(['enrollment_id', 'code']);
        });

        Schema::create('submission_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('submission_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('version');
            $table->text('content');
            $table->json('links');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('submission_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('submission_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('version');
            $table->string('reviewer_id', 40)->nullable();
            $table->string('decision', 24);
            $table->text('feedback')->nullable();
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('app_notifications', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('user_id', 40)->index();
            $table->string('title');
            $table->text('body');
            $table->string('link')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
        });

        Schema::create('outbox_mails', function (Blueprint $table) {
            $table->id();
            $table->string('to');
            $table->string('subject');
            $table->text('body');
            $table->string('verify_for', 40)->nullable();
            $table->string('action_url', 1000)->nullable();
            $table->timestamp('created_at')->nullable();
            $table->index('to');
        });

        Schema::create('inquiries', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->string('type', 16);
            $table->string('name', 120);
            $table->string('email');
            $table->string('org', 160)->nullable();
            $table->text('message');
            $table->json('data')->nullable();
            $table->timestamp('handled_at')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->string('actor_id', 40)->nullable()->index();
            $table->string('action');
            $table->string('entity');
            $table->string('ip', 45)->nullable();
            $table->timestamp('created_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        foreach ([
            'audit_logs', 'inquiries', 'outbox_mails', 'app_notifications', 'submission_reviews', 'submission_versions',
            'submissions', 'enrollments', 'deliverables', 'sprints', 'interviews', 'clarifications', 'admission_reviews',
            'application_events', 'application_documents', 'applications', 'cohorts',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
