export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  city: string;
  leadDays: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  supplierId: string;
  qtyKg: number;
  minStockKg: number;
  costPrice: number;
  sellPrice: number;
  marketRate: number;
  mfgDate: string;
  expiryDate: string;
  emoji: string;
  bg: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  qtyKg: number;
  unitPrice: number;
  costPrice: number;
}

export interface SaleTransaction {
  id: string;
  date: string;
  customer: string;
  discountPct: number;
  subtotal: number;
  total: number;
  items: SaleItem[];
}

export interface ForecastResult {
  sufficient: boolean;
  nonZeroDays: number;
  avgDailyKg: number;
  d7: number;
  d15: number;
  d30: number;
  confidence: number;
  shortageDays: number | null;
  suggestedOrderKg: number;
  trend: string;
}

export type ActiveTab =
  | 'dashboard'
  | 'inventory'
  | 'forecast'
  | 'deadstock'
  | 'profit'
  | 'simulator'
  | 'reorders'
  | 'expiry'
  | 'sales'
  | 'purchases'
  | 'copilot'
  | 'reports';
