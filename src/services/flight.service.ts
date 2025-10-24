// src/services/flight.service.ts
import axios from 'axios';
import type { Airport, FlightCreateRequest, FlightResponse } from '@/interfaces/flight.interface';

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

export const getFlightForUpdate = async (id: string): Promise<any> => {
  const response = await axios.get(`${API_BASE_URL}/flights/${id}/update`);
  return response.data;
};


export const createFlight = async (data: FlightCreateRequest): Promise<any> => {
  const response = await axios.post(`${API_BASE_URL}/flights/create`, data);
  return response.data;
};



export const updateFlight = async (id: string, data: FlightCreateRequest): Promise<any> => {
  const response = await axios.put(`${API_BASE_URL}/flights/${id}/update`, data);
  return response.data;
};

// airports
export const getAirports = async (): Promise<Airport[]> => {
  const response = await axios.get(`${API_BASE_URL}/airports`);
  return response.data;
};