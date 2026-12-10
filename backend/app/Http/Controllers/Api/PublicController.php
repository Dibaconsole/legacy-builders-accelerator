<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PublicController extends Controller
{
    /** Contact, partnership and investor forms. */
    public function submitInquiry(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(Inquiry::TYPES)],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'org' => ['nullable', 'string', 'max:160'],
            'message' => ['required', 'string', 'max:5000'],
            'data' => ['nullable', 'array'],
            'data.*' => ['nullable', 'string', 'max:500'],
            'website' => ['prohibited'], // honeypot
        ]);
        Inquiry::create([
            'type' => $data['type'],
            'name' => trim($data['name']),
            'email' => trim($data['email']),
            'org' => trim((string) ($data['org'] ?? '')) ?: null,
            'message' => trim($data['message']),
            'data' => $data['type'] === 'INVESTOR' ? ($data['data'] ?? null) : null,
        ]);

        return $this->respond(status: 201);
    }
}
