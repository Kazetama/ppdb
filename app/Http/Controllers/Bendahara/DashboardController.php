<?php

namespace App\Http\Controllers\Bendahara;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Bendahara dashboard.
     */
    public function __invoke(): Response
    {
        return Inertia::render('bendahara/dashboard');
    }
}
