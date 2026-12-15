<?php

use App\Models\CmsSetting;
use App\Models\PpdbFacility;
use App\Models\PpdbFeePlan;
use App\Models\PpdbMajor;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

Route::get('/media/facilities/{facility}', function (PpdbFacility $facility) {
    abort_unless(Storage::disk('public')->exists($facility->image_path), 404);

    return Storage::disk('public')->response($facility->image_path);
})->name('facility.image');

Route::get('/', function () {
    $settings = CmsSetting::query()->pluck('value', 'key');

    return Inertia::render('welcome', [
        'cms' => [
            'school_name' => $settings['school_name'] ?? null,
            'hero_title' => $settings['hero_title'] ?? null,
            'hero_subtitle' => $settings['hero_subtitle'] ?? null,
            'school_address' => $settings['school_address'] ?? null,
            'whatsapp_helpdesk' => $settings['whatsapp_helpdesk'] ?? null,
        ],
        'activeWave' => PpdbWave::query()->where('is_active', true)->first(['id', 'name', 'academic_year', 'end_date']),
        'tracks' => PpdbTrack::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code', 'quota', 'description']),
        'majors' => PpdbMajor::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']),
        'facilities' => PpdbFacility::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (PpdbFacility $facility): array => [
                'id' => (string) $facility->id,
                'category' => $facility->category,
                'title' => $facility->title,
                'caption' => $facility->caption,
                'image' => $facility->resolvedImageUrl(),
            ]),
        'feePlans' => PpdbFeePlan::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (PpdbFeePlan $plan): array => [
                'id' => (string) $plan->id,
                'name' => $plan->name,
                'badge' => $plan->badge,
                'featured' => $plan->is_featured,
                'subtitle' => $plan->subtitle ?? '',
                'monthlyFee' => $plan->monthly_fee,
                'registrationFee' => $plan->registration_fee,
                'components' => $plan->components,
                'ctaLabel' => $plan->cta_label,
            ]),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        return to_route($request->user()->dashboardRouteName());
    })->name('dashboard');
});

require __DIR__.'/roles/admin.php';
require __DIR__.'/roles/panitia.php';
require __DIR__.'/roles/pendaftar.php';
require __DIR__.'/settings.php';
