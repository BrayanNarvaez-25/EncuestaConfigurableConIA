<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PreguntaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'texto' => $this->texto,
            'activa' => $this->activa,
            'obligatoria' => $this->obligatoria,
            'opciones' => OpcionResource::collection($this->opciones),
        ];
    }
}
