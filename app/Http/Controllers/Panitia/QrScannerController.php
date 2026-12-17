<?php

namespace App\Http\Controllers\Panitia;

use App\Http\Controllers\Controller;
use App\Models\PpdbRegistration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class QrScannerController extends Controller
{
    public function index(Request $request): Response
    {
        $code = trim((string) $request->query('code', ''));
        $found = null;

        if ($code !== '') {
            $reg = PpdbRegistration::query()
                ->with(['user:id,name,email', 'track:id,name,code', 'major:id,name,code', 'wave:id,name'])
                ->where('registration_number', $code)
                ->first();

            if ($reg) {
                $found = [
                    'id' => $reg->id,
                    'registration_number' => $reg->registration_number,
                    'status' => $reg->status,
                    'test_attended_at' => $reg->test_attended_at?->toISOString(),
                    'reregistered_at' => $reg->reregistered_at?->toISOString(),
                    'interview_score' => $reg->interview_score,
                    'interview_notes' => $reg->interview_notes,
                    'user' => [
                        'name' => $reg->user->name,
                        'email' => $reg->user->email,
                    ],
                    'wave' => $reg->wave?->name,
                    'track' => $reg->track ? "{$reg->track->name} ({$reg->track->code})" : '-',
                    'major' => $reg->major ? "{$reg->major->name} ({$reg->major->code})" : '-',
                ];
            }
        }

        $recentCheckIns = PpdbRegistration::query()
            ->with(['user:id,name', 'track:id,code'])
            ->where(function ($query) {
                $query->whereNotNull('test_attended_at')
                    ->orWhereNotNull('reregistered_at');
            })
            ->latest('updated_at')
            ->limit(8)
            ->get()
            ->map(fn (PpdbRegistration $reg): array => [
                'id' => $reg->id,
                'registration_number' => $reg->registration_number,
                'name' => $reg->user->name,
                'track_code' => $reg->track ? $reg->track->code : '-',
                'status' => $reg->status,
                'test_attended_at' => $reg->test_attended_at?->toISOString(),
                'reregistered_at' => $reg->reregistered_at?->toISOString(),
                'interview_score' => $reg->interview_score,
            ]);

        return Inertia::render('panitia/scanner', [
            'searchedCode' => $code,
            'participant' => $found,
            'recentCheckIns' => $recentCheckIns,
        ]);
    }

    public function checkIn(Request $request, PpdbRegistration $registration): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', Rule::in(['test_attendance', 'reregistration', 'interview_score'])],
            'interview_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'interview_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($validated['action'] === 'test_attendance') {
            $registration->update([
                'test_attended_at' => now(),
            ]);

            return back()->with('status', "Kehadiran tes {$registration->user->name} berhasil dicatat.");
        }

        if ($validated['action'] === 'reregistration') {
            $registration->update([
                'reregistered_at' => now(),
            ]);

            return back()->with('status', "Daftar ulang {$registration->user->name} berhasil dicatat.");
        }

        $registration->update([
            'interview_score' => $validated['interview_score'],
            'interview_notes' => $validated['interview_notes'] ?? $registration->interview_notes,
        ]);

        return back()->with('status', "Nilai wawancara {$registration->user->name} berhasil disimpan.");
    }
}
