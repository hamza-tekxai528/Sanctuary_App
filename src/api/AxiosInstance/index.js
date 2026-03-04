import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { useUserStore } from '../../store/userStore';
import { resetToLogin } from '../../navigation/navigationRef';
import { BASE_URL } from '../../../baseUrl';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    if (config.skipAuthToken) return config;
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const skip401Redirect = error?.config?.skip401Redirect;
    if (status === 401 && !skip401Redirect) {
      try {
        await useUserStore.getState().clearUser();
      } catch (_) {}
      Toast.show({
        type: 'error',
        text1: 'Session expired',
        text2: 'Please sign in again.',
      });
      resetToLogin();
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
