import { Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";

export default function GuestLayout() {
    const { user, loading } = useStateContext();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="px-6 py-3 rounded-full bg-white shadow-sm text-slate-600 border border-slate-200">
                    Загружаем данные...
                </div>
            </div>
        );
    }

    if (user) {
        return <Navigate to="/" />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid gap-10 lg:grid-cols-2 items-center">
                    <div className="space-y-6">
                        <span className="inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold text-indigo-700 bg-indigo-100 rounded-full border border-indigo-200">
                            AI Chat
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
                            Общайтесь с вашим AI‑ассистентом без лишних настроек
                        </h1>
                        <p className="text-slate-600 text-lg">
                            Создавайте диалоги, получайте ответы в реальном времени и продолжайте разговор на любом устройстве.
                        </p>
                        <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                            <span className="px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm">Авторизация через Sanctum</span>
                            <span className="px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm">Realtime через Reverb</span>
                            <span className="px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm">Чистый UI</span>
                        </div>
                    </div>

                    <div className="glass rounded-2xl p-6 sm:p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-semibold">AI</div>
                            <div>
                                <p className="text-xs text-slate-500">Добро пожаловать</p>
                                <p className="text-base font-semibold text-slate-900">Войдите или создайте аккаунт</p>
                            </div>
                        </div>
                        <Outlet />
                        <p className="mt-6 text-xs text-slate-500">
                            Продолжая, вы соглашаетесь с обработкой данных для обеспечения работы чата.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
