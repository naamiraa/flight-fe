import type { ClassFlight, ClassFlightCreate, ClassFlightDetail } from "./classflight.interface";
import type { Seat } from "./seat.interface";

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


export interface PassengerSummary {
  id: string;
  fullName: string;
  birthDate: string;
  gender: string;
  idPassport: string;
  seatCode: string;
}

export interface BookingSummary {
  id: string;
  classType: string;
  contactEmail: string;
  status: string;
  passengerCount: number;
  passengers: PassengerSummary[];
}



export interface FlightDetail extends Flight {
  airplaneSeatCapacity: number;
  airplaneManufactureYear: number;
  classes: ClassFlightDetail[];
  bookings: BookingSummary[]; 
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


export interface FlightReminder {
  flightNumber: string;
  airline: string;
  origin: string;
  destination: string;
  departureTime: string; 
  remainingTime: string;
  status: string;
  totalPaidBookings: number;
  totalUnpaidBookings: number;
}