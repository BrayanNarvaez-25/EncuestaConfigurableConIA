<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** SesionUsuario del front, construida a partir del usuario y su token actual. */
class SesionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'activa' => true,
            'nombre' => $this->name,
            'iniciales' => $this->iniciales(),
            'correo' => $this->email,
            'rol' => $this->rol,
            'iniciadaEn' => ($this->currentAccessToken()?->created_at ?? now())->toIso8601String(),
        ];
    }
}
