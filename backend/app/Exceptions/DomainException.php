<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * A business rule refused the action. Rendered as HTTP 422 `{ "error": "<code>" }`
 * so the frontend can map the code to a translated message.
 */
class DomainException extends RuntimeException
{
    public function __construct(public readonly string $code_, int $status = 422)
    {
        parent::__construct($code_, $status);
    }

    public function render(): JsonResponse
    {
        return response()->json(['error' => $this->code_, 'message' => $this->code_], $this->getCode() ?: 422);
    }
}
