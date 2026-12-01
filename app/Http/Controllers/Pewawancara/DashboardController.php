<?php

namespace App\Http\Controllers\Pewawancara;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Pewawancara dashboard.
     */
    public function __invoke(): Response
    {
        return Inertia::render('pewawancara/dashboard');
    }
}
