export interface Company {
  id: string;
  name: string;
  code: string;
}

export interface Division {
  id: string;
  companyId: string;
  name: string;
  code: string;
}

export interface Product {
  id: string;
  divisionId: string;
  name: string;
  code: string;
  packSize: string;
  price: number;
  avgSalesQty: number; // For average safety stock calculations
}

export interface Stockist {
  id: string;
  name: string;
  code: string;
  contact: string;
  region: string;
  address: string;
}

// OPSC Stock Statement
export interface StockRecord {
  id: string; // stockistId_productId
  stockistId: string;
  productId: string;
  quantity: number;
  lastUpdated: string;
}

export interface BookingItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface Booking {
  id: string;
  bookingDate: string;
  mrName: string;
  stockistId: string;
  companyId: string;
  divisionId: string;
  items: BookingItem[];
  totalAmount: number;
  status: 'Pending' | 'Approved' | 'Dispatched';
}

export interface AppNotification {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: string;
  stockistId?: string;
  productId?: string;
  currentStock?: number;
  postOrderStock?: number;
}

export interface CustomReport {
  id: string;
  name: string;
  selectedHeaders: string[]; // ['date', 'mrName', 'stockistName', 'company', 'division', 'totalAmount']
  formulas: {
    id: string;
    label: string;
    type: 'sum' | 'average' | 'count';
    column: string; // e.g., 'totalAmount' or 'itemsCount'
  }[];
  createdAt: string;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  syncEnabled: boolean;
  lastSynced: string;
}

export interface DashboardStats {
  totalBookings: number;
  totalSales: number;
  shortStockAlertsCount: number;
  activeStockistsCount: number;
}
