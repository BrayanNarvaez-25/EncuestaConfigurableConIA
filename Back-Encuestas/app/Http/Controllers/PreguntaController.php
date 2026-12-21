<?php

namespace App\Http\Controllers;

use App\Http\Requests\CambiarBanderasRequest;
use App\Http\Requests\GuardarPreguntaRequest;
use App\Http\Resources\PreguntaResource;
use App\Models\Pregunta;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class PreguntaController extends Controller
{
    public function listar(): AnonymousResourceCollection
    {
        return PreguntaResource::collection(Pregunta::with('opciones')->orderBy('id')->get());
    }

    public function crear(GuardarPreguntaRequest $request): JsonResponse
    {
        $pregunta = $this->guardar(new Pregunta, $request->validated());

        return (new PreguntaResource($pregunta))->response()->setStatusCode(201);
    }

    public function actualizar(GuardarPreguntaRequest $request, Pregunta $pregunta): PreguntaResource
    {
        return new PreguntaResource($this->guardar($pregunta, $request->validated()));
    }

    /** Solo activa u obliga: no toca el texto ni las opciones. */
    public function cambiarBanderas(CambiarBanderasRequest $request, Pregunta $pregunta): PreguntaResource
    {
        $pregunta->update($request->validated());

        return new PreguntaResource($pregunta->load('opciones'));
    }

    /** Guarda la pregunta y deja sus opciones igual que la lista recibida. */
    private function guardar(Pregunta $pregunta, array $datos): Pregunta
    {
        return DB::transaction(function () use ($pregunta, $datos) {
            $pregunta->fill($datos)->save();

            $conservadas = array_filter(array_column($datos['opciones'], 'id'));
            $pregunta->opciones()->whereNotIn('id', $conservadas)->delete();

            foreach (array_values($datos['opciones']) as $indice => $opcion) {
                $valores = [
                    'texto' => $opcion['texto'],
                    'sugerencia' => $opcion['sugerencia'],
                    'orden' => $indice + 1,
                ];

                if (empty($opcion['id'])) {
                    $pregunta->opciones()->create($valores);
                } else {
                    $pregunta->opciones()->whereKey($opcion['id'])->update($valores);
                }
            }

            return $pregunta->load('opciones');
        });
    }
}
