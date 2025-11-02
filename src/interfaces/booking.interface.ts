export interface Booking {
  id: string;
  flightId: string;
  flightNumber: string;
  originAirportCode: string;
  destinationAirportCode: string;
  classType: string;
  contactEmail: string;
  contactPhone: string;
  passengerCount: number;
  status: string;
  totalPrice: number;
  departureTime: string;
  createdAt: string;
  updatedAt: string;
  passengers: Passenger[];
  isDeleted: boolean; // <-- 1. TAMBAHKAN INI
}

export interface Passenger {
  id: string;
  fullName: string;
  birthDate: string;
  gender: string;
  idPassport: string;
  seatCode: string;
}

export interface BookingFilters {
  flightNumber: string;
  status: string;
  email: string;
  search: string;
  showInactive: boolean;
}

export interface BookingCreateRequest {
  flightId: string;
  classFlightId: number;
  contactEmail: string;
  contactPhone: string;
  passengerCount: number;
  passengers: PassengerCreateRequest[];
}

export interface PassengerCreateRequest {
  fullName: string;
  birthDate: string;
  gender: number;
  idPassport: string;
  seatCode: string;
}

export interface BookingStats {
  totalBookings: number; 
  paidBookings: number;   
  unpaidBookings: number;  
}

export interface BookingDetail extends Booking {

}