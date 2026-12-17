<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CmsSetting;
use App\Models\PpdbRegistration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnnouncementExportController extends Controller
{
    public function index(): Response
    {
        $registrations = PpdbRegistration::query()
            ->with(['user:id,name,email', 'track:id,name,code', 'major:id,name,code'])
            ->where('status', '!=', 'draft')
            ->latest()
            ->get(['id', 'user_id', 'ppdb_track_id', 'ppdb_major_id', 'registration_number', 'status', 'submitted_at']);

        return Inertia::render('admin/announcements', [
            'registrations' => $registrations,
            'isPublished' => CmsSetting::query()->where('key', 'announcement_published')->value('value') === '1',
        ]);
    }

    public function updateStatus(Request $request, PpdbRegistration $registration): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['submitted', 'revision_required', 'verified', 'accepted', 'rejected'])],
        ]);

        $registration->update(['status' => $validated['status']]);

        return back()->with('status', 'Status kelulusan peserta diperbarui.');
    }

    public function togglePublish(): RedirectResponse
    {
        $current = CmsSetting::query()->where('key', 'announcement_published')->value('value') === '1';
        CmsSetting::setValue('announcement_published', $current ? '0' : '1', 'portal');

        return back()->with('status', $current ? 'Pengumuman kelulusan disembunyikan.' : 'Pengumuman kelulusan resmi dipublikasikan!');
    }

    public function exportCsv(): StreamedResponse
    {
        $registrations = PpdbRegistration::query()
            ->with(['user:id,name,email', 'wave:id,name', 'track:id,name', 'major:id,name'])
            ->orderBy('id')
            ->get();

        return response()->streamDownload(function () use ($registrations) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }
            // UTF-8 BOM for Excel compatibility
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['No Pendaftaran', 'Nama', 'Email', 'Gelombang', 'Jalur', 'Jurusan', 'Status', 'Tanggal Submit']);

            foreach ($registrations as $reg) {
                fputcsv($handle, [
                    $reg->registration_number ?? 'DRAFT',
                    $reg->user->name ?? '-',
                    $reg->user->email ?? '-',
                    $reg->wave->name ?? '-',
                    $reg->track->name ?? '-',
                    $reg->major->name ?? '-',
                    strtoupper($reg->status),
                    $reg->submitted_at?->format('Y-m-d H:i') ?? '-',
                ]);
            }

            fclose($handle);
        }, 'rekap-ppdb-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
