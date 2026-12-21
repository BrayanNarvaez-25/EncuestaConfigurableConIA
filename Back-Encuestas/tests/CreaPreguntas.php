<?php

namespace Tests;

use App\Models\Pregunta;

/** Datos mínimos de la encuesta para las pruebas. */
trait CreaPreguntas
{
    protected function crearPregunta(array $atributos = []): Pregunta
    {
        $pregunta = Pregunta::create($atributos + [
            'texto' => '¿Pregunta de prueba?',
            'activa' => true,
            'obligatoria' => false,
        ]);

        foreach (['Primera', 'Segunda'] as $orden => $texto) {
            $pregunta->opciones()->create([
                'texto' => $texto,
                'sugerencia' => "Sugerencia $texto",
                'orden' => $orden + 1,
            ]);
        }

        return $pregunta->load('opciones');
    }

    /** Respuesta con la primera opción, tal como la envía el front. */
    protected function respuestaPara(Pregunta $pregunta, array $extra = []): array
    {
        return $extra + [
            'preguntaId' => (string) $pregunta->id,
            'opcionId' => (string) $pregunta->opciones->first()->id,
        ];
    }
}
