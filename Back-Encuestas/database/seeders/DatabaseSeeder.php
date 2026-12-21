<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Carga los datos iniciales. Cada seeder se puede ejecutar varias veces,
     * porque preparar.ps1 llama a "migrate --seed" en cada preparación.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            PreguntaSeeder::class,
        ]);
    }
}
