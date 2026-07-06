import React, { useState, useEffect } from 'react';
import { Company, Division, Product, Stockist, StockRecord, BookingItem } from '../types';
import { ShoppingBag, Plus, Trash2, ShieldAlert, BadgeInfo, Send, Sparkles } from 'lucide-react';

interface BookingFormProps {
  companies: Company[];
  divisions: Division[];
  products: Product[];
  stockists: Stockist[];
  stocks: StockRecord[];
  onBookingSubmitted: () => void;
}

export default function BookingForm({
  companies,
  divisions,
  products,
  stockists,
  stocks,
  onBookingSubmitted
}: BookingFormProps) {
  const [mrName, setMrName] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedDivisionId, setSelectedDivisionId] = useState('');
  const [selectedStockistId, setSelectedStockistId] = useState('');
  
  // Grid items in the current draft booking
  const [cartItems, setCartItems] = useState<{ productId: string; quantity: number }[]>([]);
  
  // Feedback states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Clean selections on company change
  useEffect(() => {
    setSelectedDivisionId('');
    setCartItems([]);
  }, [selectedCompanyId]);

  // Clean cart on division change
  useEffect(() => {
    setCartItems([]);
  }, [selectedDivisionId]);

  const activeDivisions = divisions.filter(d => d.companyId === selectedCompanyId);
  const activeProducts = products.filter(p => p.divisionId === selectedDivisionId);

  const handleAddCartItem = () => {
    if (activeProducts.length === 0) return;
    
    // Choose first available product that is not already in cart
    const unusedProduct = activeProducts.find(ap => !cartItems.some(ci => ci.productId === ap.id));
    const nextProdId = unusedProduct ? unusedProduct.id : activeProducts[0].id;
    
    setCartItems(prev => [...prev, { productId: nextProdId, quantity: 10 }]);
  };

  const handleCartItemChange = (index: number, field: 'productId' | 'quantity', value: string) => {
    setCartItems(prev => {
      const copy = [...prev];
      if (field === 'productId') {
        copy[index].productId = value;
      } else {
        const parsed = parseInt(value, 10);
        copy[index].quantity = isNaN(parsed) ? 0 : Math.max(0, parsed);
      }
      return copy;
    });
  };

  const handleRemoveCartItem = (index: number) => {
    setCartItems(prev => prev.filter((_, i) => i !== index));
  };

  // Compute stats for current items
  const cartWithDetails = cartItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    const stockRecord = stocks.find(s => s.stockistId === selectedStockistId && s.productId === item.productId);
    const currentStock = stockRecord ? stockRecord.quantity : 0;
    const postOrderStock = currentStock - item.quantity;
    
    // Safe stock boundary
    const safetyStockThreshold = product ? product.avgSalesQty * 0.5 : 0;
    const isShort = postOrderStock < 0;
    const isBelowSafety = postOrderStock < safetyStockThreshold;

    return {
      ...item,
      product,
      currentStock,
      postOrderStock,
      safetyStockThreshold,
      isShort,
      isBelowSafety
    };
  });

  const totalAmount = cartWithDetails.reduce((sum, item) => {
    return sum + (item.product ? item.product.price * item.quantity : 0);
  }, 0);

  // Check if any product is short
  const hasShortages = cartWithDetails.some(item => item.isShort);

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!mrName) {
      setError('Medical Representative (MR) name is required.');
      return;
    }
    if (!selectedStockistId) {
      setError('Please select a supplying stockist.');
      return;
    }
    if (cartItems.length === 0) {
      setError('Order list is empty. Add at least one item.');
      return;
    }

    // Verify if there are items with 0 quantities
    if (cartItems.some(ci => ci.quantity <= 0)) {
      setError('All items must have a quantity greater than zero.');
      return;
    }

    setIsSubmitting(true);

    const bookingPayload = {
      mrName,
      stockistId: selectedStockistId,
      companyId: selectedCompanyId,
      divisionId: selectedDivisionId,
      items: cartItems.map(ci => {
        const prod = products.find(p => p.id === ci.productId);
        return {
          productId: ci.productId,
          quantity: ci.quantity,
          price: prod ? prod.price : 0
        };
      }),
      totalAmount,
      status: 'Pending'
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload)
      });

      if (res.ok) {
        setMrName('');
        setSelectedCompanyId('');
        setSelectedDivisionId('');
        setSelectedStockistId('');
        setCartItems([]);
        setSuccess('POB booking successfully created! Inventory stock counts recalculated, warnings dispatched if triggered.');
        onBookingSubmitted();
        setTimeout(() => setSuccess(null), 5000);
      } else {
        setError('Failed to book personal order. Check backend connection.');
      }
    } catch {
      setError('Network communication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-800">New Personal Order Booking (POB)</h2>
          <p className="text-sm text-slate-500">Log order bookings and automatically audit stockist supply readiness.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-sm font-medium">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmitBooking} className="space-y-6">
        {/* Booking Meta Headers */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Medical Representative Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Amit Sharma"
              value={mrName}
              onChange={(e) => setMrName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Supplying Stockist
            </label>
            <select
              required
              value={selectedStockistId}
              onChange={(e) => setSelectedStockistId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all cursor-pointer font-medium"
            >
              <option value="">-- Choose Stockist --</option>
              {stockists.map(st => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Company
            </label>
            <select
              required
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all cursor-pointer font-medium"
            >
              <option value="">-- Select Company --</option>
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Division Specialty
            </label>
            <select
              required
              disabled={!selectedCompanyId}
              value={selectedDivisionId}
              onChange={(e) => setSelectedDivisionId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 font-medium"
            >
              <option value="">-- Select Division --</option>
              {activeDivisions.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Booking Grid */}
        {selectedDivisionId && (
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Add Order Items</h3>
              <button
                type="button"
                onClick={handleAddCartItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add Product Item
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="py-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-sm">
                No items added to booking list yet. Click "Add Product Item" above to choose items.
              </div>
            ) : (
              <div className="space-y-3.5">
                {cartItems.map((item, index) => {
                  const details = cartWithDetails[index];
                  return (
                    <div 
                      key={index} 
                      className={`p-4 rounded-xl border transition-all grid grid-cols-1 md:grid-cols-12 items-center gap-4 ${
                        details.isShort 
                          ? 'bg-red-50/50 border-red-200' 
                          : details.isBelowSafety 
                            ? 'bg-amber-50/50 border-amber-200' 
                            : 'bg-slate-50/30 border-slate-100'
                      }`}
                    >
                      {/* Product select */}
                      <div className="md:col-span-4">
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Select SKU</label>
                        <select
                          value={item.productId}
                          onChange={(e) => handleCartItemChange(index, 'productId', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {activeProducts.map(ap => (
                            <option key={ap.id} value={ap.id}>
                              {ap.name} (₹{ap.price})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Qty field */}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Order Qty</label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={item.quantity}
                          onChange={(e) => handleCartItemChange(index, 'quantity', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold font-mono"
                        />
                      </div>

                      {/* Realtime stock audit analysis */}
                      <div className="md:col-span-5 text-xs flex flex-wrap gap-x-4 gap-y-1">
                        <div className="w-full md:w-auto">
                          <span className="text-slate-400 font-medium block md:inline md:mr-1">Stockist stock:</span>
                          <span className="font-mono font-bold text-slate-700">{details.currentStock} units</span>
                        </div>
                        <div className="w-full md:w-auto">
                          <span className="text-slate-400 font-medium block md:inline md:mr-1">Post order stock:</span>
                          <span className={`font-mono font-bold ${
                            details.isShort 
                              ? 'text-red-600' 
                              : details.isBelowSafety 
                                ? 'text-amber-600' 
                                : 'text-emerald-600'
                          }`}>
                            {details.postOrderStock} units
                          </span>
                        </div>
                        
                        {/* Realtime safety threshold alerts */}
                        {details.isShort ? (
                          <div className="flex items-center gap-1 mt-1 text-red-600 font-semibold w-full">
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                            <span>Deficit alert! Stockist is short of {Math.abs(details.postOrderStock)} units.</span>
                          </div>
                        ) : details.isBelowSafety ? (
                          <div className="flex items-center gap-1 mt-1 text-amber-600 font-semibold w-full">
                            <BadgeInfo className="w-3.5 h-3.5 shrink-0" />
                            <span>Safety margin alert! Falls below safe stock limit ({Math.ceil(details.safetyStockThreshold)} units).</span>
                          </div>
                        ) : null}
                      </div>

                      {/* Trash action */}
                      <div className="md:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveCartItem(index)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Form Footer Totals */}
            {cartItems.length > 0 && (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Total Value Estimate</span>
                  <span className="text-2xl font-bold text-slate-900 font-mono">₹{totalAmount.toLocaleString()}</span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {hasShortages && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-semibold">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Deficit orders flagged
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-md hover:shadow-lg transition-all disabled:bg-slate-200 disabled:text-slate-400"
                  >
                    {isSubmitting ? (
                      'Recalculating Stock...'
                    ) : (
                      <>
                        <Send className="w-4 h-4" /> Submit POB Booking
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
