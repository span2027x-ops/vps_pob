import { Company, Division, Product, Stockist, StockRecord, Booking, AppNotification, CustomReport } from './types';

export const INITIAL_COMPANIES: Company[] = [
  { id: 'c1', name: 'Omni Pharms Ltd', code: 'OPL' },
  { id: 'c2', name: 'Zydus Nexus', code: 'ZYN' }
];

export const INITIAL_DIVISIONS: Division[] = [
  { id: 'd1', companyId: 'c1', name: 'Derma Care', code: 'DERM' },
  { id: 'd2', companyId: 'c1', name: 'Cardio Vas', code: 'CARD' },
  { id: 'd3', companyId: 'c2', name: 'Neuro Mind', code: 'NEUR' },
  { id: 'd4', companyId: 'c2', name: 'Pediatric Plus', code: 'PEDI' }
];

export const INITIAL_PRODUCTS: Product[] = [
  // Derma Care (d1)
  { id: 'p1', divisionId: 'd1', name: 'GlowDerm Cream 20g', code: 'GD01', packSize: '20g Tube', price: 150, avgSalesQty: 200 },
  { id: 'p2', divisionId: 'd1', name: 'Suncare Gel SPF50', code: 'SC02', packSize: '50ml', price: 320, avgSalesQty: 150 },
  { id: 'p3', divisionId: 'd1', name: 'AcneFree Wash 100ml', code: 'AF03', packSize: '100ml Bottle', price: 180, avgSalesQty: 250 },
  
  // Cardio Vas (d2)
  { id: 'p4', divisionId: 'd2', name: 'Atorvas 10mg Tab', code: 'AT10', packSize: '10x10 Tabs', price: 90, avgSalesQty: 500 },
  { id: 'p5', divisionId: 'd2', name: 'Clopid 75mg Tab', code: 'CP75', packSize: '10x10 Tabs', price: 120, avgSalesQty: 400 },
  { id: 'p6', divisionId: 'd2', name: 'Metop 25mg Tab', code: 'MT25', packSize: '14 Tabs', price: 80, avgSalesQty: 300 },
  
  // Neuro Mind (d3)
  { id: 'p7', divisionId: 'd3', name: 'Gabaneur 300mg Cap', code: 'GB30', packSize: '10x10 Caps', price: 210, avgSalesQty: 180 },
  { id: 'p8', divisionId: 'd3', name: 'Solpit 10mg Tab', code: 'SP10', packSize: '10x15 Tabs', price: 110, avgSalesQty: 220 },
  
  // Pediatric Plus (d4)
  { id: 'p9', divisionId: 'd4', name: 'FeverAway Susp 60ml', code: 'FA60', packSize: '60ml Bottle', price: 65, avgSalesQty: 600 },
  { id: 'p10', divisionId: 'd4', name: 'MultiVit Drops 15ml', code: 'MV15', packSize: '15ml Dropper', price: 85, avgSalesQty: 450 }
];

export const INITIAL_STOCKISTS: Stockist[] = [
  { id: 's1', name: 'Mahadev Pharma', code: 'ST01', contact: '+91 98765 43210', region: 'East', address: '12, Netaji Subhas Rd, Kolkata' },
  { id: 's2', name: 'Balaji Drug House', code: 'ST02', contact: '+91 98765 43211', region: 'West', address: '45, Station Rd, Mumbai' },
  { id: 's3', name: 'Krishna Medicine Agencies', code: 'ST03', contact: '+91 98765 43212', region: 'North', address: '88, Chandni Chowk, Delhi' },
  { id: 's4', name: 'Apex Healthcare Distributors', code: 'ST04', contact: '+91 98765 43213', region: 'South', address: '102, Anna Salai, Chennai' }
];

