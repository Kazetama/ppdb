<?php

use App\Http\Controllers\Admin\AnnouncementExportController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FacilityFeeController;
use App\Http\Controllers\Admin\FormFieldController;
use App\Http\Controllers\Admin\MasterPpdbController;
use App\Http\Controllers\Admin\UserManagementController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:super-admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');

        Route::get('master', [MasterPpdbController::class, 'index'])->name('master.index');
        Route::post('master/waves', [MasterPpdbController::class, 'storeWave'])->name('master.waves.store');
        Route::delete('master/waves/{wave}', [MasterPpdbController::class, 'destroyWave'])->name('master.waves.destroy');
        Route::post('master/tracks', [MasterPpdbController::class, 'storeTrack'])->name('master.tracks.store');
        Route::delete('master/tracks/{track}', [MasterPpdbController::class, 'destroyTrack'])->name('master.tracks.destroy');
        Route::post('master/majors', [MasterPpdbController::class, 'storeMajor'])->name('master.majors.store');
        Route::delete('master/majors/{major}', [MasterPpdbController::class, 'destroyMajor'])->name('master.majors.destroy');
        Route::post('master/documents', [MasterPpdbController::class, 'storeDocument'])->name('master.documents.store');
        Route::delete('master/documents/{document}', [MasterPpdbController::class, 'destroyDocument'])->name('master.documents.destroy');

        Route::get('facilities', [FacilityFeeController::class, 'indexFacilities'])->name('facilities.index');
        Route::post('master/facilities', [FacilityFeeController::class, 'storeFacility'])->name('master.facilities.store');
        Route::post('master/facilities/{facility}', [FacilityFeeController::class, 'updateFacility'])->name('master.facilities.update');
        Route::delete('master/facilities/{facility}', [FacilityFeeController::class, 'destroyFacility'])->name('master.facilities.destroy');

        Route::get('fee-plans', [FacilityFeeController::class, 'indexFeePlans'])->name('fee-plans.index');
        Route::post('master/fee-plans', [FacilityFeeController::class, 'storeFeePlan'])->name('master.fee-plans.store');
        Route::put('master/fee-plans/{feePlan}', [FacilityFeeController::class, 'updateFeePlan'])->name('master.fee-plans.update');
        Route::delete('master/fee-plans/{feePlan}', [FacilityFeeController::class, 'destroyFeePlan'])->name('master.fee-plans.destroy');

        Route::get('form-builder', [FormFieldController::class, 'index'])->name('form-builder.index');
        Route::post('form-builder', [FormFieldController::class, 'store'])->name('form-builder.store');
        Route::patch('form-builder/{formField}/toggle', [FormFieldController::class, 'toggle'])->name('form-builder.toggle');
        Route::delete('form-builder/{formField}', [FormFieldController::class, 'destroy'])->name('form-builder.destroy');

        Route::get('users', [UserManagementController::class, 'index'])->name('users.index');
        Route::post('users', [UserManagementController::class, 'store'])->name('users.store');
        Route::patch('users/{user}/role', [UserManagementController::class, 'updateRole'])->name('users.role');
        Route::delete('users/{user}', [UserManagementController::class, 'destroy'])->name('users.destroy');

        Route::get('announcements', [AnnouncementExportController::class, 'index'])->name('announcements.index');
        Route::patch('announcements/{registration}/status', [AnnouncementExportController::class, 'updateStatus'])->name('announcements.status');
        Route::post('announcements/publish', [AnnouncementExportController::class, 'togglePublish'])->name('announcements.publish');
        Route::get('export/csv', [AnnouncementExportController::class, 'exportCsv'])->name('export.csv');
    });
