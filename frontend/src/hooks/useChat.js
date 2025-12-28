import { useState, useEffect, useCallback, useRef } from 'react';
import { getDialogs, getDialog, sendMessage, createDialog, deleteDialog as deleteDialogApi } from '../services/chat';
import { echo } from '../services/echo';

export const useChat = () => {
    const [dialogs, setDialogs] = useState([]);
    const [activeDialog, setActiveDialog] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [assistantTyping, setAssistantTyping] = useState(false);
    const pollRef = useRef(null);
    const assistantTypingRef = useRef(false);
    const pollDialogRef = useRef(null);

    useEffect(() => {
        assistantTypingRef.current = assistantTyping;
    }, [assistantTyping]);

    // Initial load of dialogs
    useEffect(() => {
        loadDialogs();
    }, []);

    const loadDialogs = async () => {
        try {
            const data = await getDialogs();
            setDialogs(data);
        } catch (error) {
            console.error(error);
        }
    };

    const selectDialog = useCallback(async (dialogId) => {
        setLoading(true);
        setAssistantTyping(false);
        try {
            const data = await getDialog(dialogId);
            setActiveDialog(data.dialog);
            setMessages(data.messages);
            setAssistantTyping(false);
            stopFallbackPolling();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    const send = async (content) => {
        if (!activeDialog) return;

        setSending(true);
        setAssistantTyping(true);

        // оптимистично добавляем сообщение пользователя
        const tempId = Date.now();
        const newMessage = {
            id: tempId,
            role: 'user',
            content,
            created_at: new Date().toISOString(),
            isTemp: true,
        };
        setMessages(prev => [...prev, newMessage]);

        try {
            const message = await sendMessage(activeDialog.id, content);
            setMessages(prev => prev.map(m => m.id === tempId ? message : m));
        } catch (error) {
            console.error(error);
            setMessages(prev => prev.filter(m => m.id !== tempId));
            setAssistantTyping(false);
        } finally {
            setSending(false);
            startFallbackPolling(activeDialog.id);
        }
    };

    const createNewDialog = async (title = 'New Chat') => {
        try {
            const dialog = await createDialog(title);
            setDialogs(prev => [dialog, ...prev]);
            selectDialog(dialog.id);
            return dialog;
        } catch (error) {
            console.error(error);
        }
    }

    // Realtime Listener
    useEffect(() => {
        if (!activeDialog || !echo) return;

        const channel = echo.private(`chat.${activeDialog.id}`);

        channel.listen('MessageSent', (e) => {
            console.debug('MessageSent event', e.message);
            setMessages(prev => {
                const existingIdx = prev.findIndex(m => m.id === e.message.id);
                if (existingIdx !== -1) {
                    const next = [...prev];
                    next[existingIdx] = { ...prev[existingIdx], ...e.message };
                    return next;
                }
                return [...prev, e.message];
            });
            if (e.message.role === 'assistant') {
                setAssistantTyping(false);
                stopFallbackPolling();
            }
        });

        return () => {
            channel.stopListening('MessageSent');
        };
    }, [activeDialog, echo]);

    const stopFallbackPolling = () => {
        if (pollRef.current) {
            clearTimeout(pollRef.current);
            pollRef.current = null;
        }
        pollDialogRef.current = null;
    };

    const startFallbackPolling = (dialogId) => {
        stopFallbackPolling();
        if (!dialogId) return;

        pollDialogRef.current = dialogId;
        let attempts = 30; // ~60 секунд (30 * 2с)
        const poll = async () => {
            if (attempts <= 0) return;
            try {
                const data = await getDialog(dialogId);
                // Если это пуллинг после отправки, синхронизируем только текущий диалог
                setMessages(data.messages);
                const hasAssistant = data.messages.some(m => m.role === 'assistant');
                if (hasAssistant) {
                    setAssistantTyping(false);
                    stopFallbackPolling();
                    return;
                }
            } catch (e) {
                console.error('Fallback poll failed', e);
            }
            attempts -= 1;
            pollRef.current = setTimeout(poll, 2000);
        };

        pollRef.current = setTimeout(poll, 1500);
    };

    useEffect(() => {
        return () => stopFallbackPolling();
    }, []);

    const removeDialog = async (id) => {
        try {
            await deleteDialogApi(id);
            setDialogs(prev => prev.filter(d => d.id !== id));
            if (activeDialog?.id === id) {
                setActiveDialog(null);
                setMessages([]);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const startPersonaDialog = async (persona) => {
        try {
            const dialog = await createNewDialog(persona.title);
            if (dialog?.id) {
                // Системное сообщение с характером
                await sendMessage(dialog.id, persona.prompt, 'system');
                // Подтягиваем диалог и переключаемся
                await selectDialog(dialog.id);
            }
            return dialog;
        } catch (error) {
            console.error(error);
        }
    };

    return {
        dialogs,
        activeDialog,
        messages,
        loading,
        sending,
        assistantTyping,
        selectDialog,
        send,
        createNewDialog,
        removeDialog,
        startPersonaDialog
    };
};