export const INITIAL_STOCK_RECORDS: StockRecord[] = [
  // Mahadev Pharma (s1)
  { id: 's1_p1', stockistId: 's1', productId: 'p1', quantity: 180, lastUpdated: '2026-07-05T12:00:00Z' },
  { id: 's1_p2', stockistId: 's1', productId: 'p2', quantity: 120, lastUpdated: '2026-07-05T12:00:00Z' },
  { id: 's1_p3', stockistId: 's1', productId: 'p3', quantity: 240, lastUpdated: '2026-07-05T12:00:00Z' },
  { id: 's1_p4', stockistId: 's1', productId: 'p4', quantity: 600, lastUpdated: '2026-07-05T12:00:00Z' },
  { id: 's1_p5', stockistId: 's1', productId: 'p5', quantity: 450, lastUpdated: '2026-07-05T12:00:00Z' },
  { id: 's1_p9', stockistId: 's1', productId: 'p9', quantity: 40, lastUpdated: '2026-07-05T12:00:00Z' }, // Very Low! Avg sales 600

  // Balaji Drug House (s2)
  { id: 's2_p1', stockistId: 's2', productId: 'p1', quantity: 50, lastUpdated: '2026-07-04T15:30:00Z' }, // Low! Avg sales 200
  { id: 's2_p2', stockistId: 's2', productId: 'p2', quantity: 10, lastUpdated: '2026-07-04T15:30:00Z' }, // Critical! Avg sales 150
  { id: 's2_p3', stockistId: 's2', productId: 'p3', quantity: 300, lastUpdated: '2026-07-04T15:30:00Z' },
  { id: 's2_p5', stockistId: 's2', productId: 'p5', quantity: 500, lastUpdated: '2026-07-04T15:30:00Z' },
  { id: 's2_p7', stockistId: 's2', productId: 'p7', quantity: 210, lastUpdated: '2026-07-04T15:30:00Z' },

  // Krishna Medicine Agencies (s3)
  { id: 's3_p4', stockistId: 's3', productId: 'p4', quantity: 550, lastUpdated: '2026-07-05T10:15:00Z' },
  { id: 's3_p5', stockistId: 's3', productId: 'p5', quantity: 80, lastUpdated: '2026-07-05T10:15:00Z' }, // Low! Avg sales 400
  { id: 's3_p7', stockistId: 's3', productId: 'p7', quantity: 190, lastUpdated: '2026-07-05T10:15:00Z' },
  { id: 's3_p8', stockistId: 's3', productId: 'p8', quantity: 250, lastUpdated: '2026-07-05T10:15:00Z' },
  { id: 's3_p10', stockistId: 's3', productId: 'p10', quantity: 480, lastUpdated: '2026-07-05T10:15:00Z' },

  // Apex Healthcare (s4)
  { id: 's4_p1', stockistId: 's4', productId: 'p1', quantity: 300, lastUpdated: '2026-07-03T09:45:00Z' },
  { id: 's4_p4', stockistId: 's4', productId: 'p4', quantity: 1200, lastUpdated: '2026-07-03T09:45:00Z' },
  { id: 's4_p6', stockistId: 's4', productId: 'p6', quantity: 350, lastUpdated: '2026-07-03T09:45:00Z' },
  { id: 's4_p9', stockistId: 's4', productId: 'p9', quantity: 720, lastUpdated: '2026-07-03T09:45:00Z' }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    bookingDate: '2026-07-05T14:30:00Z',
    mrName: 'Rahul Sharma',
    stockistId: 's1',
    companyId: 'c1',
    divisionId: 'd1',
    items: [
      { productId: 'p1', quantity: 30, price: 150 },
      { productId: 'p2', quantity: 20, price: 320 }
    ],
    totalAmount: 10900,
    status: 'Approved'
  },
  {
    id: 'b2',
    bookingDate: '2026-07-05T16:00:00Z',
    mrName: 'Amit Mishra',
    stockistId: 's3',
    companyId: 'c1',
    divisionId: 'd2',
    items: [
      { productId: 'p4', quantity: 100, price: 90 },
      { productId: 'p5', quantity: 50, price: 120 }
    ],
    totalAmount: 15000,
    status: 'Pending'
  },
  {
    id: 'b3',
    bookingDate: '2026-07-04T11:15:00Z',
    mrName: 'Priya Patel',
    stockistId: 's2',
    companyId: 'c2',
    divisionId: 'd3',
    items: [
      { productId: 'p7', quantity: 40, price: 210 }
    ],
    totalAmount: 8400,
    status: 'Approved'
  },
  {
    id: 'b4',
    bookingDate: '2026-07-03T10:00:00Z',
    mrName: 'Vikas Gupta',
    stockistId: 's4',
    companyId: 'c2',
    divisionId: 'd4',
    items: [
      { productId: 'p9', quantity: 150, price: 65 },
      { productId: 'p10', quantity: 80, price: 85 }
    ],
    totalAmount: 16550,
    status: 'Dispatched'
  }
];

export const INITIAL_REPORTS: CustomReport[] = [
  {
    id: 'rep1',
    name: 'Monthly Sales Summary',
    selectedHeaders: ['id', 'bookingDate', 'mrName', 'stockistId', 'divisionId', 'totalAmount', 'status'],
    formulas: [
      { id: 'f1', label: 'Total Booking Value', type: 'sum', column: 'totalAmount' },
      { id: 'f2', label: 'Average Booking Value', type: 'average', column: 'totalAmount' }
    ],
    createdAt: '2026-07-05T18:00:00Z'
  },
  {
    id: 'rep2',
    name: 'Pending Bookings Audit',
    selectedHeaders: ['id', 'bookingDate', 'mrName', 'stockistId', 'totalAmount'],
    formulas: [
      { id: 'f3', label: 'Sum of Pending', type: 'sum', column: 'totalAmount' }
    ],
    createdAt: '2026-07-06T02:30:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    type: 'critical',
    message: 'Balaji Drug House is critically short on Suncare Gel SPF50 (Stock: 10 units). Average monthly sales is 150 units. Order immediately.',
    timestamp: '2026-07-06T09:12:00Z',
    stockistId: 's2',
    productId: 'p2',
    currentStock: 10,
    postOrderStock: 10
  },
  {
    id: 'n2',
    type: 'warning',
    message: 'Mahadev Pharma stock for FeverAway Susp 60ml is below safety threshold (Stock: 40 units). Average monthly sales is 600 units.',
    timestamp: '2026-07-06T09:45:00Z',
    stockistId: 's1',
    productId: 'p9',
    currentStock: 40,
    postOrderStock: 40
  },
  {
    id: 'n3',
    type: 'warning',
    message: 'Krishna Medicine Agencies stock for Clopid 75mg Tab is below safety threshold (Stock: 80 units). Average monthly sales is 400 units.',
    timestamp: '2026-07-06T10:00:00Z',
    stockistId: 's3',
    productId: 'p5',
    currentStock: 80,
    postOrderStock: 80
  }
];
