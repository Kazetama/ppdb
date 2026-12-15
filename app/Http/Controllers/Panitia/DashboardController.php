<?php

namespace App\Http\Controllers\Panitia;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Panitia PPDB dashboard.
     */
    public function __invoke(): Response
    {
        return Inertia::render('panitia/dashboard');
    }
}
