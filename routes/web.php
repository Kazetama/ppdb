<?php

use App\Models\CmsSetting;
use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbMajor;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $settings = CmsSetting::query()->pluck('value', 'key');

    return Inertia::render('welcome', [
        'cms' => [
            'school_name' => $settings['school_name'] ?? 'Smart PPDB',
            'hero_title' => $settings['hero_title'] ?? 'Penerimaan Peserta Didik Baru',
            'hero_subtitle' => $settings['hero_subtitle'] ?? 'Daftar sekolah lebih mudah, cepat, dan transparan dari rumah dengan notifikasi WhatsApp otomatis.',
            'announcement_banner' => $settings['announcement_banner'] ?? null,
            'whatsapp_helpdesk' => $settings['whatsapp_helpdesk'] ?? null,
            'school_address' => $settings['school_address'] ?? null,
        ],
        'activeWave' => PpdbWave::query()->where('is_active', true)->first(['id', 'name', 'academic_year', 'start_date', 'end_date']),
        'tracks' => PpdbTrack::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code', 'quota', 'description']),
        'majors' => PpdbMajor::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code', 'quota']),
        'documents' => PpdbDocumentRequirement::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'ppdb_track_id', 'name', 'code', 'description', 'max_size_kb', 'allowed_mimes', 'is_required']),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        return to_route($request->user()->dashboardRouteName());
    })->name('dashboard');
});

require __DIR__.'/roles/admin.php';
require __DIR__.'/roles/verifikator.php';
require __DIR__.'/roles/pewawancara.php';
require __DIR__.'/roles/bendahara.php';
require __DIR__.'/roles/pendaftar.php';
require __DIR__.'/settings.php';
