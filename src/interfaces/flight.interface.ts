// src/interfaces/flight.interface.ts
export interface Flight {
  id: string;
  airlineId: string;
  airlineName: string;
  airplaneId: string;
  airplaneModel: string;
  originAirportCode: string;
  originAirportName: string;
  originCity: string;
  originCountry: string;
  destinationAirportCode: string;
  destinationAirportName: string;
  destinationCity: string;
  destinationCountry: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  terminal: string;
  gate: string;
  baggageAllowance: number;
  facilities: string;
  status: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  classes: ClassFlight[];
}

export interface ClassFlight {
  id: number;
  classType: string;
  seatCapacity: number;
  availableSeats: number;
  price: number;
}

export interface FlightResponse {
  status: number;
  message: string;
  timestamp: string;
  data: Flight[];
}

export interface FlightFilters {
  origin: string;
  destination: string;
  airline: string;
  status: string;
  search: string;
  showInactive: boolean;
}

export interface TripMode {
  type: 'one-way' | 'round-trip';
  departureFlight?: Flight | null;
  returnFlight?: Flight | null;
}


export interface FlightCreateRequest {
  airlineId: string;
  airplaneId: string;
  originAirportCode: string;
  destinationAirportCode: string;
  departureTime: string;
  arrivalTime: string;
  terminal: string;
  gate: string;
  baggageAllowance: number;
  facilities: string;
  classes: ClassFlightCreate[];
}

export interface ClassFlightCreate {
  classType: string;
  seatCapacity: number;
  price: number;
}

export interface Airport {
  iata: string | null;
  fs: string;
  name: string;
  city: string;
  countryName: string;
}