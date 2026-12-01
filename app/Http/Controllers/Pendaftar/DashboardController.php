<?php

namespace App\Http\Controllers\Pendaftar;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Pendaftar dashboard.
     */
    public function __invoke(): Response
    {
        return Inertia::render('pendaftar/dashboard');
    }
}
