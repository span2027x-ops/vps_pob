import React, { useState, useEffect } from 'react';
import { Stockist, Product, StockRecord, Company, Division } from '../types';
import { PackageOpen, Edit2, Check, AlertTriangle, ShieldCheck, ArrowUpRight, Search, FileDown } from 'lucide-react';

interface StockStatementsProps {
  companies: Company[];
  divisions: Division[];
  products: Product[];
  stockists: Stockist[];
  stocks: StockRecord[];
  onUpdate: () => void;
}

export default function StockStatements({
  companies,
  divisions,
  products,
  stockists,
  stocks,
  onUpdate
}: StockStatementsProps) {
  const [selectedStockistId, setSelectedStockistId] = useState<string>('');
  const [editingStocks, setEditingStocks] = useState<{ [productId: string]: number }>({});
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivisionFilter, setSelectedDivisionFilter] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (stockists.length > 0 && !selectedStockistId) {
      setSelectedStockistId(stockists[0].id);
    }
  }, [stockists, selectedStockistId]);

  // Load selected stockist's stocks into local edit state
  useEffect(() => {
    if (selectedStockistId) {
      const localState: { [productId: string]: number } = {};
      products.forEach(p => {
        const record = stocks.find(s => s.stockistId === selectedStockistId && s.productId === p.id);
        localState[p.id] = record ? record.quantity : 0;
      });
      setEditingStocks(localState);
      setIsEditing(false);
    }
  }, [selectedStockistId, stocks, products]);

  const handleStockQtyChange = (productId: string, val: string) => {
    const parsed = parseInt(val, 10);
    setEditingStocks(prev => ({
      ...prev,
      [productId]: isNaN(parsed) ? 0 : Math.max(0, parsed)
    }));
  };

  const handleSaveStocks = async () => {
    const payload = Object.entries(editingStocks).map(([productId, quantity]) => ({
      stockistId: selectedStockistId,
      productId,
      quantity
    }));

    try {
      const res = await fetch('/api/stocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'OPSC Stock Statements successfully updated!' });
        setIsEditing(false);
        onUpdate();
        setTimeout(() => setMessage(null), 3000);
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to update stock records.' });
    }
  };

  const handleExportCSV = () => {
    const activeStockist = stockists.find(s => s.id === selectedStockistId);
    if (!activeStockist) return;

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'OPSC Stock Statement\n';
    csvContent += `Stockist: ${activeStockist.name} (${activeStockist.code})\n`;
    csvContent += `Generated At: ${new Date().toLocaleString()}\n\n`;
    csvContent += 'Product Code,Product Name,Pack Size,Current Stock Qty,Average Sales Qty,Safety Target,Status\n';

    filteredProducts.forEach(p => {
      const currentQty = editingStocks[p.id] || 0;
      const threshold = p.avgSalesQty * 0.5;
      let status = 'HEALTHY';
      if (currentQty === 0) status = 'NIL STOCK';
      else if (currentQty < threshold) status = 'LOW STOCK';

      csvContent += `"${p.code}","${p.name}","${p.packSize}",${currentQty},${p.avgSalesQty},${threshold},"${status}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${activeStockist.code}_Stock_Statement_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedStockist = stockists.find(s => s.id === selectedStockistId);

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiv = selectedDivisionFilter ? p.divisionId === selectedDivisionFilter : true;
    return matchesSearch && matchesDiv;
  });

  return (
    <div className="space-y-6">
      {/* Top Controller Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-800">OPSC Stock Statements</h2>
            <p className="text-sm text-slate-500">View and audit current distributor product holdings.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 flex-1 md:flex-initial">
              <label className="text-xs font-semibold text-slate-400 uppercase whitespace-nowrap">Distributor:</label>
              <select
                value={selectedStockistId}
                onChange={(e) => setSelectedStockistId(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer"
              >
                {stockists.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
              </select>
            </div>

            <button
              onClick={handleExportCSV}
              disabled={filteredProducts.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:border-slate-300 text-slate-700 bg-white rounded-lg text-xs font-semibold transition-all disabled:opacity-50"
            >
              <FileDown className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-lg text-sm border ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-150' : 'bg-red-50 text-red-800 border-red-150'
        }`}>
          {message.text}
        </div>
      )}

      {/* Main Stock Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {/* Table Filters & Control Row */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search products SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            <select
              value={selectedDivisionFilter}
              onChange={(e) => setSelectedDivisionFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Divisions</option>
              {divisions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveStocks}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
                >
                  <Check className="w-3.5 h-3.5" /> Save Changes
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
              >
                <Edit2 className="w-3.5 h-3.5" /> Modify Stock Statement
              </button>
            )}
          </div>
        </div>

        {/* Distributor Detail Card on top of list */}
        {selectedStockist && (
          <div className="px-6 py-4 border-b border-slate-150 bg-white grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 font-medium block">Contact Number</span>
              <span className="text-slate-700 font-semibold">{selectedStockist.contact}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Regional Zone</span>
              <span className="text-slate-700 font-semibold">{selectedStockist.region} Zone</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-400 font-medium block">Billing Address</span>
              <span className="text-slate-700 font-semibold truncate block">{selectedStockist.address}</span>
            </div>
          </div>
        )}

        {/* Data Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-150">
                <th className="py-4 px-6">Product Details</th>
                <th className="py-4 px-6 text-center">Avg Monthly Sales</th>
                <th className="py-4 px-6 text-center">Safety Stock Margin</th>
                <th className="py-4 px-6 text-right w-44">Current Stock Statement</th>
                <th className="py-4 px-6 text-center w-36">Audited Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-450">
                    <PackageOpen className="w-10 h-10 mx-auto text-slate-300 mb-3" />
                    No products matching search conditions.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => {
                  const currentQty = editingStocks[p.id] || 0;
                  const div = divisions.find(d => d.id === p.divisionId);
                  const safetyThreshold = Math.ceil(p.avgSalesQty * 0.5); // 50% safety stock margin
                  
                  // Status checks
                  let statusNode = null;
                  if (currentQty === 0) {
                    statusNode = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
                        <AlertTriangle className="w-3 h-3 text-red-600" /> NIL STOCK
                      </span>
                    );
                  } else if (currentQty < safetyThreshold) {
                    statusNode = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                        <AlertTriangle className="w-3 h-3 text-amber-600" /> LOW STOCK
                      </span>
                    );
                  } else {
                    statusNode = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> SAFE
                      </span>
                    );
                  }

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <div>
                          <span className="font-semibold text-slate-850">{p.name}</span>
                          <span className="text-xs text-slate-400 font-mono block">
                            SKU: {p.code} • Pack: {p.packSize} • Div: {div?.name || 'General'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center font-mono font-medium text-slate-600">
                        {p.avgSalesQty} units
                      </td>
                      <td className="py-4 px-6 text-center font-mono font-medium text-slate-650">
                        {safetyThreshold} units <span className="text-[10px] text-slate-400 block">(50% of avg)</span>
                      </td>
                      <td className="py-4 px-6 text-right font-mono">
                        {isEditing ? (
                          <div className="flex justify-end">
                            <input
                              type="number"
                              min={0}
                              value={editingStocks[p.id] !== undefined ? editingStocks[p.id] : ''}
                              onChange={(e) => handleStockQtyChange(p.id, e.target.value)}
                              className="w-24 text-right bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                            />
                          </div>
                        ) : (
                          <span className={`font-bold text-base ${currentQty < safetyThreshold ? 'text-amber-600' : 'text-slate-800'}`}>
                            {currentQty}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center">
                        {statusNode}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
