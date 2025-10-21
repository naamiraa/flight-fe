import axios from 'axios';
import type { Airline } from '@/interfaces/airline.interface';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const AirlineService = {
  async getAllAirlines(): Promise<Airline[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/airlines/all`);
      return response.data.data; // sesuai BaseResponseDTO
    } catch (error) {
      console.error('❌ Failed to fetch airlines:', error);
      return [];
    }
  },
};
