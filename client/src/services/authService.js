import api from './api';
export const authService = {
    async login(credentials) {
        const { data } = await api.post('/auth/login', credentials);
        // Backend returns { message, token, user }
        const token = data.token;
        const user = data.user;
        localStorage.setItem('safar_token', token);
        localStorage.setItem('safar_user', JSON.stringify(user));
        return { token, user };
    },
    async register(userData) {
        const { data } = await api.post('/auth/register', userData);
        const token = data.token;
        const user = data.user;
        localStorage.setItem('safar_token', token);
        localStorage.setItem('safar_user', JSON.stringify(user));
        return { token, user };
    },
    async getProfile() {
        const { data } = await api.get('/auth/me');
        return data.user;
    },
    logout() {
        localStorage.removeItem('safar_token');
        localStorage.removeItem('safar_user');
    },
    getStoredUser() {
        const raw = localStorage.getItem('safar_user');
        return raw ? JSON.parse(raw) : null;
    },
    getToken() {
        return localStorage.getItem('safar_token');
    },
    isAuthenticated() {
        return !!localStorage.getItem('safar_token');
    },
};
