export interface Bill {
  billId: string;
  customerId: string;
  serviceName: string;
  serviceReferenceId: string;
  description: string;
  amount: number;
  // dueDate: string; // ISO Date String
  status: 'UNPAID' | 'PAID';
  paymentTimestamp?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayBillRequest {
  couponCode?: string;
}

export interface BillFilters {
  status?: string;
  customerId?: string;
  serviceName?: string;
  sort?: string; 
}