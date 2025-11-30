// File: src/interfaces/bill.interface.ts

export interface Bill {
  billId: string;
  customerId: string;
  serviceName: string;
  serviceReferenceId: string;
  description: string;
  amount: number;
  // dueDate: string; // ISO Date String
  
  // PERBAIKAN: Ubah status dari String Union ke Integer/Number
  status: number; // 0 = UNPAID, 1 = PAID
  
  paymentTimestamp?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayBillRequest {
  couponCode?: string;
}

export interface BillFilters {
  // PERBAIKAN: Status di filter harus dikirim sebagai string (walaupun nilainya '0'/'1')
  // Tapi untuk kemudahan di UI, kita biarkan status string, nanti di BE dikonversi (sudah di BE)
  status?: string; 
  customerId?: string;
  serviceName?: string;
  sort?: string; 
}