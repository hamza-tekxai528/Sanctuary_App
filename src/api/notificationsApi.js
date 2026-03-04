import axiosInstance from './AxiosInstance';

export const getNotificationsApi = () =>
  axiosInstance.get('api/v1/notifications');

export const getUnreadCountApi = () =>
  axiosInstance.get('api/v1/notifications/unread-count');

export const markAllNotificationsReadApi = () =>
  axiosInstance.patch('api/v1/notifications/mark-all-read');

export const deleteNotificationApi = (id) =>
  axiosInstance.delete(`api/v1/notifications/${id}`);
