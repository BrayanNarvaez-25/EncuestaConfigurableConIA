<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RespuestaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'preguntaId' => (string) $this->pregunta_id,
            // Queda en null si el administrador eliminó la opción después
            'opcionId' => $this->opcion_id === null ? null : (string) $this->opcion_id,
            'textoPregunta' => $this->texto_pregunta,
            'valor' => $this->valor,
            'comentario' => $this->when($this->comentario !== null, $this->comentario),
        ];
    }
}
