import axiosInstance from './AxiosInstance';

export const postChatApi = (formData) =>
  axiosInstance.post('api/v1/chat', formData);

export const getChatMessagesApi = (userId) =>
  axiosInstance.get(`api/v1/chat/user/${userId}/messages`);
