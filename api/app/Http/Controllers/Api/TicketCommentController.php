<?php

namespace App\Http\Controllers\Api;

use App\Enums\TicketStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tickets\StoreTicketCommentRequest;
use App\Http\Resources\TicketCommentResource;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

class TicketCommentController extends Controller
{
    public function index(Request $request, Ticket $ticket): AnonymousResourceCollection
    {
        Gate::authorize('view', $ticket);

        $query = $ticket->comments()->with('user')->oldest();

        if ($request->user()->isUser()) {
            $query->where('is_internal', false);
        }

        return TicketCommentResource::collection($query->get());
    }

    public function store(StoreTicketCommentRequest $request, Ticket $ticket): JsonResponse
    {
        $user = $request->user();

        if ($user->isUser() && $ticket->status === TicketStatus::Closed) {
            return response()->json([
                'message' => 'No puedes comentar un ticket cerrado.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $isStaff = $user->isAdmin() || $user->isAgent();

        $comment = $ticket->comments()->create([
            'user_id' => $user->id,
            'body' => $request->validated('body'),
            'is_internal' => $isStaff ? $request->boolean('is_internal') : false,
        ]);

        $comment->load('user');

        return (new TicketCommentResource($comment))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
