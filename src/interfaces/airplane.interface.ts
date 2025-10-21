export interface Airplane {
  id: string;
  airlineId: string;
  airlineName: string;
  model: string;
  seatCapacity: number;
  manufactureYear: number;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface AirplaneResponse {
  status: number;
  message: string;
  timestamp: string;
  data: Airplane[];
}

export interface AirplaneFilters {
  search: string;
  status: string;
  airline: string;
  model: string;
  manufactureYear: string;
}

export interface AirplaneCreateRequest {
  airlineId: string;
  model: string;
  seatCapacity: number;
  manufactureYear: number;
}
