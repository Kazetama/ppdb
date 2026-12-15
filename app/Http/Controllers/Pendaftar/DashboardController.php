<?php

namespace App\Http\Controllers\Pendaftar;

use App\Http\Controllers\Controller;
use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbRegistration;
use App\Models\PpdbWave;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Pendaftar dashboard with interactive checklist & timeline tracker.
     */
    public function __invoke(Request $request): Response
    {
        $registration = PpdbRegistration::query()
            ->with(['wave:id,name,academic_year', 'track:id,name,code', 'major:id,name,code', 'documents.requirement:id,name,code'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->first();

        $requiredDocsCount = PpdbDocumentRequirement::query()
            ->where('is_active', true)
            ->where('is_required', true)
            ->count();

        return Inertia::render('pendaftar/dashboard', [
            'registration' => $registration,
            'activeWave' => PpdbWave::query()->where('is_active', true)->first(['id', 'name', 'academic_year', 'end_date']),
            'requiredDocsCount' => $requiredDocsCount,
        ]);
    }
}
