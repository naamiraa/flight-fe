import axios from 'axios';
import type { Airplane, AirplaneResponse } from '@/interfaces/airplane.interface';

const API_BASE_URL = 'http://localhost:8080/api';

// Get all airplanes
export const getAllAirplanes = async (params?: {
  airlineId?: string;
  model?: string;
  manufactureYear?: number;
  isDeleted?: boolean;
}): Promise<Airplane[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/airplanes/all`, { params });
    return response.data.data;
  } catch (error) {
    console.error('❌ Failed to fetch airplanes:', error);
    throw error;
  }
};

// Delete airplane (soft delete)
export const deleteAirplane = async (id: string): Promise<void> => {
  await axios.post(`${API_BASE_URL}/airplanes/${id}/delete`);
};


// Activate airplane
export const activateAirplane = async (id: string): Promise<void> => {
  await axios.post(`${API_BASE_URL}/airplanes/${id}/activate`);
};

// Create new airplane
export const AirplaneService = {
  async createAirplane(payload: {
    airlineId: string;
    model: string;
    seatCapacity: number;
    manufactureYear: number;
  }): Promise<Airplane | null> {
    try {
      const response = await axios.post(`${API_BASE_URL}/airplanes/create`, payload);
      return response.data.data;
    } catch (error) {
      console.error('❌ Failed to register airplane:', error);
      return null;
    }
  },
};

export const getAirplaneById = async (id: string) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/airplanes/${id}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ Failed to fetch airplane by ID:', error);
    return null;
  }
};


export const updateAirplane = async (id: string, payload: any): Promise<void> => {
  try {
    await axios.put(`${API_BASE_URL}/airplanes/${id}/update`, payload);
  } catch (error) {
    console.error('❌ Failed to update airplane:', error);
    throw error;
  }
};
