export interface CouponResponse {
  couponId: string;
  couponName: string;
  couponCode: string; 
  percentOff: number;
  isUsed: boolean;
  purchasedAt: string;
  remainingPoints: number;
}