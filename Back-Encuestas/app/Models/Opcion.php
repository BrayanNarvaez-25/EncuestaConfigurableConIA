<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Opcion extends Model
{
    // Sin esto Laravel buscaría la tabla "opcions"
    protected $table = 'opciones';

    protected $fillable = ['pregunta_id', 'texto', 'sugerencia', 'orden'];

    public function pregunta(): BelongsTo
    {
        return $this->belongsTo(Pregunta::class);
    }
}
