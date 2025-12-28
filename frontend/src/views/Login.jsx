import { useState } from "react";
import { Link } from "react-router-dom";
import { useStateContext } from "../contexts/ContextProvider";

export default function Login() {
    const { login } = useStateContext();
    const [errors, setErrors] = useState(null);
    const [loading, setLoading] = useState(false);

    const onSubmit = async (ev) => {
        ev.preventDefault();
        setErrors(null);
        setLoading(true);

        const payload = {
            email: ev.target.email.value,
            password: ev.target.password.value,
        };

        try {
            await login(payload);
        } catch (err) {
            if (err.response && err.response.data.errors) {
                setErrors(err.response.data.errors);
            } else {
                setErrors({ email: [err.response?.data?.message || "An error occurred"] });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="text-left">
                <h2 className="text-2xl font-bold text-slate-900">Войти в аккаунт</h2>
                <p className="mt-2 text-sm text-slate-600">
                    Нет аккаунта?{" "}
                    <Link to="/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
                        Зарегистрироваться
                    </Link>
                </p>
            </div>
            <form onSubmit={onSubmit} className="space-y-4">
                {errors && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-100">
                        {Object.values(errors).flat().map((e, i) => (
                            <div key={i}>{e}</div>
                        ))}
                    </div>
                )}

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Email</label>
                    <input
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                        className="mt-1 block w-full px-3 py-2.5 border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 bg-white"
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Пароль</label>
                    <input
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        required
                        className="mt-1 block w-full px-3 py-2.5 border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 bg-white"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-3 px-4 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60 transition-colors"
                >
                    {loading ? "Входим..." : "Войти"}
                </button>
            </form>
            <div className="text-xs text-slate-500">
                Используем Laravel Sanctum. Перед отправкой мы автоматически запросим CSRF cookie, чтобы аутентификация была безопасной.
            </div>
        </div>
    );
}
