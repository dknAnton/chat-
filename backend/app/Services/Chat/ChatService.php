<?php

namespace App\Services\Chat;

use App\Events\MessageSent;
use App\Models\Dialog;
use App\Models\Message;
use App\Models\User;
use App\Services\BaseService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ChatService extends BaseService
{
    public function createDialog(User $user, ?string $title = null): Dialog
    {
        return Dialog::create([
            'user_id' => $user->id,
            'title' => $title ?? 'New Chat',
        ]);
    }

    public function sendMessage(Dialog $dialog, string $content, string $role = 'user'): Message
    {
        $message = $dialog->messages()->create([
            'role' => $role,
            'content' => $content,
        ]);

        // Шлём событие всем, включая инициатора, чтобы сразу увидеть сообщение
        if ($role !== 'system') {
            broadcast(new MessageSent($message));
        }

        return $message;
    }

    public function getDialogs(User $user)
    {
        return $user->dialogs()->latest()->get();
    }

    public function getMessages(Dialog $dialog)
    {
        return $dialog->messages()
            ->where('role', '!=', 'system')
            ->orderBy('created_at')
            ->get();
    }

    public function deleteDialog(Dialog $dialog): void
    {
        $dialog->delete();
    }

    /**
     * Вызывает Ollama для ответа ассистента по истории диалога.
     * Возвращает созданное сообщение ассистента или null при ошибке.
     */
    public function generateAssistantReply(Dialog $dialog): ?Message
    {
        $config = config('services.ollama');
        $endpoint = rtrim($config['endpoint'] ?? '', '/');
        $model = $config['model'] ?? null;

        if (!$endpoint || !$model) {
            Log::warning('Ollama not configured, skip AI reply.');
            return null;
        }

        // Формируем историю в формате Ollama
        $history = $dialog->messages()->orderBy('created_at')->get()->map(function (Message $message) {
            return [
                'role' => $message->role,
                'content' => $message->content,
            ];
        })->values()->all();

        try {
            $response = Http::timeout($config['timeout'] ?? 120)
                ->post("{$endpoint}/api/chat", [
                    'model' => $model,
                    'messages' => $history,
                    'stream' => false,
                ]);

            if (!$response->ok()) {
                Log::error('Ollama response error', ['status' => $response->status(), 'body' => $response->body()]);
                return null;
            }

            $data = $response->json();
            $assistantContent = data_get($data, 'message.content');

            if (!$assistantContent) {
                Log::error('Ollama response missing content', ['data' => $data]);
                return null;
            }

            $message = $dialog->messages()->create([
                'role' => 'assistant',
                'content' => $assistantContent,
            ]);

            // Отправляем всем подключенным клиентам (без исключений), чтобы инициатор тоже получил
            broadcast(new MessageSent($message));

            return $message;
        } catch (\Throwable $e) {
            Log::error('Ollama request failed', ['error' => $e->getMessage()]);
            return null;
        }
    }
}
