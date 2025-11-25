// Interface untuk satu item di chart
export interface FlightRevenueChartItem {
  flightId: string;
  totalRevenue: number;
  airlineName: string;
  originAirportCode: string
  destinationAirportCode: string
  totalBookings: number

}

// Interface untuk seluruh response dari API
export interface BookingStatsResponse {
  period: string;
  totalBookings: number;
  totalRevenue: number;
  topPerformingFlight: string;
  revenueChartData: FlightRevenueChartItem[];
}