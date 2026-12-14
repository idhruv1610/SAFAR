import api from './api';
export const trackingService = {
    async getTrackingData(tripId) {
        const { data } = await api.get(`/tracking/${tripId}`);
        return data.data;
    },
    async shareLocation(tripId, location) {
        await api.post(`/tracking/${tripId}/share`, location);
    },
    async stopSharing(tripId) {
        await api.post(`/tracking/${tripId}/stop-sharing`);
    },
    async getETAs(tripId) {
        const { data } = await api.get(`/tracking/${tripId}/etas`);
        return data.data;
    },
};
