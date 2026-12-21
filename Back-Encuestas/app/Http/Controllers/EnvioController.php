<?php

namespace App\Http\Controllers;

use App\Http\Requests\GuardarEnvioRequest;
use App\Http\Resources\EnvioResource;
use App\Models\Envio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class EnvioController extends Controller
{
    /** Del más reciente al más antiguo. */
    public function listar(): AnonymousResourceCollection
    {
        return EnvioResource::collection(
            Envio::with('respuestas')->orderByDesc('fecha_envio')->orderByDesc('id')->get(),
        );
    }

    public function guardar(GuardarEnvioRequest $request): JsonResponse
    {
        // Todo o nada: si falla una respuesta no queda ningún registro parcial
        $envio = DB::transaction(function () use ($request) {
            $envio = Envio::create(['fecha_envio' => now()]);

            foreach ($request->validated('respuestas') as $respuesta) {
                $pregunta = $request->preguntas()->get((int) $respuesta['preguntaId']);
                $opcion = $pregunta->opciones->firstWhere('id', (int) $respuesta['opcionId']);

                // Los textos salen de la base de datos, nunca del cliente
                $envio->respuestas()->create([
                    'pregunta_id' => $pregunta->id,
                    'opcion_id' => $opcion->id,
                    'texto_pregunta' => $pregunta->texto,
                    'valor' => $opcion->texto,
                    'comentario' => $respuesta['comentario'] ?? null,
                ]);
            }

            return $envio;
        });

        return (new EnvioResource($envio->load('respuestas')))->response()->setStatusCode(201);
    }
}
