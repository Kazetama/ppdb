<?php

namespace App\Http\Controllers\Pendaftar;

use App\Http\Controllers\Controller;
use App\Models\CmsSetting;
use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbRegistration;
use App\Models\PpdbWave;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Pendaftar dashboard with unified status, 1-click revision, QR check-in & timeline tracker.
     */
    public function __invoke(Request $request): Response
    {
        $registration = PpdbRegistration::query()
            ->with([
                'wave:id,name,academic_year',
                'track:id,name,code',
                'major:id,name,code',
                'verifier:id,name',
                'documents.requirement:id,name,code',
            ])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->first();

        $requiredDocsCount = PpdbDocumentRequirement::query()
            ->where('is_active', true)
            ->where('is_required', true)
            ->count();

        $announcementPublished = CmsSetting::query()
            ->where('key', 'announcement_published')
            ->value('value') === '1';

        $effectiveStatus = $registration !== null ? $registration->status : 'draft';
        if (! $announcementPublished && in_array($effectiveStatus, ['accepted', 'rejected'], true)) {
            $effectiveStatus = 'verified';
        }

        return Inertia::render('pendaftar/dashboard', [
            'registration' => $registration ? [
                'id' => $registration->id,
                'registration_number' => $registration->registration_number,
                'status' => $effectiveStatus,
                'current_step' => $registration->current_step,
                'submitted_at' => $registration->submitted_at?->toISOString(),
                'verified_at' => $registration->verified_at?->toISOString(),
                'verifier_name' => $registration->verifier?->name,
                'test_attended_at' => $registration->test_attended_at?->toISOString(),
                'reregistered_at' => $registration->reregistered_at?->toISOString(),
                'interview_notes' => $registration->interview_notes,
                'wave' => $registration->wave ? [
                    'name' => $registration->wave->name,
                    'academic_year' => $registration->wave->academic_year,
                ] : null,
                'track' => $registration->track ? [
                    'name' => $registration->track->name,
                    'code' => $registration->track->code,
                ] : null,
                'major' => $registration->major ? [
                    'name' => $registration->major->name,
                    'code' => $registration->major->code,
                ] : null,
                'documents' => $registration->documents->map(fn ($doc): array => [
                    'id' => $doc->id,
                    'status' => $doc->status,
                    'revision_note' => $doc->revision_note,
                    'requirement' => $doc->requirement ? [
                        'name' => $doc->requirement->name,
                        'code' => $doc->requirement->code,
                    ] : null,
                ])->values(),
            ] : null,
            'activeWave' => PpdbWave::query()->where('is_active', true)->first(['id', 'name', 'academic_year', 'end_date']),
            'requiredDocsCount' => $requiredDocsCount,
            'announcementPublished' => $announcementPublished,
        ]);
    }
}
