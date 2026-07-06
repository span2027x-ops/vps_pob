import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { 
  INITIAL_COMPANIES, 
  INITIAL_DIVISIONS, 
  INITIAL_PRODUCTS, 
  INITIAL_STOCKISTS, 
  INITIAL_STOCK_RECORDS, 
  INITIAL_BOOKINGS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_REPORTS 
} from './src/mockData.js';
import { Company, Division, Product, Stockist, StockRecord, Booking, AppNotification, CustomReport } from './src/types.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Set up local file-based database for persistence on Hostinger VPS
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure database exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface DatabaseSchema {
  companies: Company[];
  divisions: Division[];
  products: Product[];
  stockists: Stockist[];
  stocks: StockRecord[];
  bookings: Booking[];
  notifications: AppNotification[];
  reports: CustomReport[];
  sheetsConfig: {
    webAppUrl: string; // Google Apps Script Web App URL
    syncEnabled: boolean;
    lastSynced: string;
  };
}

let db: DatabaseSchema = {
  companies: INITIAL_COMPANIES,
  divisions: INITIAL_DIVISIONS,
  products: INITIAL_PRODUCTS,
  stockists: INITIAL_STOCKISTS,
  stocks: INITIAL_STOCK_RECORDS,
  bookings: INITIAL_BOOKINGS,
  notifications: INITIAL_NOTIFICATIONS,
  reports: INITIAL_REPORTS,
  sheetsConfig: {
    webAppUrl: '',
    syncEnabled: false,
    lastSynced: 'Never'
  }
};

// Load or initialize DB
if (fs.existsSync(DB_FILE)) {
  try {
    const rawData = fs.readFileSync(DB_FILE, 'utf-8');
    db = JSON.parse(rawData);
    console.log('Database loaded successfully from file.');
  } catch (error) {
    console.error('Error loading database, initializing with default mock data.', error);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }
} else {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  console.log('Database file created with initial mock data.');
}

function saveDB() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error writing to database file:', error);
  }
}

// REST API Endpoints

// Companies
app.get('/api/companies', (req, res) => {
  res.json(db.companies);
});

app.post('/api/companies', (req, res) => {
  const newCompany: Company = req.body;
  if (!newCompany.id) newCompany.id = 'c_' + Date.now();
  db.companies.push(newCompany);
  saveDB();
  res.status(201).json(newCompany);
});

app.delete('/api/companies/:id', (req, res) => {
  const { id } = req.params;
  db.companies = db.companies.filter(c => c.id !== id);
  // Also clean up divisions
  db.divisions = db.divisions.filter(d => d.companyId !== id);
  saveDB();
  res.status(200).json({ message: 'Company deleted successfully' });
});

// Divisions
app.get('/api/divisions', (req, res) => {
  res.json(db.divisions);
});

app.post('/api/divisions', (req, res) => {
  const newDivision: Division = req.body;
  if (!newDivision.id) newDivision.id = 'd_' + Date.now();
  db.divisions.push(newDivision);
  saveDB();
  res.status(201).json(newDivision);
});

app.delete('/api/divisions/:id', (req, res) => {
  const { id } = req.params;
  db.divisions = db.divisions.filter(d => d.id !== id);
  // Clean up products
  db.products = db.products.filter(p => p.divisionId !== id);
  saveDB();
  res.status(200).json({ message: 'Division deleted successfully' });
});

// Products
app.get('/api/products', (req, res) => {
  res.json(db.products);
});

app.post('/api/products', (req, res) => {
  const newProduct: Product = req.body;
  if (!newProduct.id) newProduct.id = 'p_' + Date.now();
  db.products.push(newProduct);
  saveDB();
  res.status(201).json(newProduct);
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  db.products = db.products.filter(p => p.id !== id);
  // Clean up stocks
  db.stocks = db.stocks.filter(s => s.productId !== id);
  saveDB();
  res.status(200).json({ message: 'Product deleted' });
});

// Stockists
app.get('/api/stockists', (req, res) => {
  res.json(db.stockists);
});

app.post('/api/stockists', (req, res) => {
  const newStockist: Stockist = req.body;
  if (!newStockist.id) newStockist.id = 's_' + Date.now();
  db.stockists.push(newStockist);
  saveDB();
  res.status(201).json(newStockist);
});

