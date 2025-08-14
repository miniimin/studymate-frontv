import axios from 'axios';

export const getXsrfToken = async () => {
    const tokenResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/csrf`, {
        withCredentials: true,
    });
    const xsrfToken = tokenResponse.data?.token || tokenResponse.headers['X-XSRF-TOKEN'] || '';
    return xsrfToken;
}