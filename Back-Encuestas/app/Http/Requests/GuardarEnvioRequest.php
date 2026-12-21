<?php

namespace App\Http\Requests;

use App\Models\Pregunta;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Collection;
use Illuminate\Validation\Validator;

class GuardarEnvioRequest extends FormRequest
{
    /** Coincide con el tamaño de la columna y con el límite del formulario del front. */
    public const LONGITUD_MAXIMA_COMENTARIO = 500;

    private ?Collection $preguntas = null;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'respuestas' => ['required', 'array', 'min:1'],
            ...$this->reglasDeCadaRespuesta(),
        ];
    }

    public function messages(): array
    {
        return [
            'respuestas.*.comentario.max' => 'El comentario no puede superar :max caracteres.',
        ];
    }

    private function reglasDeCadaRespuesta(): array
    {
        return [
            'respuestas.*' => ['required', 'array'],
            'respuestas.*.preguntaId' => ['required', 'integer', 'distinct'],
            'respuestas.*.opcionId' => ['required', 'integer'],
            'respuestas.*.comentario' => ['nullable', 'string', 'max:'.self::LONGITUD_MAXIMA_COMENTARIO],
        ];
    }

    /** Reglas que dependen de lo que hay guardado en la base de datos. */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                // Si la forma de la petición está mal, no se puede seguir revisando
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $this->validarRespuestas($validator);
                $this->validarObligatorias($validator);
            },
        ];
    }

    /** Preguntas respondidas, con sus opciones, indexadas por id. */
    public function preguntas(): Collection
    {
        return $this->preguntas ??= Pregunta::with('opciones')
            ->findMany(array_column($this->input('respuestas'), 'preguntaId'))
            ->keyBy('id');
    }

    private function validarRespuestas(Validator $validator): void
    {
        foreach ($this->input('respuestas') as $indice => $respuesta) {
            $pregunta = $this->preguntas()->get((int) $respuesta['preguntaId']);

            if (! $pregunta || ! $pregunta->activa) {
                $validator->errors()->add(
                    "respuestas.$indice.preguntaId",
                    'Una de las preguntas ya no está disponible. Recarga la encuesta.',
                );
            } elseif (! $pregunta->opciones->contains('id', (int) $respuesta['opcionId'])) {
                $validator->errors()->add(
                    "respuestas.$indice.opcionId",
                    "La opción elegida no pertenece a la pregunta: {$pregunta->texto}",
                );
            }
        }
    }

    private function validarObligatorias(Validator $validator): void
    {
        $faltantes = Pregunta::where('activa', true)
            ->where('obligatoria', true)
            ->whereNotIn('id', array_column($this->input('respuestas'), 'preguntaId'))
            ->orderBy('id')
            ->pluck('texto');

        foreach ($faltantes as $texto) {
            $validator->errors()->add('respuestas', "Falta responder la pregunta obligatoria: $texto");
        }
    }
}
