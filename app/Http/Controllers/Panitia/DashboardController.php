<?php

namespace App\Http\Controllers\Panitia;

use App\Http\Controllers\Controller;
use App\Models\PpdbRegistration;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Panitia PPDB queue & operational dashboard.
     */
    public function __invoke(): Response
    {
        $registrations = PpdbRegistration::query()
            ->with([
                'user:id,name,email',
                'track:id,name,code',
                'major:id,name,code',
                'documents:id,ppdb_registration_id,status',
            ])
            ->where('status', '!=', 'draft')
            ->latest('submitted_at')
            ->get()
            ->map(fn (PpdbRegistration $reg): array => [
                'id' => $reg->id,
                'registration_number' => $reg->registration_number,
                'status' => $reg->status,
                'submitted_at' => $reg->submitted_at?->toISOString(),
                'test_attended_at' => $reg->test_attended_at?->toISOString(),
                'reregistered_at' => $reg->reregistered_at?->toISOString(),
                'interview_score' => $reg->interview_score,
                'user' => [
                    'name' => $reg->user->name,
                    'email' => $reg->user->email,
                ],
                'track' => $reg->track ? [
                    'name' => $reg->track->name,
                    'code' => $reg->track->code,
                ] : null,
                'major' => $reg->major ? [
                    'name' => $reg->major->name,
                    'code' => $reg->major->code,
                ] : null,
                'docs_total' => $reg->documents->count(),
                'docs_valid' => $reg->documents->where('status', 'valid')->count(),
                'docs_revision' => $reg->documents->where('status', 'revision_required')->count(),
            ]);

        return Inertia::render('panitia/dashboard', [
            'stats' => [
                'pending' => PpdbRegistration::query()->where('status', 'submitted')->count(),
                'revision' => PpdbRegistration::query()->where('status', 'revision_required')->count(),
                'verified' => PpdbRegistration::query()->whereIn('status', ['verified', 'accepted'])->count(),
                'attended' => PpdbRegistration::query()->whereNotNull('test_attended_at')->count(),
            ],
            'registrations' => $registrations,
        ]);
    }
}
