<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CmsSetting;
use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbFormField;
use App\Models\PpdbMajor;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Super Admin dashboard.
     */
    public function __invoke(): Response
    {
        return Inertia::render('admin/dashboard', [
            'stats' => [
                'waves' => PpdbWave::query()->count(),
                'active_wave' => PpdbWave::query()->where('is_active', true)->value('name'),
                'tracks' => PpdbTrack::query()->count(),
                'majors' => PpdbMajor::query()->count(),
                'documents' => PpdbDocumentRequirement::query()->count(),
                'form_fields' => PpdbFormField::query()->where('is_active', true)->count(),
                'sensitive_fields' => PpdbFormField::query()->where('is_sensitive', true)->count(),
                'cms_settings' => CmsSetting::query()->count(),
            ],
        ]);
    }
}
