import axios from 'axios';
import type { AirplaneResponse } from '@/interfaces/airplane.interface';

const API_BASE_URL = 'http://localhost:8080/api';

export const getAllAirplanes = async (params?: {
  airlineId?: string;
  model?: string;
  manufactureYear?: number;
  isDeleted?: boolean;
}): Promise<AirplaneResponse> => {
  const response = await axios.get(`${API_BASE_URL}/airplanes/all`, { params });
  return response.data;
};

export const deleteAirplane = async (id: string): Promise<void> => {
  await axios.delete(`${API_BASE_URL}/airplanes/${id}`);
};

export const activateAirplane = async (id: string): Promise<void> => {
  await axios.patch(`${API_BASE_URL}/airplanes/${id}/activate`);
};
