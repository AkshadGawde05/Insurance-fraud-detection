import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to add the auth token
api.interceptors.request.use(
    (config) => {
        const token = Cookies.get('token'); // Use js-cookie to retrieve token
        if (token) {
            config.headers.Authorization = `Bearer ${token}`; // Authorization: Bearer <token>
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
