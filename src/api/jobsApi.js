import axiosInstance from './AxiosInstance';

export const getJobsApi = () =>
  axiosInstance.get('api/v1/job');

export const getJobByIdApi = (id) =>
  axiosInstance.get(`api/v1/job/${id}`);

export const updateJobStatusApi = (jobId, body) =>
  axiosInstance.patch(`api/v1/job/${jobId}/status`, body);
