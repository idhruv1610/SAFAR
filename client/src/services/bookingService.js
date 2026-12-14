import api from './api';
export const bookingService = {
    async createBooking(bookingData) {
        const { data } = await api.post('/bookings', bookingData);
        return data.data;
    },
    async getMyBookings(status, page = 1, limit = 10) {
        const { data } = await api.get('/bookings/my', {
            params: { status, page, limit },
        });
        return data;
    },
    async getBookingById(id) {
        const { data } = await api.get(`/bookings/${id}`);
        return data.data;
    },
    async cancelBooking(id, reason) {
        const { data } = await api.put(`/bookings/${id}/cancel`, {
            reason,
        });
        return data.data;
    },
    async processPayment(bookingId, paymentMethod) {
        const { data } = await api.post(`/bookings/${bookingId}/pay`, { paymentMethod });
        return data;
    },
    async getOperatorBookings(page = 1, limit = 20) {
        const { data } = await api.get('/bookings/operator', {
            params: { page, limit },
        });
        return data;
    },
    async getAllBookings(page = 1, limit = 20) {
        const { data } = await api.get('/bookings/admin/all', {
            params: { page, limit },
        });
        return data;
    },
};
