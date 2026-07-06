import React, { useState } from 'react';
import { Company, Division, Product, Stockist } from '../types';
import { Plus, Trash2, Building, Layers, Package, Users, ShieldAlert, Check } from 'lucide-react';

interface AdminSetupProps {
  companies: Company[];
  divisions: Division[];
  products: Product[];
  stockists: Stockist[];
  onUpdate: () => void;
}

export default function AdminSetup({
  companies,
  divisions,
  products,
  stockists,
  onUpdate
}: AdminSetupProps) {
  const [activeTab, setActiveTab] = useState<'companies' | 'divisions' | 'products' | 'stockists'>('companies');

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [companyCode, setCompanyCode] = useState('');
  
  const [divCompanyId, setDivCompanyId] = useState('');
  const [divName, setDivName] = useState('');
  const [divCode, setDivCode] = useState('');

  const [prodDivId, setProdDivId] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodCode, setProdCode] = useState('');
  const [prodPack, setProdPack] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodAvgSales, setProdAvgSales] = useState('');

  const [stName, setStName] = useState('');
  const [stCode, setStCode] = useState('');
  const [stContact, setStContact] = useState('');
  const [stRegion, setStRegion] = useState('');
  const [stAddress, setStAddress] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !companyCode) return;
    
    try {
      const res = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: companyName, code: companyCode.toUpperCase() })
      });
      if (res.ok) {
        setCompanyName('');
        setCompanyCode('');
        showFeedback('success', 'New company successfully added to catalog!');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to add company.');
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (!window.confirm('Deleting this company will also delete its linked divisions and products! Continue?')) return;
    try {
      const res = await fetch(`/api/companies/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showFeedback('success', 'Company and all associated divisions/products deleted.');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to delete company.');
    }
  };

  const handleAddDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!divCompanyId || !divName || !divCode) return;

    try {
      const res = await fetch('/api/divisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId: divCompanyId, name: divName, code: divCode.toUpperCase() })
      });
      if (res.ok) {
        setDivName('');
        setDivCode('');
        showFeedback('success', 'New division registered under company!');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to add division.');
    }
  };

  const handleDeleteDivision = async (id: string) => {
    if (!window.confirm('Deleting this division will also delete all its linked products! Continue?')) return;
    try {
      const res = await fetch(`/api/divisions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showFeedback('success', 'Division and all its linked products deleted.');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to delete division.');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodDivId || !prodName || !prodCode || !prodPack || !prodPrice || !prodAvgSales) return;

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          divisionId: prodDivId,
          name: prodName,
          code: prodCode.toUpperCase(),
          packSize: prodPack,
          price: parseFloat(prodPrice),
          avgSalesQty: parseInt(prodAvgSales, 10)
        })
      });
      if (res.ok) {
        setProdName('');
        setProdCode('');
        setProdPack('');
        setProdPrice('');
        setProdAvgSales('');
        showFeedback('success', 'Product registered in catalogue successfully!');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to add product.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this product? It will delete the stock statement logs.')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showFeedback('success', 'Product removed from catalog.');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to delete product.');
    }
  };

  const handleAddStockist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stName || !stCode || !stContact || !stRegion || !stAddress) return;

    try {
      const res = await fetch('/api/stockists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: stName,
          code: stCode.toUpperCase(),
          contact: stContact,
          region: stRegion,
          address: stAddress
        })
      });
      if (res.ok) {
        setStName('');
        setStCode('');
        setStContact('');
        setStRegion('');
        setStAddress('');
        showFeedback('success', 'Stockist registered and active!');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to add stockist.');
    }
  };

  const handleDeleteStockist = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this stockist? This removes all active stock inventories for them.')) return;
    try {
      const res = await fetch(`/api/stockists/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showFeedback('success', 'Stockist deactivated and deleted.');
        onUpdate();
      }
    } catch {
      showFeedback('error', 'Failed to delete stockist.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Navigation list */}
      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm h-fit space-y-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 mb-3">Enterprise Scalability</h2>
        <button
          onClick={() => setActiveTab('companies')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'companies' 
              ? 'bg-slate-900 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Building className="w-4 h-4" />
          Companies ({companies.length})
        </button>
        <button
          onClick={() => setActiveTab('divisions')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'divisions' 
              ? 'bg-slate-900 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" />
          Divisions ({divisions.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'products' 
              ? 'bg-slate-900 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Package className="w-4 h-4" />
          Product Ranges ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('stockists')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'stockists' 
              ? 'bg-slate-900 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          Regional Stockists ({stockists.length})
        </button>
      </div>

      {/* Main active panel */}
      <div className="lg:col-span-9 space-y-6">
        {feedback && (
          <div className={`p-4 rounded-lg text-sm border flex items-center gap-2 ${
            feedback.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-150' 
              : 'bg-red-50 text-red-800 border-red-150'
          }`}>
            <span className="p-1 rounded-full bg-white/50">
              {feedback.type === 'success' ? <Check className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            </span>
            {feedback.text}
          </div>
        )}

        {/* Tab content: Companies */}
        {activeTab === 'companies' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Form */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit">
              <h3 className="text-base font-bold text-slate-800 mb-4 tracking-tight">Add New Corporation / Company</h3>
              <form onSubmit={handleAddCompany} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., AstraZeneca India Ltd"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Company Shortcode</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="e.g., AZN"
                    value={companyCode}
                    onChange={(e) => setCompanyCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 text-white font-semibold hover:bg-slate-800 py-2.5 rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Company
                </button>
              </form>
            </div>

            {/* List */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 tracking-tight">Current Corporate Holdings</h3>
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
                {companies.map(company => {
                  const companyDivs = divisions.filter(d => d.companyId === company.id);
                  return (
                    <div key={company.id} className="py-3 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">{company.name}</h4>
                        <p className="text-xs text-slate-400 font-mono">
                          Code: {company.code} • {companyDivs.length} Divisions
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteCompany(company.id)}
                        className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab content: Divisions */}
        {activeTab === 'divisions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Form */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit">
              <h3 className="text-base font-bold text-slate-800 mb-4 tracking-tight">Register New Specialty Division</h3>
              <form onSubmit={handleAddDivision} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Parent Company</label>
                  <select
                    required
                    value={divCompanyId}
                    onChange={(e) => setDivCompanyId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium cursor-pointer"
                  >
                    <option value="">-- Select Company --</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Division Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Onco Shield"
                    value={divName}
                    onChange={(e) => setDivName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Division Shortcode</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="e.g., ONCO"
                    value={divCode}
                    onChange={(e) => setDivCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 text-white font-semibold hover:bg-slate-800 py-2.5 rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Division
                </button>
              </form>
            </div>

            {/* List */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 tracking-tight">Current Active Divisions</h3>
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
                {divisions.map(div => {
                  const parentComp = companies.find(c => c.id === div.companyId);
                  const divProds = products.filter(p => p.divisionId === div.id);
                  return (
                    <div key={div.id} className="py-3 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">{div.name}</h4>
                        <p className="text-xs text-slate-400 font-mono">
                          Code: {div.code} • Company: {parentComp?.name || 'Unknown'} • {divProds.length} Products
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteDivision(div.id)}
                        className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab content: Products */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Form */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit">
              <h3 className="text-base font-bold text-slate-800 mb-4 tracking-tight">Add New Pharmaceutical Product</h3>
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Specialty Division Link</label>
                  <select
                    required
                    value={prodDivId}
                    onChange={(e) => setProdDivId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium cursor-pointer"
                  >
                    <option value="">-- Select Division --</option>
                    {divisions.map(d => {
                      const comp = companies.find(c => c.id === d.companyId);
                      return (
                        <option key={d.id} value={d.id}>
                          {d.name} ({comp?.code})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Product Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Paracip 650"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Product SKU Code</label>
                    <input
                      type="text"
                      required
                      maxLength={8}
                      placeholder="e.g., PC650"
                      value={prodCode}
                      onChange={(e) => setProdCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pack Size</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., 10x10 Tabs"
                      value={prodPack}
                      onChange={(e) => setProdPack(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Price (INR)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      step={0.01}
                      placeholder="e.g., 124.50"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Monthly Avg Sales</label>
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="e.g., 400"
                      value={prodAvgSales}
                      onChange={(e) => setProdAvgSales(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 text-white font-semibold hover:bg-slate-800 py-2.5 rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Product SKU
                </button>
              </form>
            </div>

            {/* List */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 tracking-tight">Available Products Range</h3>
              <div className="divide-y divide-slate-100 max-h-[28rem] overflow-y-auto pr-1">
                {products.map(prod => {
                  const div = divisions.find(d => d.id === prod.divisionId);
                  return (
                    <div key={prod.id} className="py-3 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">{prod.name}</h4>
                        <p className="text-xs text-slate-400 font-mono">
                          SKU: {prod.code} • Pack: {prod.packSize} • Price: ₹{prod.price} • Safety Target: {prod.avgSalesQty} units/mo
                        </p>
                        <span className="inline-block mt-1 bg-slate-100 text-slate-650 text-[10px] font-medium px-2 py-0.5 rounded-full font-sans">
                          {div?.name || 'General'}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all font-sans"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab content: Stockists */}
        {activeTab === 'stockists' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Form */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit">
              <h3 className="text-base font-bold text-slate-800 mb-4 tracking-tight">Register Authorized Stockist</h3>
              <form onSubmit={handleAddStockist} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Stockist Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Apex Drugs"
                      value={stName}
                      onChange={(e) => setStName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Stockist Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="e.g., ST99"
                      value={stCode}
                      onChange={(e) => setStCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Number</label>
                    <input
                      type="text"
                      required
                      placeholder="+91 99999 88888"
                      value={stContact}
                      onChange={(e) => setStContact(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Region/Zone</label>
                    <select
                      required
                      value={stRegion}
                      onChange={(e) => setStRegion(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium cursor-pointer"
                    >
                      <option value="">-- Region --</option>
                      <option value="East">East Zone</option>
                      <option value="West">West Zone</option>
                      <option value="North">North Zone</option>
                      <option value="South">South Zone</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Office Address</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="e.g., 22/A Commercial Plaza, MG Road, Pune"
                    value={stAddress}
                    onChange={(e) => setStAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none font-sans font-medium"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-slate-900 text-white font-semibold hover:bg-slate-800 py-2.5 rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Register Stockist
                </button>
              </form>
            </div>

            {/* List */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 tracking-tight">Registered Stockists Network</h3>
              <div className="divide-y divide-slate-100 max-h-[28rem] overflow-y-auto pr-1">
                {stockists.map(st => (
                  <div key={st.id} className="py-3 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">{st.name}</h4>
                      <p className="text-xs text-slate-500">
                        Code: <span className="font-mono font-medium">{st.code}</span> • Region: {st.region} • Contact: {st.contact}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {st.address}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteStockist(st.id)}
                      className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-all font-sans"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
