import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true,
});

export const register = async (userData) => {
    // CSRF protection for Sanctum
    await axios.get('/sanctum/csrf-cookie');
    const response = await api.post('/register', userData);
    return response.data;
};

export const login = async (credentials) => {
    await axios.get('/sanctum/csrf-cookie');
    const response = await api.post('/login', credentials);
    return response.data;
};

export const logout = async () => {
    await api.post('/logout');
};

export const getUser = async () => {
    const response = await api.get('/user');
    return response.data;
};

export default api;
