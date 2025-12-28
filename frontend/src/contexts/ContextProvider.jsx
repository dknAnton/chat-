import { createContext, useContext, useState, useEffect } from "react";
import { getUser, login as apiLogin, register as apiRegister, logout as apiLogout } from "../services/auth";

const StateContext = createContext({
    user: null,
    setUser: () => { },
    loading: true,
    login: async () => { },
    register: async () => { },
    logout: async () => { },
});

export const ContextProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadUser = async () => {
        try {
            const data = await getUser();
            setUser(data);
        } catch (e) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    const login = async (credentials) => {
        await apiLogin(credentials);
        await loadUser();
    };

    const register = async (data) => {
        await apiRegister(data);
        await loadUser();
    };

    const logout = async () => {
        await apiLogout();
        setUser(null);
    };

    return (
        <StateContext.Provider
            value={{
                user,
                setUser,
                loading,
                login,
                register,
                logout,
            }}
        >
            {children}
        </StateContext.Provider>
    );
};

export const useStateContext = () => useContext(StateContext);
