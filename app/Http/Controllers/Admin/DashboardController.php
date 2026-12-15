<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbFormField;
use App\Models\PpdbMajor;
use App\Models\PpdbRegistration;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Super Admin Overview dashboard.
     */
    public function __invoke(): Response
    {
        $trackCounts = PpdbRegistration::query()
            ->selectRaw('ppdb_track_id, count(*) as total')
            ->whereNotNull('ppdb_track_id')
            ->groupBy('ppdb_track_id')
            ->pluck('total', 'ppdb_track_id');

        $tracks = PpdbTrack::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'code', 'quota'])
            ->map(fn (PpdbTrack $track) => [
                'id' => $track->id,
                'name' => $track->name,
                'code' => $track->code,
                'quota' => $track->quota,
                'count' => (int) ($trackCounts[$track->id] ?? 0),
            ]);

        $activeWave = PpdbWave::query()->where('is_active', true)->first(['name', 'end_date']);

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'active_wave' => $activeWave?->name,
                'active_wave_end_date' => $activeWave?->end_date?->toDateString(),
                'total_registrations' => PpdbRegistration::query()->count(),
                'today_registrations' => PpdbRegistration::query()->whereDate('created_at', today())->count(),
                'submitted_registrations' => PpdbRegistration::query()->where('status', 'submitted')->count(),
                'verified_registrations' => PpdbRegistration::query()->where('status', 'verified')->count(),
                'draft_registrations' => PpdbRegistration::query()->where('status', 'draft')->count(),
                'tracks' => $tracks->count(),
                'majors' => PpdbMajor::query()->count(),
                'documents' => PpdbDocumentRequirement::query()->count(),
                'form_fields' => PpdbFormField::query()->where('is_active', true)->count(),
                'sensitive_fields' => PpdbFormField::query()->where('is_sensitive', true)->count(),
            ],
            'trackStats' => $tracks,
            'recentRegistrations' => PpdbRegistration::query()
                ->with(['user:id,name,email', 'track:id,name,code', 'major:id,name'])
                ->latest()
                ->limit(4)
                ->get(['id', 'user_id', 'ppdb_track_id', 'ppdb_major_id', 'registration_number', 'status', 'created_at']),
        ]);
    }
}
