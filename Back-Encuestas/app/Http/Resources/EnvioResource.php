<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EnvioResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'fechaEnvio' => $this->fecha_envio->toIso8601String(),
            'respuestas' => RespuestaResource::collection($this->respuestas),
        ];
    }
}
