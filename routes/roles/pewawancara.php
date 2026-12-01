<?php

use App\Http\Controllers\Pewawancara\DashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:pewawancara'])
    ->prefix('pewawancara')
    ->name('pewawancara.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });
