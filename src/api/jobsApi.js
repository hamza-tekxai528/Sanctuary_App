import axiosInstance from './AxiosInstance';

export const getJobsApi = () =>
  axiosInstance.get('api/v1/job');

export const getJobByIdApi = (id) =>
  axiosInstance.get(`api/v1/job/${id}`);

export const updateJobStatusApi = (jobId, body) =>
  axiosInstance.patch(`api/v1/job/${jobId}/status`, body);

export const updateJobApi = (jobId, numberBags) => {
  const formData = new FormData();
  formData.append('number_bags', String(numberBags));
  return axiosInstance.put(`api/v1/job/${jobId}`, formData);
};
