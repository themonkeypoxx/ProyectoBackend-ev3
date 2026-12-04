import { apiClient } from './client';

export const getAutos = () => {
  return apiClient.get('/autos/api/auto/');
};
