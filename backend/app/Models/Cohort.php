<?php

namespace App\Models;

use App\Models\Concerns\HasStringIds;
use Illuminate\Database\Eloquent\Model;

class Cohort extends Model
{
    use HasStringIds;

    public const STATUSES = ['PLANNING', 'ADMISSIONS_OPEN', 'ADMISSIONS_CLOSED', 'IN_PROGRESS', 'COMPLETED'];

    protected $fillable = ['id', 'name', 'country', 'language', 'format', 'capacity', 'status', 'deadline', 'start_date', 'end_date', 'is_demo'];

    protected function casts(): array
    {
        return [
            'capacity' => 'integer',
            'deadline' => 'date:Y-m-d',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
            'is_demo' => 'boolean',
        ];
    }

    public static function openForAdmissions(): ?self
    {
        return static::query()->where('status', 'ADMISSIONS_OPEN')->orderBy('created_at')->first();
    }
}
