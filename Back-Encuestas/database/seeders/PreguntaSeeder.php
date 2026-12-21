<?php

namespace Database\Seeders;

use App\Models\Pregunta;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class PreguntaSeeder extends Seeder
{
    /** Preguntas iniciales copiadas de Front-Encuestas/src/datos/datosIniciales.ts. */
    public function run(): void
    {
        // Si ya hay preguntas no se toca nada, para respetar los cambios del administrador
        if (Pregunta::exists()) {
            return;
        }

        DB::transaction(function () {
            foreach ($this->preguntas() as $datos) {
                // Los seeders ignoran $fillable: hay que separar las opciones a mano
                $pregunta = Pregunta::create(Arr::except($datos, 'opciones'));

                foreach ($datos['opciones'] as $orden => $opcion) {
                    $pregunta->opciones()->create($opcion + ['orden' => $orden + 1]);
                }
            }
        });
    }

    private function preguntas(): array
    {
        return [
            [
                'texto' => '¿En qué etapa se encuentra tu idea de negocio?',
                'activa' => true,
                'obligatoria' => true,
                'opciones' => [
                    [
                        'texto' => 'Solo tengo una idea general, aún sin definir el producto o servicio',
                        'sugerencia' => 'Redacta en una hoja qué problema concreto resuelves, cómo lo harás y qué te diferencia de las alternativas actuales antes de gastar en trámites.',
                    ],
                    [
                        'texto' => 'Ya definí la oferta y quiero validarla con personas reales',
                        'sugerencia' => 'Prepara un prototipo sencillo o una muestra limitada y prueba venderlo a entre 10 y 15 interesados para comprobar si realmente pagarían por ello.',
                    ],
                    [
                        'texto' => 'Ya hice algunas ventas informales y quiero formalizar el negocio',
                        'sugerencia' => 'Ordena tus registros de ingresos y gastos de los últimos tres meses y consulta los requisitos fiscales locales para elegir el régimen adecuado.',
                    ],
                    [
                        'texto' => 'Busco replicar un negocio que ya funciona en otra zona o formato',
                        'sugerencia' => 'Documenta los procesos clave que hicieron rentable el modelo original y verifica qué ajustes locales requiere la nueva audiencia.',
                    ],
                ],
            ],
            [
                'texto' => '¿Qué tan definido tienes a tu cliente ideal?',
                'activa' => true,
                'obligatoria' => true,
                'opciones' => [
                    [
                        'texto' => 'Quiero venderle a todo el público en general',
                        'sugerencia' => 'Acota tu primer segmento por edad, hábito de compra o necesidad urgente; intentar convencer a todos encarece tu publicidad y debilita tu mensaje.',
                    ],
                    [
                        'texto' => 'Tengo un perfil estimado, pero aún no he conversado con ellos',
                        'sugerencia' => 'Realiza cinco entrevistas breves con potenciales clientes para escuchar cómo describen su problema y cuánto invierten hoy en solucionarlo.',
                    ],
                    [
                        'texto' => 'Conozco bien sus necesidades y sé qué lugares o canales frecuentan',
                        'sugerencia' => 'Enfoca tu propuesta de valor y tus primeros esfuerzos comerciales únicamente en los dos canales donde ese cliente ya toma decisiones de compra.',
                    ],
                ],
            ],
            [
                'texto' => '¿Con qué respaldo financiero cuentas para los primeros meses?',
                'activa' => true,
                'obligatoria' => true,
                'opciones' => [
                    [
                        'texto' => 'Capital muy reducido o ahorros mínimos',
                        'sugerencia' => 'Empieza con costos fijos cercanos a cero: trabaja bajo pedido o desde casa y reinvierte cada utilidad en inventario o herramientas esenciales.',
                    ],
                    [
                        'texto' => 'Ahorros propios suficientes para abrir, pero sin reserva extra',
                        'sugerencia' => 'Aparta al menos el 25% de tu capital como colchón operativo para cubrir imprevistos y los primeros tres meses sin ventas constantes.',
                    ],
                    [
                        'texto' => 'Presupuesto planificado que incluye capital de trabajo inicial',
                        'sugerencia' => 'Establece un punto de equilibrio mensual por escrito y define qué indicadores te dirán cuándo aumentar la inversión en equipo o promoción.',
                    ],
                    [
                        'texto' => 'Planeo solicitar un crédito o buscar socios inversionistas',
                        'sugerencia' => 'Calcula el costo total de la deuda y arma un flujo de caja conservador a doce meses antes de comprometer pagos fijos o ceder participación.',
                    ],
                ],
            ],
            [
                'texto' => '¿Dónde planeas operar principalmente tu negocio?',
                'activa' => true,
                'obligatoria' => true,
                'opciones' => [
                    [
                        'texto' => 'Desde casa o en modalidad remota',
                        'sugerencia' => 'Separa un espacio fijo de trabajo, fija horarios claros y verifica si tu municipio permite operar esa actividad sin local abierto al público.',
                    ],
                    [
                        'texto' => 'En un local comercial a pie de calle',
                        'sugerencia' => 'Antes de firmar arrendamiento, observa el flujo peatonal en distintos horarios y asegúrate de que la renta no supere el 10% al 15% de tus ventas proyectadas.',
                    ],
                    [
                        'texto' => 'Solo por internet, con envíos o entrega a domicilio',
                        'sugerencia' => 'Cierra tus costos de empaque, paquetería y política de devoluciones desde el primer día para evitar que la logística se coma tu margen.',
                    ],
                    [
                        'texto' => 'En ferias, mercados itinerantes o directamente donde está el cliente',
                        'sugerencia' => 'Usa cada jornada para captar contactos de clientes recurrentes y ofrecer compras directas entre eventos sin pagar alquiler mensual.',
                    ],
                ],
            ],
            [
                'texto' => '¿Cómo piensas conseguir tus primeros clientes?',
                'activa' => true,
                'obligatoria' => false,
                'opciones' => [
                    [
                        'texto' => 'Mediante recomendaciones de conocidos y boca a boca',
                        'sugerencia' => 'Pide un contacto referido tras cada entrega satisfactoria y diseña un incentivo sencillo para agradecer a quienes te recomienden.',
                    ],
                    [
                        'texto' => 'Publicando de forma constante en redes sociales',
                        'sugerencia' => 'Elige una sola red principal donde esté tu comprador y define un proceso rápido para pasar de un mensaje o comentario a un pedido confirmado.',
                    ],
                    [
                        'texto' => 'Por contacto directo, visitas o alianzas con otros negocios',
                        'sugerencia' => 'Arma una lista de veinte comercios o prospectos afines y prepara una propuesta breve con beneficio claro para ambos lados.',
                    ],
                    [
                        'texto' => 'Con anuncios pagados desde el lanzamiento',
                        'sugerencia' => 'Inicia con un presupuesto de prueba pequeño y mide cuántas consultas reales y ventas cerradas produce cada anuncio antes de escalar el gasto.',
                    ],
                ],
            ],
            [
                'texto' => '¿Has analizado a tus competidores más cercanos?',
                'activa' => false,
                'obligatoria' => false,
                'opciones' => [
                    [
                        'texto' => 'Aún no he revisado quién ofrece algo parecido',
                        'sugerencia' => 'Identifica tres negocios similares, revisa sus precios, horarios y reseñas públicas para detectar quejas frecuentes que puedas resolver mejor.',
                    ],
                    [
                        'texto' => 'Los conozco, pero mi única diferencia actual sería el precio bajo',
                        'sugerencia' => 'Evita competir solo por precio; suma valor en rapidez de entrega, atención personalizada, garantía o especialización para proteger tu margen.',
                    ],
                    [
                        'texto' => 'Ya comparé su oferta y definí una ventaja clara frente a ellos',
                        'sugerencia' => 'Resume esa ventaja en una frase fácil de repetir y asegúrate de que el cliente pueda comprobarla desde su primera compra.',
                    ],
                ],
            ],
        ];
    }
}
