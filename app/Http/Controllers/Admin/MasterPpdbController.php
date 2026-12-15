<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbFormField;
use App\Models\PpdbMajor;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MasterPpdbController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/master', [
            'waves' => PpdbWave::query()->latest()->get(),
            'tracks' => PpdbTrack::query()->orderBy('name')->get(),
            'majors' => PpdbMajor::query()->orderBy('name')->get(),
            'documents' => PpdbDocumentRequirement::query()->with('track:id,name')->orderBy('name')->get(),
            'fields' => PpdbFormField::query()->orderBy('step')->orderBy('sort_order')->get(),
        ]);
    }

    public function storeWave(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'academic_year' => ['required', 'string', 'max:20'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'is_active' => ['boolean'],
        ]);

        if (! empty($validated['is_active'])) {
            PpdbWave::query()->update(['is_active' => false]);
        }

        PpdbWave::query()->create($validated);

        return back()->with('status', 'Gelombang berhasil ditambahkan.');
    }

    public function destroyWave(PpdbWave $wave): RedirectResponse
    {
        $wave->delete();

        return back()->with('status', 'Gelombang dihapus.');
    }

    public function storeTrack(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:30', 'unique:ppdb_tracks,code'],
            'quota' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_active' => ['boolean'],
        ]);

        PpdbTrack::query()->create($validated);

        return back()->with('status', 'Jalur pendaftaran berhasil ditambahkan.');
    }

    public function destroyTrack(PpdbTrack $track): RedirectResponse
    {
        $track->delete();

        return back()->with('status', 'Jalur pendaftaran dihapus.');
    }

    public function storeMajor(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:30', 'unique:ppdb_majors,code'],
            'quota' => ['required', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        PpdbMajor::query()->create($validated);

        return back()->with('status', 'Jurusan berhasil ditambahkan.');
    }

    public function destroyMajor(PpdbMajor $major): RedirectResponse
    {
        $major->delete();

        return back()->with('status', 'Jurusan dihapus.');
    }

    public function storeDocument(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ppdb_track_id' => ['nullable', 'exists:ppdb_tracks,id'],
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:50', 'unique:ppdb_document_requirements,code'],
            'description' => ['nullable', 'string', 'max:500'],
            'is_required' => ['boolean'],
            'max_size_kb' => ['required', 'integer', 'min:100', 'max:20480'],
            'allowed_mimes' => ['required', 'string', 'max:100'],
        ]);

        PpdbDocumentRequirement::query()->create($validated);

        return back()->with('status', 'Syarat berkas berhasil ditambahkan.');
    }

    public function destroyDocument(PpdbDocumentRequirement $document): RedirectResponse
    {
        $document->delete();

        return back()->with('status', 'Syarat berkas dihapus.');
    }
}
