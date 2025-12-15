export interface CalculationResult {
  sellingPrice: number;
  mrp: number;
  couponPercentage: number;
  discountAmount: number;
  finalCustomerPrice: number;
  finalProfit: number;
  isLoss: boolean;
  isProfitReduced: boolean;
}

export interface PriceInputState {
  buyingPrice: number | '';
  desiredProfit: number | '';
  couponPercentage: number | '';
}