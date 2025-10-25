import type { Seat } from "./seat.interface";

export interface ClassFlight {
  id: number;
  classType: string;
  seatCapacity: number;
  availableSeats: number;
  price: number;
}


export interface ClassFlightCreate {
  classType: string;
  seatCapacity: number;
  price: number;
}


export interface ClassFlightDetail extends ClassFlight {
  bookedSeats: number;
  occupancyRate: number;
  seats: Seat[];
}