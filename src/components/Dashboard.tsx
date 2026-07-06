import React, { useState } from 'react';
import { Booking, Stockist, Division, Company, AppNotification, StockRecord, Product } from '../types';
import { 
  BarChart3, 
  TrendingUp, 
  ShieldAlert, 
  Users, 
  Calendar, 
  CheckCircle, 
  Truck, 
  Clock, 
  Activity,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface DashboardProps {
  bookings: Booking[];
  stockists: Stockist[];
  divisions: Division[];
  companies: Company[];
  notifications: AppNotification[];
  stocks: StockRecord[];
  products: Product[];
  onUpdate: () => void;
  onClearNotifications: () => void;
  onRemoveNotification: (id: string) => void;
}

export default function Dashboard({
  bookings,
  stockists,
  divisions,
  companies,
  notifications,
  stocks,
  products,
  onUpdate,
  onClearNotifications,
  onRemoveNotification
}: DashboardProps) {
  const [selectedChartStockistId, setSelectedChartStockistId] = useState<string>(stockists[0]?.id || '');

  // Calculate statistics
  const totalBookings = bookings.length;
  const totalSales = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const activeStockistsCount = stockists.length;
  
  // Calculate how many stocks are currently below safety threshold
  const lowStockCount = stocks.filter(s => {
    const p = products.find(prod => prod.id === s.productId);
    if (!p) return false;
    return s.quantity < p.avgSalesQty * 0.5;
  }).length;

  const handleUpdateStatus = async (id: string, newStatus: 'Approved' | 'Dispatched') => {
    try {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        onUpdate();
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  // Compile data for division chart
  const divisionSales = divisions.map(div => {
    const totalDivSales = bookings
      .filter(b => b.divisionId === div.id)
      .reduce((sum, b) => sum + b.totalAmount, 0);
    return { name: div.name, sales: totalDivSales };
  });

  const maxDivisionSales = Math.max(...divisionSales.map(d => d.sales), 1);

  // Compile data for active OPSC Stockist stock chart
  const selectedChartStockist = stockists.find(s => s.id === selectedChartStockistId) || stockists[0];
  const stockistProductsWithStock = products.slice(0, 5).map(p => {
    const record = stocks.find(s => s.stockistId === selectedChartStockist?.id && s.productId === p.id);
    const stockQty = record ? record.quantity : 0;
    const safetyLimit = Math.ceil(p.avgSalesQty * 0.5);
    return {
      name: p.name.split(' ')[0], // short name
      stock: stockQty,
      safety: safetyLimit
    };
  });

  const maxStockVal = Math.max(...stockistProductsWithStock.map(s => Math.max(s.stock, s.safety)), 1);

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Bookings */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center gap-4 transition-all duration-300 hover:shadow-md">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Total POB Orders</span>
            <span className="text-3xl font-bold text-slate-900 font-mono leading-tight">{totalBookings}</span>
          </div>
        </div>

        {/* Total Sales */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center gap-4 transition-all duration-300 hover:shadow-md">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">POB Booking Value</span>
            <span className="text-3xl font-bold text-slate-900 font-mono leading-tight">₹{totalSales.toLocaleString()}</span>
          </div>
        </div>

        {/* Short stock alerts */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center gap-4 transition-all duration-300 hover:shadow-md">
          <div className={`p-3 rounded-lg ${lowStockCount > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-500'}`}>
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Shortage Items</span>
            <span className={`text-3xl font-bold font-mono leading-tight ${lowStockCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>
              {lowStockCount}
            </span>
          </div>
        </div>

        {/* Active stockists */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center gap-4 transition-all duration-300 hover:shadow-md">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Distributors</span>
            <span className="text-3xl font-bold text-slate-900 font-mono leading-tight">{activeStockistsCount}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Notifications & Audit logs */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Notifications Alert Panel */}
          {notifications.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-800">
                  <ShieldAlert className="w-5 h-5 text-red-600 animate-pulse" />
                  <h3 className="font-bold text-sm uppercase tracking-wider">Critical Stock Alerts</h3>
                </div>
                <button
                  onClick={onClearNotifications}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                {notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    className={`p-3 rounded-lg text-xs border flex items-start justify-between gap-3 ${
                      notif.type === 'critical' 
                        ? 'bg-red-50 border-red-100 text-red-800' 
                        : 'bg-amber-50 border-amber-100 text-amber-800'
                    }`}
                  >
                    <div className="flex gap-2.5">
                      <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${notif.type === 'critical' ? 'bg-red-500' : 'bg-amber-500'}`} />
                      <div>
                        <p className="font-semibold leading-relaxed">{notif.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {new Date(notif.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveNotification(notif.id)}
                      className="text-slate-450 hover:text-slate-600 font-bold"
                    >
                      Dismiss
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Core Analytics SVG Charts Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Chart 1: Sales by therapeutic division */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                POB Value by Therapeutic Division
              </h3>
              
              <div className="space-y-3.5 pt-2">
                {divisionSales.map(ds => {
                  const percent = Math.max(12, (ds.sales / maxDivisionSales) * 100);
                  return (
                    <div key={ds.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-650">{ds.name}</span>
                        <span className="font-bold text-slate-800 font-mono">₹{ds.sales.toLocaleString()}</span>
                      </div>
                      <div className="h-2.5 bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chart 2: Inventory Statement Vs safety thresholds */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-indigo-500" />
                  OPSC Stock Statements Audit
                </h3>
                
                <select
                  value={selectedChartStockistId}
                  onChange={(e) => setSelectedChartStockistId(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-550 focus:outline-none"
                >
                  {stockists.map(s => (
                    <option key={s.id} value={s.id}>{s.code}</option>
                  ))}
                </select>
              </div>

              {/* Graphical representation of stock vs safety limit */}
              <div className="space-y-4 pt-2">
                {stockistProductsWithStock.map((sp, i) => {
                  const stockPercent = (sp.stock / maxStockVal) * 100;
                  const safetyPercent = (sp.safety / maxStockVal) * 100;
                  return (
                    <div key={i} className="text-xs space-y-1">
                      <div className="flex justify-between font-semibold text-slate-650">
                        <span>{sp.name}</span>
                        <span className="font-mono">
                          Stock: <span className="font-bold text-slate-800">{sp.stock}</span> vs Safety: <span className="font-bold text-amber-600">{sp.safety}</span>
                        </span>
                      </div>
                      
                      {/* Stacked comparison line */}
                      <div className="relative h-2.5 bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                        {/* Safety boundary limit indicator */}
                        <div 
                          className="absolute h-full bg-amber-400"
                          style={{ width: `${safetyPercent}%`, opacity: 0.25 }}
                        />
                        {/* Current actual stock line */}
                        <div 
                          className={`absolute h-full rounded-full ${sp.stock < sp.safety ? 'bg-red-500' : 'bg-emerald-500'}`}
                          style={{ width: `${stockPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Recent POB Bookings Logs Audit Table */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Recent POB Bookings</h3>
              <span className="text-[10px] font-bold uppercase text-indigo-600 tracking-wider">Live Log</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs font-bold text-slate-400 uppercase border-b border-slate-100">
                    <th className="px-6 py-3">Booking ID / Date</th>
                    <th className="px-6 py-3">MR Name</th>
                    <th className="px-6 py-3">Supplying Stockist</th>
                    <th className="px-6 py-3 text-right">Value</th>
                    <th className="px-6 py-3 text-center">Status</th>
                    <th className="px-6 py-3 text-right">Action Grid</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-slate-100">
                  {bookings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                        No bookings found. Click "New Booking" to register one.
                      </td>
                    </tr>
                  ) : (
                    bookings.slice(0, 5).map(b => {
                      const st = stockists.find(s => s.id === b.stockistId);
                      return (
                        <tr key={b.id} className="hover:bg-slate-50/50 transition-colors text-xs">
                          <td className="px-6 py-4 font-mono text-slate-700">
                            <div>
                              <span className="font-bold">#POB-{b.id.substring(4, 8) || b.id.slice(-4)}</span>
                              <span className="text-[10px] text-slate-400 block mt-0.5">
                                {new Date(b.bookingDate).toLocaleDateString()}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-800">
                            {b.mrName}
                          </td>
                          <td className="px-6 py-4 font-medium text-slate-600">
                            {st ? st.name : 'Unknown'}
                          </td>
                          <td className="px-6 py-4 text-right font-bold font-mono text-slate-900">
                            ₹{b.totalAmount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-block px-2.5 py-1 text-[10px] font-bold rounded ${
                              b.status === 'Approved' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : b.status === 'Dispatched'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {b.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {b.status === 'Pending' && (
                                <button
                                  onClick={() => handleUpdateStatus(b.id, 'Approved')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded text-[10px] font-bold text-emerald-700 transition-all"
                                >
                                  <CheckCircle className="w-3 h-3" /> Approve
                                </button>
                              )}
                              {b.status === 'Approved' && (
                                <button
                                  onClick={() => handleUpdateStatus(b.id, 'Dispatched')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded text-[10px] font-bold text-indigo-700 transition-all"
                                >
                                  <Truck className="w-3 h-3" /> Dispatch
                                </button>
                              )}
                              {b.status === 'Dispatched' && (
                                <span className="text-[10px] text-slate-400 font-medium">Shipped</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Admin Custom Report Hint */}
            <div className="mt-auto p-4 bg-indigo-50 border-t border-indigo-100">
              <p className="text-xs text-indigo-700 italic">
                * Dashboard reports are fully customizable by Admin. Add headers and formulas in reports builder.
              </p>
            </div>
          </div>

        </div>

        {/* Right column: Quick facts, general statistics, list of stockists */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-500" />
              Regional Stockists Status
            </h3>
            
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1 text-xs">
              {stockists.map(st => {
                const stockistRecords = stocks.filter(s => s.stockistId === st.id);
                // check if they have any shortages
                const hasShortages = stockistRecords.some(s => {
                  const p = products.find(prod => prod.id === s.productId);
                  return p ? s.quantity < p.avgSalesQty * 0.5 : false;
                });

                return (
                  <div key={st.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-800">{st.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono">Code: {st.code} • Zone: {st.region}</p>
                    </div>

                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      hasShortages 
                        ? 'bg-amber-50 text-amber-700 border-amber-200' 
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {hasShortages ? 'Low Stock' : 'Optimal'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-indigo-900 text-white rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">System Factbook</span>
              <Activity className="w-4 h-4 text-indigo-300 animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-indigo-100">OPSC Supply Rules</h4>
              <p className="text-xs text-indigo-200 leading-relaxed opacity-90">
                Personal Order Booking (POB) calculations ensure active stock matches the standard average sales volume. 50% safety stock covers regular demand; falling below triggers warnings to dispatch orders immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
