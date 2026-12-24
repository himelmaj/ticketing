<?php

namespace App\Http\Controllers\Api;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tickets\StoreTicketRequest;
use App\Http\Requests\Tickets\UpdateTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

class TicketController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        $query = Ticket::query()
            ->with(['user', 'assignee'])
            ->withCount(['comments' => function ($q) use ($user) {
                if ($user->isUser()) {
                    $q->where('is_internal', false);
                }
            }])
            ->latest();

        if ($user->isUser()) {
            $query->where('user_id', $user->id);
        }

        if ($request->filled('status') && TicketStatus::tryFrom($request->string('status')->toString())) {
            $query->where('status', $request->string('status')->toString());
        }

        if ($request->filled('priority') && TicketPriority::tryFrom($request->string('priority')->toString())) {
            $query->where('priority', $request->string('priority')->toString());
        }

        if ($request->filled('assigned_to') && ! $user->isUser()) {
            $assignedTo = $request->string('assigned_to')->toString();

            if ($assignedTo === 'me') {
                $query->where('assigned_to', $user->id);
            } elseif ($assignedTo === 'unassigned') {
                $query->whereNull('assigned_to');
            } elseif (ctype_digit($assignedTo)) {
                $query->where('assigned_to', (int) $assignedTo);
            }
        }

        if ($request->filled('search')) {
            $search = $request->string('search')->trim()->toString();
            $query->where(function ($q) use ($search) {
                $q->where('title', 'ilike', "%{$search}%")
                    ->orWhere('description', 'ilike', "%{$search}%");
            });
        }

        return TicketResource::collection($query->paginate(15));
    }

    public function store(StoreTicketRequest $request): JsonResponse
    {
        $data = $request->validated();

        $ticket = Ticket::create([
            'title' => $data['title'],
            'description' => $data['description'],
            'priority' => $data['priority'] ?? TicketPriority::Medium->value,
            'status' => TicketStatus::Open->value,
            'user_id' => $request->user()->id,
        ]);

        $ticket->load(['user', 'assignee']);

        return (new TicketResource($ticket))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function show(Ticket $ticket): TicketResource
    {
        Gate::authorize('view', $ticket);

        $ticket->load(['user', 'assignee']);

        return new TicketResource($ticket);
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket): TicketResource
    {
        $data = $request->validated();

        if (array_key_exists('status', $data)) {
            $newStatus = TicketStatus::from($data['status']);

            if ($newStatus === TicketStatus::Resolved && $ticket->resolved_at === null) {
                $data['resolved_at'] = now();
            } elseif (in_array($newStatus, [TicketStatus::Open, TicketStatus::InProgress], true)) {
                $data['resolved_at'] = null;
            }
        }

        $ticket->update($data);
        $ticket->load(['user', 'assignee']);

        return new TicketResource($ticket);
    }

    public function destroy(Ticket $ticket): JsonResponse
    {
        Gate::authorize('delete', $ticket);

        $ticket->delete();

        return response()->json(null, Response::HTTP_NO_CONTENT);
    }
}
