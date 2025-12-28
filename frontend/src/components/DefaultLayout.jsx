import { Navigate, Outlet, NavLink } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";

export default function DefaultLayout() {
    const { user, loading, logout } = useStateContext();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="px-6 py-3 rounded-full bg-white shadow-sm text-slate-600 border border-slate-200">
                    Загружаем данные пользователя...
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    return (
        <div className="min-h-screen bg-slate-50/80">
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-indigo-50 via-white to-slate-50" />

            <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-semibold">
                                AI
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">AI ассистент</p>
                                <h1 className="text-xl font-bold text-slate-900">Чаты</h1>
                            </div>
                        </div>
                        <nav className="flex items-center gap-3 text-sm">
                            <NavLink
                                to="/dashboard"
                                className={({ isActive }) =>
                                    `px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`
                                }
                            >
                                Диалоги
                            </NavLink>
                            <NavLink
                                to="/personas"
                                className={({ isActive }) =>
                                    `px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`
                                }
                            >
                                Персонажи
                            </NavLink>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-slate-600 text-sm hidden sm:block">Привет, {user.name}</span>
                        <button
                            onClick={logout}
                            className="px-4 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                        >
                            Выйти
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-6">
                <Outlet />
            </main>
        </div>
    );
}
