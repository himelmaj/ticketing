<?php

namespace App\Http\Requests\Tickets;

use App\Models\Ticket;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Enums\UserRole;

class UpdateTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $ticket = $this->route('ticket');


        return $ticket instanceof Ticket && ($this->user()?->can('update', $ticket) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {

        $isStaff = $this->user()?->isAdmin() || $this->user()?->isAgent();

        return [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'priority' => ['sometimes', 'required', 'string', Rule::enum(TicketPriority::class)],
            'status' => $isStaff ? ['sometimes', 'required', 'string', Rule::enum(TicketStatus::class)] : ['prohibited'],
            'assigned_to' => $isStaff ? [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('users', 'id')->whereIn('role', [UserRole::Agent->value, UserRole::Admin->value]),
            ] : ['prohibited'],
        ];
    }
}
