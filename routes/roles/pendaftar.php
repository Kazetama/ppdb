<?php

use App\Http\Controllers\Pendaftar\DashboardController;
use App\Http\Controllers\Pendaftar\ParticipantCardController;
use App\Http\Controllers\Pendaftar\RegistrationWizardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:pendaftar'])
    ->prefix('pendaftar')
    ->name('pendaftar.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
        Route::get('wizard', [RegistrationWizardController::class, 'show'])->name('wizard.show');
        Route::post('wizard/save', [RegistrationWizardController::class, 'saveStep'])->name('wizard.save');
        Route::post('wizard/upload', [RegistrationWizardController::class, 'uploadDocument'])->name('wizard.upload');
        Route::get('wizard/document/{document}', [RegistrationWizardController::class, 'previewDocument'])->name('wizard.document');
        Route::post('wizard/submit', [RegistrationWizardController::class, 'submit'])->name('wizard.submit');
        Route::get('card', ParticipantCardController::class)->name('card');
    });