app.delete('/api/stockists/:id', (req, res) => {
  const { id } = req.params;
  db.stockists = db.stockists.filter(s => s.id !== id);
  // Clean up stock records
  db.stocks = db.stocks.filter(s => s.stockistId !== id);
  saveDB();
  res.status(200).json({ message: 'Stockist deleted' });
});

// Stock Statements
app.get('/api/stocks', (req, res) => {
  res.json(db.stocks);
});

app.post('/api/stocks', (req, res) => {
  const records: StockRecord[] = Array.isArray(req.body) ? req.body : [req.body];
  
  records.forEach(record => {
    const key = `${record.stockistId}_${record.productId}`;
    const idx = db.stocks.findIndex(s => s.stockistId === record.stockistId && s.productId === record.productId);
    
    const recordWithId = {
      ...record,
      id: key,
      lastUpdated: new Date().toISOString()
    };
    
    if (idx > -1) {
      db.stocks[idx] = recordWithId;
    } else {
      db.stocks.push(recordWithId);
    }
  });

  saveDB();
  res.json({ message: 'Stock statements updated successfully', count: records.length });
});

// Bookings
app.get('/api/bookings', (req, res) => {
  res.json(db.bookings);
});

app.post('/api/bookings', (req, res) => {
  const newBooking: Booking = req.body;
  newBooking.id = newBooking.id || 'b_' + Date.now();
  newBooking.bookingDate = newBooking.bookingDate || new Date().toISOString();
  newBooking.status = newBooking.status || 'Pending';

  // Process the stock and calculate shortage / notifications
  const { stockistId, items } = newBooking;
  const stockist = db.stockists.find(s => s.id === stockistId);

  items.forEach(item => {
    const product = db.products.find(p => p.id === item.productId);
    if (!product) return;

    // Find the stock record for this stockist and product
    const stockIdx = db.stocks.findIndex(s => s.stockistId === stockistId && s.productId === item.productId);
    const currentStockQty = stockIdx > -1 ? db.stocks[stockIdx].quantity : 0;
    const postOrderStock = currentStockQty - item.quantity;

    // 1. Calculate and update stock
    if (stockIdx > -1) {
      db.stocks[stockIdx].quantity = Math.max(0, postOrderStock);
      db.stocks[stockIdx].lastUpdated = new Date().toISOString();
    } else {
      db.stocks.push({
        id: `${stockistId}_${item.productId}`,
        stockistId,
        productId: item.productId,
        quantity: Math.max(0, postOrderStock),
        lastUpdated: new Date().toISOString()
      });
    }

    // 2. Shortage alert check
    // If the postOrderStock drops below a threshold (e.g., product.avgSalesQty * 0.5 or 0.25)
    // or if it goes negative (which means we supplied but are now short)
    const safetyStockThreshold = product.avgSalesQty * 0.5; // safety threshold is 50% of monthly average

    if (postOrderStock < 0) {
      // Critical item shortage notification
      const alertMsg = `${stockist?.name || 'Stockist'} is short by ${Math.abs(postOrderStock)} units for ${product.name} after supplying booking ${newBooking.id}. Current stock is 0. Please dispatch stocks immediately to maintain average.`;
      
      db.notifications.unshift({
        id: 'n_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        type: 'critical',
        message: alertMsg,
        timestamp: new Date().toISOString(),
        stockistId,
        productId: item.productId,
        currentStock: currentStockQty,
        postOrderStock: 0
      });
    } else if (postOrderStock < safetyStockThreshold) {
      // Warning threshold notification
      const alertMsg = `${stockist?.name || 'Stockist'} stock for ${product.name} is now low (${postOrderStock} units left) after booking ${newBooking.id}. Average monthly sales is ${product.avgSalesQty} units. Order more to maintain safety margin.`;
      
      db.notifications.unshift({
        id: 'n_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        type: 'warning',
        message: alertMsg,
        timestamp: new Date().toISOString(),
        stockistId,
        productId: item.productId,
        currentStock: currentStockQty,
        postOrderStock
      });
    }
  });

  db.bookings.unshift(newBooking);
  saveDB();
  res.status(201).json({ booking: newBooking, stocks: db.stocks, notifications: db.notifications });
});

