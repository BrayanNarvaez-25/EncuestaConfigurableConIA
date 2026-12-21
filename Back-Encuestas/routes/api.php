<?php

use App\Http\Controllers\SesionController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [SesionController::class, 'iniciar']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [SesionController::class, 'cerrar']);
    Route::get('/sesion', [SesionController::class, 'mostrar']);
});
