<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Respuesta extends Model
{
    protected $table = 'respuestas';

    protected $fillable = ['envio_id', 'pregunta_id', 'opcion_id', 'texto_pregunta', 'valor', 'comentario'];

    public function envio(): BelongsTo
    {
        return $this->belongsTo(Envio::class);
    }

    public function pregunta(): BelongsTo
    {
        return $this->belongsTo(Pregunta::class);
    }

    public function opcion(): BelongsTo
    {
        return $this->belongsTo(Opcion::class);
    }
}
