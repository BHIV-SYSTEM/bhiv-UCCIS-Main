
import axios from 'axios';

const configuredURL =
  process.env.REACT_APP_API_URL ||
  'https://nagarvikas.blackholeinfiverse.com';

// Remove trailing slashes and avoid adding /api twice.
const normalizedURL = configuredURL.replace(/\/+$/, '');

const baseURL = normalizedURL.endsWith('/api')
  ? normalizedURL
  : `${normalizedURL}/api`;

const aisApi = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach authentication token if available.
aisApi.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('accessToken') ||
      localStorage.getItem('authToken');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log(
      '[AIS API REQUEST]',
      `${config.baseURL}${config.url}`
    );

    return config;
  },
  (error) => Promise.reject(error)
);

export const getAISStats = async () => {
  const response = await aisApi.get('/ais/stats');
  return response.data;
};

export const getAISData = async (params = {}) => {
  const response = await aisApi.get('/ais', {
    params: {
      limit: 200,
      ...params
    }
  });

  return response.data;
};

export default aisApi;
