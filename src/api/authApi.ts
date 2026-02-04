import api from './axiosInstance';

export const authApi = {
    login: async (credentials: any) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },
    getMe: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },
    createSubAdmin: async (data: any) => {
        const response = await api.post('/auth/sub-admins', data);
        return response.data;
    },
};
