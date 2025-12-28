<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dialog;
use App\Services\Chat\ChatService;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function __construct(
        protected ChatService $chatService
    ) {
    }

    public function index(Request $request)
    {
        return response()->json(
            $this->chatService->getDialogs($request->user())
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
        ]);

        $dialog = $this->chatService->createDialog(
            $request->user(),
            $validated['title'] ?? null
        );

        return response()->json($dialog, 201);
    }

    public function show(Dialog $dialog)
    {
        $this->authorize('view', $dialog);

        return response()->json([
            'dialog' => $dialog,
            'messages' => $this->chatService->getMessages($dialog),
        ]);
    }

    public function destroy(Dialog $dialog)
    {
        $this->authorize('delete', $dialog);

        $this->chatService->deleteDialog($dialog);

        return response()->json(['message' => 'Deleted']);
    }

    public function sendMessage(Request $request, Dialog $dialog)
    {
        $this->authorize('view', $dialog);

        $validated = $request->validate([
            'content' => 'required|string',
            'role' => 'sometimes|string|in:user,assistant,system',
        ]);

        // Сообщение пользователя
        $message = $this->chatService->sendMessage(
            $dialog,
            $validated['content'],
            $validated['role'] ?? 'user'
        );

        // Ассистент отвечает через Ollama (не блокируем пользователя при ошибке)
        if (($validated['role'] ?? 'user') === 'user') {
            $this->chatService->generateAssistantReply($dialog);
        }

        return response()->json($message, 201);
    }
}
