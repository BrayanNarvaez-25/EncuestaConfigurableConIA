<?php

namespace App\Http\Controllers;

use App\Http\Resources\PreguntaResource;
use App\Models\Pregunta;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class EncuestaController extends Controller
{
    /** Solo las preguntas activas, para quien responde. */
    public function preguntas(): AnonymousResourceCollection
    {
        return PreguntaResource::collection(
            Pregunta::with('opciones')->where('activa', true)->orderBy('id')->get(),
        );
    }
}
