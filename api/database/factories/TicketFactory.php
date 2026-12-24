<?php

namespace Database\Factories;

use App\Models\Ticket;
use Illuminate\Database\Eloquent\Factories\Factory;
use App\Enums\TicketStatus;
use App\Enums\TicketPriority;
use App\Models\User;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $titles = [
            'Error al conectar a la VPN corporativa',
            'La impresora de la planta 2 no responde',
            'Solicitud de acceso al panel de facturación',
            'El correo no sincroniza en el móvil',
            'Lentitud al abrir el ERP desde remoto',
            'Pantalla parpadea al conectar monitor HDMI',
            'Cambio de contraseña caducada en dominio',
            'Fallo al exportar informes a PDF',
            'Instalación de licencia de software de diseño',
            'Desconexiones intermitentes del Wi-Fi en sala B',
            'No llegan correos externos al buzón de soporte',
            'Error 500 al subir adjuntos en el portal interno',
            'Solicitud de alta de equipo portátil nuevo',
            'Certificado de firma digital caducado',
            'Permisos de lectura en carpeta compartida',
        ];

        $status = fake()->randomElement(TicketStatus::cases());
        $createdAt = fake()->dateTimeBetween('-30 days', 'now');
        $resolvedAt = in_array($status, [TicketStatus::Resolved, TicketStatus::Closed], true)
            ? fake()->dateTimeBetween($createdAt, 'now')
            : null;

        return [
            'title' => fake()->randomElement($titles) . ' #' . fake()->numberBetween(10, 99),
            'description' => fake()->paragraphs(2, true),
            'status' => $status,
            'priority' => fake()->randomElement(TicketPriority::cases()),
            'user_id' => User::factory(),
            'assigned_to' => null,
            'resolved_at' => $resolvedAt,
            'created_at' => $createdAt,
            'updated_at' => $resolvedAt ?? $createdAt,
        ];
    }
}
