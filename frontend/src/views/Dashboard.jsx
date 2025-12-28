import { useState, useEffect, useRef } from 'react';
import { useChat } from '../hooks/useChat';
import {
    MessageSquare,
    Send,
    Plus,
    Bot,
    User,
    Menu,
    X,
    MoreVertical,
    Trash
} from 'lucide-react';
import clsx from 'clsx';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export default function Dashboard() {
    const {
        dialogs,
        activeDialog,
        messages,
        selectDialog,
        send,
        createNewDialog,
        loading,
        assistantTyping,
        removeDialog
    } = useChat();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [input, setInput] = useState('');
    const [dialogToDelete, setDialogToDelete] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const content = input;
        setInput('');
        await send(content);
    };

    const confirmDelete = async () => {
        if (dialogToDelete) {
            await removeDialog(dialogToDelete.id);
            setDialogToDelete(null);
        }
    };

    const cancelDelete = () => setDialogToDelete(null);

    return (
        <div className="flex h-[calc(100vh-120px)] min-h-[70vh] overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-sm">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={clsx(
                "fixed inset-y-0 left-0 z-30 w-80 transform bg-white/95 backdrop-blur border-r border-slate-200 transition-transform duration-300 lg:static lg:translate-x-0",
                sidebarOpen ? "translate-x-0" : "-translate-x-full",
                "h-full flex flex-col pt-16 lg:pt-0"
            )}>
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <Bot className="w-6 h-6 text-indigo-600" />
                            Диалоги
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">Ваши последние чаты</p>
                    </div>
                    <button
                        onClick={() => createNewDialog()}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                        title="New Chat"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {dialogs.map(dialog => (
                        <div
                            key={dialog.id}
                            className={clsx(
                                "w-full p-3 rounded-xl transition-all duration-200 flex items-start gap-3 group relative overflow-hidden",
                                activeDialog?.id === dialog.id
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                                    : "hover:bg-gray-100 text-gray-700 hover:scale-[1.02]"
                            )}
                        >
                            <button
                                onClick={() => {
                                    selectDialog(dialog.id);
                                    setSidebarOpen(false);
                                }}
                                className="flex items-start gap-3 flex-1 text-left"
                            >
                                <MessageSquare className={clsx(
                                    "w-5 h-5 mt-0.5",
                                    activeDialog?.id === dialog.id ? "text-indigo-200" : "text-gray-400 group-hover:text-indigo-500"
                                )} />
                                <div className="flex-1 min-w-0">
                                    <p className={clsx(
                                        "font-medium truncate",
                                        activeDialog?.id === dialog.id ? "text-white" : "text-gray-900"
                                    )}>
                                        {dialog.title || 'New Conversation'}
                                    </p>
                                    <p className={clsx(
                                        "text-xs mt-1 truncate",
                                        activeDialog?.id === dialog.id ? "text-indigo-100" : "text-gray-500"
                                    )}>
                                        {dayjs(dialog.created_at).fromNow()}
                                    </p>
                                </div>
                            </button>
                            <button
                                onClick={() => setDialogToDelete(dialog)}
                                className={clsx(
                                    "p-2 rounded-full transition-colors",
                                    activeDialog?.id === dialog.id
                                        ? "text-white hover:bg-indigo-500/40"
                                        : "text-slate-500 hover:bg-slate-100"
                                )}
                                title="Удалить диалог"
                            >
                                <Trash className="w-4 h-4" />
                            </button>
                        </div>
                    ))}

                    {dialogs.length === 0 && (
                        <div className="text-center py-10 text-slate-400">
                            <p>Пока нет чатов.</p>
                            <button
                                onClick={() => createNewDialog()}
                                className="mt-2 text-sm text-indigo-600 font-medium hover:underline"
                            >
                                Начать новый
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col h-full bg-white relative">
                {/* Mobile Header Trigger */}
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="lg:hidden absolute top-4 left-4 z-10 p-2 bg-white rounded-full shadow-md text-gray-600"
                >
                    <Menu className="w-6 h-6" />
                </button>

                {activeDialog ? (
                    <>
                        {/* Header */}
                        <div className="h-16 border-b border-slate-100 flex items-center px-6 lg:px-8 bg-white/85 backdrop-blur-md sticky top-0 z-10">
                            <div className="ml-10 lg:ml-0">
                                <h3 className="font-semibold text-slate-900">
                                    {activeDialog.title || 'Conversation'}
                                </h3>
                                <p className="text-xs text-green-600 flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                    Online
                                </p>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 bg-slate-50/60">
                            {messages.map((message, idx) => {
                                const isUser = message.role === 'user';
                                return (
                                    <div
                                        key={message.id || idx} // fallback key for optimistic updates
                                        className={clsx(
                                            "flex gap-4 max-w-3xl",
                                            isUser ? "ml-auto" : "mr-auto"
                                        )}
                                    >
                                        {!isUser && (
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md">
                                                <Bot className="w-5 h-5" />
                                            </div>
                                        )}

                                        <div className={clsx(
                                            "flex flex-col max-w-[85%]", // limit width
                                            isUser ? "items-end" : "items-start"
                                        )}>
                                            <div className={clsx(
                                                "px-5 py-3 rounded-2xl shadow-sm text-sm leading-relaxed",
                                                isUser
                                                    ? "bg-indigo-600 text-white rounded-br-none"
                                                    : "bg-white border border-gray-100 text-gray-800 rounded-bl-none"
                                            )}>
                                                {message.content}
                                            </div>
                                            <span className="text-[10px] text-gray-400 mt-1 px-1">
                                                {message.created_at ? dayjs(message.created_at).format('HH:mm') : 'Sending...'}
                                            </span>
                                        </div>

                                        {isUser && (
                                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 shrink-0">
                                                <User className="w-5 h-5" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                            {assistantTyping && (
                                <div className="flex gap-4 max-w-3xl mr-auto items-center">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md">
                                        <Bot className="w-5 h-5" />
                                    </div>
                                    <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-slate-200 shadow-sm">
                                        {[0, 1, 2].map((dot) => (
                                            <span
                                                key={dot}
                                                className="w-2 h-2 rounded-full bg-slate-400 inline-block animate-bounce"
                                                style={{ animationDelay: `${dot * 0.15}s` }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-gray-100 bg-white">
                            <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center gap-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    placeholder="Type your message..."
                                    className="flex-1 bg-gray-100 text-gray-900 placeholder-gray-500 border-0 rounded-full px-5 py-3 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-inner"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim()}
                                    className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-transform hover:scale-105 shadow-md shadow-indigo-200"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </form>
                            <p className="text-center text-xs text-gray-400 mt-2">
                                AI can make mistakes. Consider checking important information.
                            </p>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-white to-gray-50">
                        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6 animate-bounce-slow">
                            <Bot className="w-10 h-10 text-indigo-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to AI Chat</h2>
                        <p className="text-gray-600 max-w-md mb-8">
                            Select a conversation from the sidebar or start a new one to begin chatting with our advanced AI assistant.
                        </p>
                        <button
                            onClick={() => createNewDialog()}
                            className="bg-indigo-600 text-white px-8 py-3 rounded-full font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-xl transform hover:-translate-y-1"
                        >
                            Start New Conversation
                        </button>
                    </div>
                )}
            </div>

            {/* Delete confirmation modal */}
            {dialogToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                                <Trash className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-slate-900">Удалить диалог?</h3>
                                <p className="text-sm text-slate-600 mt-1">
                                    Будут удалены все сообщения в диалоге «{dialogToDelete.title || 'Без названия'}».
                                    Действие необратимо.
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                onClick={cancelDelete}
                                className="px-4 py-2 text-sm rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                                Отмена
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                            >
                                Удалить
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
