<?php

use App\Http\Controllers\EncuestaController;
use App\Http\Controllers\EnvioController;
use App\Http\Controllers\PreguntaController;
use App\Http\Controllers\SesionController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [SesionController::class, 'iniciar']);

// Responder la encuesta no requiere cuenta
Route::get('/encuesta/preguntas', [EncuestaController::class, 'preguntas']);
Route::post('/envios', [EnvioController::class, 'guardar']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [SesionController::class, 'cerrar']);
    Route::get('/sesion', [SesionController::class, 'mostrar']);

    // No hay DELETE de preguntas: solo se desactivan, para conservar el historial
    Route::middleware('admin')->group(function () {
        Route::get('/preguntas', [PreguntaController::class, 'listar']);
        Route::post('/preguntas', [PreguntaController::class, 'crear']);
        Route::put('/preguntas/{pregunta}', [PreguntaController::class, 'actualizar']);
        Route::patch('/preguntas/{pregunta}', [PreguntaController::class, 'cambiarBanderas']);
        Route::get('/envios', [EnvioController::class, 'listar']);
    });
});
