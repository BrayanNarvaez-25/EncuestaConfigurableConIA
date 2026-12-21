<?php

return [
    'array' => 'El campo :attribute debe ser una lista.',
    'boolean' => 'El campo :attribute debe ser verdadero o falso.',
    'distinct' => 'El campo :attribute está repetido.',
    'email' => 'El campo :attribute debe ser un correo válido.',
    'integer' => 'El campo :attribute debe ser un número entero.',
    'max' => [
        'string' => 'El campo :attribute no puede superar :max caracteres.',
    ],
    'min' => [
        'array' => 'El campo :attribute debe tener al menos :min elementos.',
    ],
    'required' => 'El campo :attribute es obligatorio.',
    'required_without' => 'Envía el campo :attribute o el campo :values.',
    'string' => 'El campo :attribute debe ser un texto.',

    'attributes' => [
        'contrasena' => 'contraseña',
        'respuestas.*.preguntaId' => 'pregunta',
        'respuestas.*.opcionId' => 'opción',
        'respuestas.*.comentario' => 'comentario',
        'texto' => 'enunciado',
        'opciones.*.texto' => 'texto de la opción',
        'opciones.*.sugerencia' => 'sugerencia de la opción',
    ],
];
