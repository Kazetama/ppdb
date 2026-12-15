<?php

namespace App\Http\Controllers\Pendaftar;

use App\Http\Controllers\Controller;
use App\Models\PpdbRegistration;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParticipantCardController extends Controller
{
    /**
     * Display the applicant's digital participant card with QR Code.
     */
    public function __invoke(Request $request): Response
    {
        $registration = PpdbRegistration::query()
            ->with(['user:id,name,email', 'wave:id,name,academic_year', 'track:id,name,code', 'major:id,name,code'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->first();

        return Inertia::render('pendaftar/card', [
            'registration' => $registration,
        ]);
    }
}
