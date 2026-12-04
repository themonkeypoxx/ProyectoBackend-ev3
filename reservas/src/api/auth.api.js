import axios from 'axios';
import { API_BASE_URL } from './client';

export const loginRequest = (username, password) => {
  return axios.post(`${API_BASE_URL}/api/token/`, {
    username,
    password,
  });
};
