<?php

return [
    /** Public URL of the Next.js frontend (links in emails, redirects). */
    'frontend_url' => rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/'),

    /** Demo features: seeded accounts list, "view as", reset / import / export. Never enable in production. */
    'demo_mode' => (bool) env('DEMO_MODE', false),
    'demo_password' => env('DEMO_PASSWORD', 'DemoFounder2026'),

    /** Completed (non-conflicted) reviews required before an admission decision. */
    'min_reviews' => (int) env('ADMISSIONS_MIN_REVIEWS', 1),

    'uploads' => [
        'disk' => env('UPLOADS_DISK', 'local'),
        'max_kb' => 10 * 1024,
        'extensions' => ['pdf', 'docx', 'pptx', 'xlsx', 'png', 'jpg', 'jpeg'],
    ],

    /** Send emails through the queue (run `php artisan queue:work`). */
    'queue_mail' => (bool) env('MAIL_QUEUE', false),

    'default_timezone' => 'Africa/Douala',
];
