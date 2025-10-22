// src/services/flight.service.ts
import axios from 'axios';
import type { FlightResponse } from '@/interfaces/flight.interface';

const API_BASE_URL = 'http://localhost:8080/api';

export const getAllFlights = async (params?: {
  origin?: string;
  destination?: string;
  airlineId?: string;
  status?: number;
  isDeleted?: boolean;
  search?: string;
}): Promise<FlightResponse> => {
  const response = await axios.get(`${API_BASE_URL}/flights/all`, { params });
  return response.data;
};

export const getFlightById = async (id: string): Promise<FlightResponse> => {
  const response = await axios.get(`${API_BASE_URL}/flights/${id}`);
  return response.data;
};