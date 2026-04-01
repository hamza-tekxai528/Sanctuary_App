import axiosInstance from './AxiosInstance';

export const getUserPreferencesApi = () =>
  axiosInstance.get('api/v1/user-preferences');

export const updateUserPreferenceApi = (key, value, group) =>
  axiosInstance.put('api/v1/user-preferences', { key, value, group });
