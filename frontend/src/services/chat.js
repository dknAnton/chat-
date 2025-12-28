import api from './auth';

export const getDialogs = async () => {
    const response = await api.get('/dialogs');
    return response.data;
};

export const createDialog = async (title) => {
    const response = await api.post('/dialogs', { title });
    return response.data;
};

export const getDialog = async (id) => {
    const response = await api.get(`/dialogs/${id}`);
    return response.data;
};

export const sendMessage = async (dialogId, content, role = 'user') => {
    const response = await api.post(`/dialogs/${dialogId}/messages`, { content, role });
    return response.data;
};

export const deleteDialog = async (id) => {
    await api.delete(`/dialogs/${id}`);
    return true;
};
