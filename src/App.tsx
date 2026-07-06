import React, { useState, useEffect } from 'react';
import { Company, Division, Product, Stockist, StockRecord, Booking, AppNotification, CustomReport } from './types';
import Dashboard from './components/Dashboard';
import BookingForm from './components/BookingForm';
import StockStatements from './components/StockStatements';
import ReportBuilder from './components/ReportBuilder';
import AdminSetup from './components/AdminSetup';
import SyncConfig from './components/SyncConfig';
import { 
  BarChart3, 
  ShoppingBag, 
  FileSpreadsheet, 
  FileBarChart2, 
  Settings, 
  Link, 
  Clock, 
  ArrowUpDown, 
  Globe,
  Menu,
  X,
  Bell
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'booking' | 'stocks' | 'reports' | 'admin' | 'sync'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // App state
  const [companies, setCompanies] = useState<Company[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stockists, setStockists] = useState<Stockist[]>([]);
  const [stocks, setStocks] = useState<StockRecord[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [savedReports, setSavedReports] = useState<CustomReport[]>([]);
  const [sheetsSyncEnabled, setSheetsSyncEnabled] = useState(false);
  const [lastSynced, setLastSynced] = useState('Never');

  const [isLoading, setIsLoading] = useState(true);

  // System clock state
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch all states from local Express REST APIs
  const fetchAllData = async () => {
    try {
      const [
        resComp, resDiv, resProd, resSt, resStocks, resBookings, resNotif, resRep, resConfig
      ] = await Promise.all([
        fetch('/api/companies'),
        fetch('/api/divisions'),
        fetch('/api/products'),
        fetch('/api/stockists'),
        fetch('/api/stocks'),
        fetch('/api/bookings'),
        fetch('/api/notifications'),
        fetch('/api/reports'),
        fetch('/api/sheets-config')
      ]);

      const [
        dataComp, dataDiv, dataProd, dataSt, dataStocks, dataBookings, dataNotif, dataRep, dataConfig
      ] = await Promise.all([
        resComp.json(),
        resDiv.json(),
        resProd.json(),
        resSt.json(),
        resStocks.json(),
        resBookings.json(),
        resNotif.json(),
        resRep.json(),
        resConfig.json()
      ]);

      setCompanies(dataComp);
      setDivisions(dataDiv);
      setProducts(dataProd);
      setStockists(dataSt);
      setStocks(dataStocks);
      setBookings(dataBookings);
      setNotifications(dataNotif);
      setSavedReports(dataRep);
      setSheetsSyncEnabled(dataConfig.syncEnabled);
      setLastSynced(dataConfig.lastSynced);
    } catch (err) {
      console.error('Error fetching data from full-stack server endpoints:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleClearNotifications = async () => {
    try {
      const res = await fetch('/api/notifications/clear', { method: 'POST' });
      if (res.ok) {
        setNotifications([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveNotification = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
            Loading POB Enterprise System...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans text-slate-900">
      
      {/* Sidebar Navigation - Left Column */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-300 lg:translate-x-0 lg:static lg:h-screen ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      } no-print shrink-0`}>
        <div className="p-6 flex flex-col h-full">
          
          {/* Logo & Platform Info */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white">P</div>
              <span className="text-xl font-bold tracking-tight text-white">POB Master Pro</span>
            </div>
            {/* Close button on mobile */}
            <button 
              onClick={() => setMobileMenuOpen(false)} 
              className="lg:hidden p-1 hover:bg-slate-800 rounded-lg text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 flex-1">
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'dashboard' 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md' 
                  : 'hover:bg-slate-800 text-slate-300'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => { setActiveTab('booking'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'booking' 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md' 
                  : 'hover:bg-slate-800 text-slate-300'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>New Booking</span>
            </button>

            <button
              onClick={() => { setActiveTab('stocks'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'stocks' 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md' 
                  : 'hover:bg-slate-800 text-slate-300'
              }`}
            >
              <FileSpreadsheet className="w-5 h-5" />
              <span>OPSC Stock</span>
            </button>

            <button
              onClick={() => { setActiveTab('reports'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'reports' 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md' 
                  : 'hover:bg-slate-800 text-slate-300'
              }`}
            >
              <FileBarChart2 className="w-5 h-5" />
              <span>Reports</span>
            </button>

            <button
              onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'admin' 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md' 
                  : 'hover:bg-slate-800 text-slate-300'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>Catalog Setup</span>
            </button>

            <button
              onClick={() => { setActiveTab('sync'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'sync' 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md' 
                  : 'hover:bg-slate-800 text-slate-300'
              }`}
            >
              <ArrowUpDown className="w-5 h-5" />
              <span>Sheets Sync</span>
            </button>
          </nav>

          {/* Admin user info footer */}
          <div className="mt-auto pt-6 border-t border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500/25 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold text-sm">
                AD
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">Admin User</p>
                <p className="text-xs text-slate-500 truncate">System Control</p>
              </div>
            </div>
          </div>

        </div>
      </aside>

      {/* Backdrop overlay for mobile sidebar */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)} 
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" 
        />
      )}

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-screen lg:overflow-hidden">
        
        {/* Header Bar */}
        <header className="h-16 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8 shadow-xs no-print">
          <div className="flex items-center gap-4">
            {/* Mobile menu toggle */}
            <button 
              onClick={() => setMobileMenuOpen(true)} 
              className="lg:hidden p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>

            <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight capitalize">
              {activeTab === 'dashboard' && 'Operations Dashboard'}
              {activeTab === 'booking' && 'Personal Order Booking (POB)'}
              {activeTab === 'stocks' && 'OPSC Stock Statements'}
              {activeTab === 'reports' && 'Custom Reports Builder'}
              {activeTab === 'admin' && 'Enterprise Catalog Setup'}
              {activeTab === 'sync' && 'Google Sheets Synchronization'}
            </h2>
            <span className="hidden sm:inline-flex px-3 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-full uppercase">
              System Live
            </span>
          </div>

          {/* Clock, Sync & Quick Action */}
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* Clock & Sync metadata info */}
            <div className="hidden md:flex items-center gap-3 text-xs font-semibold text-slate-500">
              <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-150">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-mono">{currentTime.toLocaleTimeString()}</span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-150">
                <Link className="w-3.5 h-3.5 text-slate-400" />
                <span>Google Sheets:</span>
                <span className={`flex items-center gap-1 font-bold ${sheetsSyncEnabled ? 'text-emerald-600' : 'text-slate-450'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${sheetsSyncEnabled ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                  {sheetsSyncEnabled ? 'Linked' : 'Off'}
                </span>
              </div>
            </div>

            {/* Notification Badge indicator / Trigger button */}
            {activeTab !== 'dashboard' && notifications.length > 0 && (
              <button 
                onClick={() => setActiveTab('dashboard')} 
                className="p-2 text-slate-400 hover:text-slate-650 relative rounded-lg hover:bg-slate-100"
                title="Critical Stock Alerts"
              >
                <Bell className="w-5 h-5 text-red-500 animate-pulse" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full ring-2 ring-white animate-ping"></span>
              </button>
            )}

            {/* Quick Action Button to toggle to New Booking */}
            {activeTab !== 'booking' && (
              <button 
                onClick={() => setActiveTab('booking')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 shadow-sm transition-all"
              >
                <span>+ New Booking</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Work Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
          <div className="max-w-7xl mx-auto pb-12">
            {activeTab === 'dashboard' && (
              <Dashboard
                bookings={bookings}
                stockists={stockists}
                divisions={divisions}
                companies={companies}
                notifications={notifications}
                stocks={stocks}
                products={products}
                onUpdate={fetchAllData}
                onClearNotifications={handleClearNotifications}
                onRemoveNotification={handleRemoveNotification}
              />
            )}

            {activeTab === 'booking' && (
              <BookingForm
                companies={companies}
                divisions={divisions}
                products={products}
                stockists={stockists}
                stocks={stocks}
                onBookingSubmitted={fetchAllData}
              />
            )}

            {activeTab === 'stocks' && (
              <StockStatements
                companies={companies}
                divisions={divisions}
                products={products}
                stockists={stockists}
                stocks={stocks}
                onUpdate={fetchAllData}
              />
            )}

            {activeTab === 'reports' && (
              <ReportBuilder
                bookings={bookings}
                stockists={stockists}
                divisions={divisions}
                companies={companies}
                products={products}
                savedReports={savedReports}
                onUpdate={fetchAllData}
              />
            )}

            {activeTab === 'admin' && (
              <AdminSetup
                companies={companies}
                divisions={divisions}
                products={products}
                stockists={stockists}
                onUpdate={fetchAllData}
              />
            )}

            {activeTab === 'sync' && (
              <SyncConfig
                onSyncComplete={fetchAllData}
              />
            )}
          </div>
        </div>

        {/* Global Footer (Inside Content Area, No Print) */}
        <footer className="bg-white border-t border-slate-150 py-3.5 px-8 text-center text-xs font-semibold text-slate-400 no-print flex flex-col sm:flex-row justify-between items-center gap-2 shrink-0">
          <p>© 2026 Personal Order Booking (POB) System • Built for Scalability • Zero Cost Sheets Integration</p>
          <p className="italic text-indigo-500 font-mono tracking-wider text-[10px]">Geometric Balance Theme</p>
        </footer>

      </div>
    </div>
  );
}
