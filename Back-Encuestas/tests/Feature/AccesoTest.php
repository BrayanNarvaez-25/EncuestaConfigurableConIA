<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\CreaPreguntas;
use Tests\TestCase;

class AccesoTest extends TestCase
{
    use CreaPreguntas, RefreshDatabase;

    public function test_el_login_correcto_devuelve_un_token(): void
    {
        User::factory()->create(['email' => 'admin@prueba.com', 'password' => 'secreta', 'rol' => 'administrador']);

        $this->postJson('/api/login', ['correo' => 'admin@prueba.com', 'contrasena' => 'secreta'])
            ->assertOk()
            ->assertJsonPath('sesion.rol', 'administrador')
            ->assertJsonStructure(['token', 'sesion' => ['activa', 'nombre', 'iniciales', 'correo', 'iniciadaEn']]);
    }

    public function test_el_login_incorrecto_responde_422(): void
    {
        User::factory()->create(['email' => 'admin@prueba.com', 'password' => 'secreta']);

        $this->postJson('/api/login', ['correo' => 'admin@prueba.com', 'contrasena' => 'otra'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('correo');

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_sin_token_las_rutas_de_administracion_responden_401(): void
    {
        foreach ($this->rutasDeAdministracion() as [$metodo, $ruta]) {
            $this->json($metodo, $ruta)->assertUnauthorized();
        }
    }

    public function test_un_participante_recibe_403_en_administracion(): void
    {
        Sanctum::actingAs(User::factory()->create());

        foreach ($this->rutasDeAdministracion() as [$metodo, $ruta]) {
            $this->json($metodo, $ruta)->assertForbidden();
        }
    }

    private function rutasDeAdministracion(): array
    {
        $pregunta = $this->crearPregunta();

        return [
            ['GET', '/api/preguntas'],
            ['POST', '/api/preguntas'],
            ['PUT', "/api/preguntas/{$pregunta->id}"],
            ['PATCH', "/api/preguntas/{$pregunta->id}"],
            ['GET', '/api/envios'],
        ];
    }
}
