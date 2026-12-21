<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Sirve para crear (POST) y para editar (PUT) una pregunta con sus opciones. */
class GuardarPreguntaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $pregunta = $this->route('pregunta');

        return [
            'texto' => ['required', 'string', 'max:255'],
            'activa' => ['required', 'boolean'],
            'obligatoria' => ['required', 'boolean'],
            'opciones' => ['required', 'array', 'min:2'],
            'opciones.*' => ['required', 'array'],
            // Al editar, un id solo vale si es de una opción de esta misma pregunta.
            // Al crear no se acepta ninguno.
            'opciones.*.id' => [
                'nullable',
                'integer',
                'distinct',
                Rule::exists('opciones', 'id')->where('pregunta_id', $pregunta?->id ?? 0),
            ],
            'opciones.*.texto' => ['required', 'string', 'max:255'],
            'opciones.*.sugerencia' => ['required', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'texto.required' => 'El enunciado de la pregunta no puede estar vacío.',
            'opciones.required' => 'Debes incluir al menos 2 opciones de respuesta.',
            'opciones.min' => 'Debes incluir al menos 2 opciones de respuesta.',
            'opciones.*.id.exists' => 'Una de las opciones no pertenece a esta pregunta.',
        ];
    }
}
