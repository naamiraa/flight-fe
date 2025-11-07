/**
 * data penumpang yang sudah di-book, 
 * sm kursinya.
 */
export interface BookedPassenger {
  id: string;
  fullName: string;
  birthDate: string;
  gender: string;
  idPassport: string;
  seatCode: string;
}

/**
 * data booking utama
 */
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
  passengers: BookedPassenger[]; 
  isDeleted: boolean;

  // ini buat data2 yg td blm ada
  airlineName: string;
  aircraftType: string;
  arrivalTime: string;
  terminal: string;
  gate: string;
  baggageAllowance: number;
  flightStatus: string;
}

export interface BookingFilters {
  flightNumber: string;
  status: string;
  email: string;
  search: string;
  showActiveOnly: boolean;
}

export interface BookingStats {
  totalBookings: number; 
  paidBookings: number;   
  unpaidBookings: number;   
}

/**
 * Request untuk milih penumpang & kursi
 */
export interface PassengerBookingRequest {
  passengerId: string;
  seatCode: string;
}

/**
 * Request utama untuk create booking
 */
export interface BookingCreateRequest {
  flightId: string;
  classFlightId: number;
  contactEmail: string;
  contactPhone: string;
  passengers: PassengerBookingRequest[];
}


export interface BookingUpdateRequest {
  contactEmail: string;
  contactPhone: string;
  classFlightId?: number;
  passengers: PassengerBookingRequest[];
}


export interface BookingDetail extends Booking {
}