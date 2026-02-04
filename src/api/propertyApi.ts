import api from './axiosInstance';

export const propertyApi = {
    getProperties: async () => {
        const response = await api.get('/properties');
        return response.data;
    },
    getProperty: async (id: string) => {
        const response = await api.get(`/properties/${id}`);
        return response.data;
    },
    createProperty: async (formData: FormData) => {
        const response = await api.post('/properties', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
    updateProperty: async (id: string, data: FormData) => {
        const response = await api.put(`/properties/${id}`, data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
    deleteProperty: async (id: string) => {
        const response = await api.delete(`/properties/${id}`);
        return response.data;
    },
};
