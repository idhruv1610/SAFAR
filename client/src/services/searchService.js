import api from './api';
export const searchService = {
    async searchTrips(params, filters, sort, page = 1, limit = 20) {
        const { data } = await api.get('/search', {
            params: {
                origin: params.origin,
                destination: params.destination,
                date: params.date,
                passengers: params.passengers,
                ...filters,
                sort,
                page,
                limit,
            },
        });
        return data;
    },
    async getTripDetails(tripId) {
        const { data } = await api.get(`/trips/${tripId}`);
        return data.trip || data.data;
    },
    async getSeatAvailability(tripId, params) {
        const { data } = await api.get(`/trips/${tripId}/seats`, { params });
        return data.seats || data.data;
    },
    async getPopularRoutes() {
        const { data } = await api.get('/routes/popular');
        return data.data;
    },
    async getCities() {
        const { data } = await api.get('/routes/cities');
        return data.data;
    },
};
