import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL;

const api = axios.create({
    baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    getMe: () => api.get('/auth/me'),
};

export const pgAPI = {
    getNearbyPGs: (lat, lng, radius) => api.get(`/pgs/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
    getMyPGs: () => api.get('/pgs'),
    createPG: (pgData) => api.post('/pgs', pgData),
    updatePG: (id, pgData) => api.patch(`/pgs/${id}`, pgData),
    deletePG: (id) => api.delete(`/pgs/${id}`),
    getPG: (id) => api.get(`/pgs/${id}`),
};

export const mapAPI = {
    getNearbyPlaces: (lat, lng, type, radius) => 
        api.get(`/map/places/nearby?lat=${lat}&lng=${lng}&type=${type}&radius=${radius}`),
    geocodeAddress: (address) => api.post('/map/geocode', { address }),
};

export default api;