import axios from 'axios';
import { Platform } from 'react-native';

// Replace with your machine's IP address if running on a physical device
// You can find your IP by running `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
export const BASE_URL = 'https://intima-backend.onrender.com';


const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
});

export default api;
