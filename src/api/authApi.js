import axiosInstance from './AxiosInstance';

export const loginApi = (email, password, platform = 'mobile') =>
  axiosInstance.post('api/v1/auth/login', { email, password, platform });

export const changePasswordApi = (currentPassword, newPassword) =>
  axiosInstance.post('api/v1/auth/change-password', {
    currentPassword,
    newPassword,
  });

export const forgotPasswordApi = email =>
  axiosInstance.post('api/v1/auth/forgot', { email });

export const verifyOtpApi = (id, otp) =>
  axiosInstance.post(
    `api/v1/auth/verify/${id}`,
    { otp },
    { skip401Redirect: true },
  );

export const resendOtpApi = id =>
  axiosInstance.get(`api/v1/auth/resendOTP/${id}?type=reset`);

export const resetPasswordApi = (id, resetToken, password) =>
  axiosInstance.post(
    `api/v1/auth/reset/${id}`,
    { password },
    {
      skipAuthToken: true,
      headers: {
        Authorization: `Bearer ${resetToken || ''}`,
      },
      skip401Redirect: true,
    },
  );

export const meApi = () => axiosInstance.get('api/v1/auth/me');

export const updateUserDetailsApi = data =>
  axiosInstance.patch('api/v1/auth/user-details', {
    license_plate: data.license_plate ?? '',
    vehicle_detail: data.vehicle_detail ?? '',
    supplier_reference: data.supplier_reference ?? '',
    notes: data.notes ?? '',
  });

export const updateUserProfileApi = (userId, formData) =>
  axiosInstance.put(`api/v1/user/${userId}`, formData);

export const reportIssueApi = formData =>
  axiosInstance.post('api/v1/report-issue', formData);