app.post('/api/bookings/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const booking = db.bookings.find(b => b.id === id);
  if (booking) {
    booking.status = status;
    saveDB();
    res.json(booking);
  } else {
    res.status(404).json({ error: 'Booking not found' });
  }
});

// Notifications
app.get('/api/notifications', (req, res) => {
  res.json(db.notifications);
});

app.post('/api/notifications/clear', (req, res) => {
  db.notifications = [];
  saveDB();
  res.json({ message: 'All notifications cleared' });
});

app.delete('/api/notifications/:id', (req, res) => {
  const { id } = req.params;
  db.notifications = db.notifications.filter(n => n.id !== id);
  saveDB();
  res.json({ message: 'Notification deleted' });
});

// Reports (Saved Configurations)
app.get('/api/reports', (req, res) => {
  res.json(db.reports);
});

app.post('/api/reports', (req, res) => {
  const newReport: CustomReport = req.body;
  if (!newReport.id) newReport.id = 'rep_' + Date.now();
  newReport.createdAt = newReport.createdAt || new Date().toISOString();
  db.reports.push(newReport);
  saveDB();
  res.status(201).json(newReport);
});

app.delete('/api/reports/:id', (req, res) => {
  const { id } = req.params;
  db.reports = db.reports.filter(r => r.id !== id);
  saveDB();
  res.json({ message: 'Report config deleted' });
});

// Google Sheets Sync Configuration
app.get('/api/sheets-config', (req, res) => {
  res.json(db.sheetsConfig);
});

app.post('/api/sheets-config', (req, res) => {
  db.sheetsConfig = {
    ...db.sheetsConfig,
    ...req.body
  };
  saveDB();
  res.json(db.sheetsConfig);
});

// Direct Apps Script Push/Pull Trigger
app.post('/api/sync-sheets', async (req, res) => {
  const { webAppUrl, action } = req.body; // action: 'push' or 'pull'
  
  if (!webAppUrl) {
    return res.status(400).json({ error: 'Google Sheets Apps Script URL is required.' });
  }

  try {
    if (action === 'push') {
      // Send the entire local DB state to the Google sheet
      const response = await fetch(webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'push',
          data: {
            companies: db.companies,
            divisions: db.divisions,
            products: db.products,
            stockists: db.stockists,
            stocks: db.stocks,
            bookings: db.bookings
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Google Apps Script responded with ${response.status}`);
      }

      db.sheetsConfig.lastSynced = new Date().toISOString();
      db.sheetsConfig.webAppUrl = webAppUrl;
      db.sheetsConfig.syncEnabled = true;
      saveDB();

      return res.json({ success: true, message: 'Successfully exported and synchronized all data to Google Sheets!' });
    } else {
      // Pull state from Google Sheet
      const response = await fetch(`${webAppUrl}?action=pull`);
      
      if (!response.ok) {
        throw new Error(`Google Apps Script responded with ${response.status}`);
      }

      const externalData = await response.json();
      
      if (externalData && typeof externalData === 'object') {
        if (externalData.companies) db.companies = externalData.companies;
        if (externalData.divisions) db.divisions = externalData.divisions;
        if (externalData.products) db.products = externalData.products;
        if (externalData.stockists) db.stockists = externalData.stockists;
        if (externalData.stocks) db.stocks = externalData.stocks;
        if (externalData.bookings) db.bookings = externalData.bookings;
        
        db.sheetsConfig.lastSynced = new Date().toISOString();
        db.sheetsConfig.webAppUrl = webAppUrl;
        db.sheetsConfig.syncEnabled = true;
        saveDB();

        return res.json({ success: true, message: 'Successfully imported and synchronized all data from Google Sheets!' });
      } else {
        throw new Error('Received invalid data structure from Google Sheets.');
      }
    }
  } catch (error: any) {
    console.error('Google Sheets Sync Error:', error);
    return res.status(500).json({ 
      error: 'Google Sheets Sync failed. Check if Apps Script is correctly deployed, public access is enabled, and URL is correct.',
      details: error.message 
    });
  }
});

// Serve frontend assets and hook Vite in dev mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`POB Server running on port ${PORT}`);
  });
}

startServer();
