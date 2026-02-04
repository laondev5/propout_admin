import api from './axiosInstance';

export const roleApi = {
    getRoles: async () => {
        const response = await api.get('/roles');
        return response.data;
    },
    createRole: async (data: any) => {
        const response = await api.post('/roles', data);
        return response.data;
    },
    updateRole: async (id: string, data: any) => {
        const response = await api.put(`/roles/${id}`, data);
        return response.data;
    },
};
