import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

const CSRF_HEADER = 'X-XSRF-TOKEN';
const CSRF_URL = '/api/auth/csrf-token';
const WRITE_METHODS = ['post', 'put', 'patch', 'delete'];

let csrfTokenPromise: Promise<void> | null = null;

export const ensureCsrfToken = async (): Promise<void> => {
  if (axiosInstance.defaults.headers.common[CSRF_HEADER]) return;

  csrfTokenPromise ??= (async () => {
    try {
      const res = await axiosInstance.get(CSRF_URL);
      const token = res.headers['x-xsrf-token'];
      if (!token) throw new Error('CSRF token not found in response headers');
      axiosInstance.defaults.headers.common[CSRF_HEADER] = token;
    } catch (error) {
      console.error('Failed to fetch CSRF token:', error);
      throw new Error('CSRF 토큰을 가져오지 못했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      csrfTokenPromise = null;
    }
  })();
  await csrfTokenPromise;
};

axiosInstance.interceptors.request.use(
  async (config) => {
    if (WRITE_METHODS.includes(config.method || '') && config.url !== CSRF_URL) {
      await ensureCsrfToken();
      config.headers[CSRF_HEADER] = axiosInstance.defaults.headers.common[CSRF_HEADER];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => {
    const tokenFromHeader = response.headers['x-xsrf-token'];
    if (tokenFromHeader) {
      axiosInstance.defaults.headers.common[CSRF_HEADER] = tokenFromHeader;
    }
    return response;
  },
  (error) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const url = error.config?.url;

      if (status === 401 && url?.includes('/auth/me')) {
        return Promise.reject(null);
      }
    }

    if (import.meta.env.MODE === 'development') {
      console.error('API Error:', error);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
