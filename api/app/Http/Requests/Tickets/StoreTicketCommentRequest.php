<?php

namespace App\Http\Requests\Tickets;

use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;

class StoreTicketCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $ticket = $this->route('ticket');

        return $ticket instanceof Ticket
            && ($this->user()?->can('view', $ticket) ?? false);
    }

    public function rules(): array
    {
        $isStaff = $this->user()?->isAdmin() || $this->user()?->isAgent();

        return [
            'body' => ['required', 'string', 'max:5000'],
            'is_internal' => $isStaff ? ['sometimes', 'boolean'] : ['prohibited'],
        ];
    }
}
