<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('respuestas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('envio_id')->constrained('envios')->cascadeOnDelete();
            // Una pregunta con historial no se puede borrar: solo se desactiva
            $table->foreignId('pregunta_id')->constrained('preguntas')->restrictOnDelete();
            $table->foreignId('opcion_id')->nullable()->constrained('opciones')->nullOnDelete();
            // Copia de los textos al momento de responder
            $table->string('texto_pregunta');
            $table->string('valor');
            $table->string('comentario', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('respuestas');
    }
};
