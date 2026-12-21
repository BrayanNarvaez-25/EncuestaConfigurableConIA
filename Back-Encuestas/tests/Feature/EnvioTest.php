<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\CreaPreguntas;
use Tests\TestCase;

class EnvioTest extends TestCase
{
    use CreaPreguntas, RefreshDatabase;

    public function test_un_envio_valido_se_guarda_con_sus_respuestas(): void
    {
        $obligatoria = $this->crearPregunta(['texto' => '¿Obligatoria?', 'obligatoria' => true]);
        $opcional = $this->crearPregunta(['texto' => '¿Opcional?']);

        $respuesta = $this->postJson('/api/envios', ['respuestas' => [
            // El texto inventado por el cliente se debe ignorar
            $this->respuestaPara($obligatoria, ['textoPregunta' => 'Texto falso', 'valor' => 'Falso']),
            $this->respuestaPara($opcional),
        ]]);

        $respuesta->assertCreated()->assertJsonCount(2, 'respuestas');
        $this->assertDatabaseCount('envios', 1);
        $this->assertDatabaseCount('respuestas', 2);
        $this->assertDatabaseHas('respuestas', [
            'pregunta_id' => $obligatoria->id,
            'texto_pregunta' => '¿Obligatoria?',
            'valor' => 'Primera',
        ]);
    }

    public function test_si_falta_una_obligatoria_no_se_guarda_nada(): void
    {
        $this->crearPregunta(['obligatoria' => true]);
        $opcional = $this->crearPregunta();

        $this->postJson('/api/envios', ['respuestas' => [$this->respuestaPara($opcional)]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('respuestas');

        $this->assertDatabaseCount('envios', 0);
        $this->assertDatabaseCount('respuestas', 0);
    }

    public function test_una_pregunta_inactiva_no_aparece_ni_se_puede_responder(): void
    {
        $activa = $this->crearPregunta(['texto' => '¿Activa?']);
        $inactiva = $this->crearPregunta(['texto' => '¿Inactiva?', 'activa' => false]);

        $this->getJson('/api/encuesta/preguntas')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', (string) $activa->id);

        $this->postJson('/api/envios', ['respuestas' => [$this->respuestaPara($inactiva)]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('respuestas.0.preguntaId');

        $this->assertDatabaseCount('envios', 0);
    }

    public function test_un_comentario_de_mas_de_500_caracteres_se_rechaza(): void
    {
        $pregunta = $this->crearPregunta();

        $this->postJson('/api/envios', ['respuestas' => [
            $this->respuestaPara($pregunta, ['comentario' => str_repeat('a', 501)]),
        ]])->assertUnprocessable()->assertJsonValidationErrors('respuestas.0.comentario');

        $this->assertDatabaseCount('envios', 0);
        $this->assertDatabaseCount('respuestas', 0);
    }

    public function test_un_comentario_de_500_caracteres_se_guarda(): void
    {
        $pregunta = $this->crearPregunta();
        $comentario = str_repeat('a', 500);

        $this->postJson('/api/envios', ['respuestas' => [
            $this->respuestaPara($pregunta, ['comentario' => $comentario]),
        ]])->assertCreated()->assertJsonPath('respuestas.0.comentario', $comentario);
    }

    public function test_una_opcion_de_otra_pregunta_se_rechaza(): void
    {
        $primera = $this->crearPregunta();
        $segunda = $this->crearPregunta();

        $this->postJson('/api/envios', ['respuestas' => [
            $this->respuestaPara($primera, ['opcionId' => (string) $segunda->opciones->first()->id]),
        ]])->assertUnprocessable()->assertJsonValidationErrors('respuestas.0.opcionId');

        $this->assertDatabaseCount('envios', 0);
    }
}
