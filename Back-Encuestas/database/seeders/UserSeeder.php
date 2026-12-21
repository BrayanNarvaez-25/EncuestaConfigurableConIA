<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /** Cuentas solo de demostración, iguales a las del prototipo del front. */
    public function run(): void
    {
        $cuentas = [
            ['email' => 'admin@guianegocio.com', 'password' => 'admin123', 'name' => 'Administrador General', 'rol' => 'administrador'],
            ['email' => 'participante@guianegocio.com', 'password' => 'demo123', 'name' => 'Emprendedor Demo', 'rol' => 'participante'],
        ];

        foreach ($cuentas as $cuenta) {
            // La contraseña se guarda con hash por el cast del modelo
            User::firstOrCreate(['email' => $cuenta['email']], $cuenta);
        }
    }
}
