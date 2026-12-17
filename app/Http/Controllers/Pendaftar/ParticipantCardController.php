<?php

namespace App\Http\Controllers\Pendaftar;

use App\Http\Controllers\Controller;
use App\Models\CmsSetting;
use App\Models\PpdbRegistration;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantCardController extends Controller
{
    /**
     * Display the applicant's digital participant card (and official pass letter when accepted & published).
     */
    public function __invoke(Request $request): Response
    {
        $registration = PpdbRegistration::query()
            ->with(['user:id,name,email', 'wave:id,name,academic_year', 'track:id,name,code', 'major:id,name,code'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->first();

        $announcementPublished = CmsSetting::query()
            ->where('key', 'announcement_published')
            ->value('value') === '1';

        $effectiveStatus = $registration !== null ? $registration->status : 'draft';
        if (! $announcementPublished && in_array($effectiveStatus, ['accepted', 'rejected'], true)) {
            $effectiveStatus = 'verified';
        }

        return Inertia::render('pendaftar/card', [
            'announcementPublished' => $announcementPublished,
            'registration' => $registration ? [
                'registration_number' => $registration->registration_number,
                'status' => $effectiveStatus,
                'verified_at' => $registration->verified_at?->toISOString(),
                'test_attended_at' => $registration->test_attended_at?->toISOString(),
                'reregistered_at' => $registration->reregistered_at?->toISOString(),
                'user' => [
                    'name' => $registration->user->name,
                    'email' => $registration->user->email,
                ],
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
            ] : null,
        ]);
    }
}
