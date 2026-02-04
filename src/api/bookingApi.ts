import api from './axiosInstance';

export const bookingApi = {
    getBookings: async () => {
        const response = await api.get('/bookings');
        return response.data;
    },
    updateBookingStatus: async (id: string, status: string) => {
        const response = await api.put(`/bookings/${id}`, { status });
        return response.data;
    },
};
