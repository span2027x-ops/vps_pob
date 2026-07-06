import React, { useState } from 'react';
import { Booking, Stockist, Division, Company, CustomReport, Product } from '../types';
import { FileBarChart2, Plus, Trash2, Printer, Download, Eye, FileDown, Check } from 'lucide-react';

interface ReportBuilderProps {
  bookings: Booking[];
  stockists: Stockist[];
  divisions: Division[];
  companies: Company[];
  products: Product[];
  savedReports: CustomReport[];
  onUpdate: () => void;
}

const AVAILABLE_HEADERS = [
  { key: 'id', label: 'Booking ID' },
  { key: 'bookingDate', label: 'Order Date' },
  { key: 'mrName', label: 'Medical Rep (MR)' },
  { key: 'stockistName', label: 'Supplying Stockist' },
  { key: 'companyCode', label: 'Company Name' },
  { key: 'divisionName', label: 'Therapeutic Division' },
  { key: 'totalAmount', label: 'Invoice Value (₹)' },
  { key: 'status', label: 'Status' }
];

export default function ReportBuilder({
  bookings,
  stockists,
  divisions,
  companies,
  products,
  savedReports,
  onUpdate
}: ReportBuilderProps) {
  const [activeReportId, setActiveReportId] = useState<string>('');
  const [reportName, setReportName] = useState('');
  const [selectedHeaders, setSelectedHeaders] = useState<string[]>(['id', 'bookingDate', 'mrName', 'stockistName', 'totalAmount']);
  const [formulas, setFormulas] = useState<{ id: string; label: string; type: 'sum' | 'average' | 'count'; column: string }[]>([]);

  // Current formula states
  const [formLabel, setFormLabel] = useState('');
  const [formType, setFormType] = useState<'sum' | 'average' | 'count'>('sum');
  const [formColumn, setFormColumn] = useState('totalAmount');

  const [message, setMessage] = useState<string | null>(null);

  const handleHeaderToggle = (key: string) => {
    setSelectedHeaders(prev => 
      prev.includes(key) ? prev.filter(h => h !== key) : [...prev, key]
    );
  };

  const handleAddFormula = () => {
    if (!formLabel) return;
    setFormulas(prev => [
      ...prev,
      {
        id: 'f_' + Date.now(),
        label: formLabel,
        type: formType,
        column: formColumn
      }
    ]);
    setFormLabel('');
  };

  const handleRemoveFormula = (id: string) => {
    setFormulas(prev => prev.filter(f => f.id !== id));
  };

  const handleSaveReportConfig = async () => {
    if (!reportName) {
      alert('Please enter a report name.');
      return;
    }
    
    const newReport: CustomReport = {
      id: 'rep_' + Date.now(),
      name: reportName,
      selectedHeaders,
      formulas,
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReport)
      });
      if (res.ok) {
        setReportName('');
        setFormulas([]);
        setMessage('Custom report dashboard config successfully saved!');
        onUpdate();
        setActiveReportId(newReport.id);
        setTimeout(() => setMessage(null), 3000);
      }
    } catch {
      alert('Failed to save report configuration.');
    }
  };

  const handleDeleteReportConfig = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this custom report dashboard?')) return;
    try {
      const res = await fetch(`/api/reports/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (activeReportId === id) setActiveReportId('');
        onUpdate();
      }
    } catch {
      alert('Failed to delete report.');
    }
  };

  // Compile full readable dataset
  const enrichedBookings = bookings.map(b => {
    const stockist = stockists.find(s => s.id === b.stockistId);
    const company = companies.find(c => c.id === b.companyId);
    const division = divisions.find(d => d.id === b.divisionId);
    
    return {
      id: b.id,
      bookingDate: new Date(b.bookingDate).toLocaleDateString(),
      mrName: b.mrName,
      stockistName: stockist ? stockist.name : 'Unknown',
      companyCode: company ? company.name : 'Unknown',
      divisionName: division ? division.name : 'Unknown',
      totalAmount: b.totalAmount,
      status: b.status
    };
  });

  const activeConfig = savedReports.find(r => r.id === activeReportId);

  // Determine which headers and formulas to show based on selection or active config
  const displayHeaders = activeConfig ? activeConfig.selectedHeaders : selectedHeaders;
  const displayFormulas = activeConfig ? activeConfig.formulas : formulas;

  // Calculate formula values based on current display headers
  const formulaResults = displayFormulas.map(f => {
    let result = 0;
    
    if (f.column === 'totalAmount') {
      const values = enrichedBookings.map(b => b.totalAmount);
      if (f.type === 'sum') {
        result = values.reduce((sum, v) => sum + v, 0);
      } else if (f.type === 'average') {
        result = values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;
      } else if (f.type === 'count') {
        result = values.length;
      }
    }
    return { ...f, result };
  });

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += `POB Custom Report: ${activeConfig ? activeConfig.name : 'Ad-Hoc Report'}\n`;
    csvContent += `Run Date: ${new Date().toLocaleString()}\n\n`;

    // Headers
    const headerLabels = displayHeaders.map(h => AVAILABLE_HEADERS.find(ah => ah.key === h)?.label || h);
    csvContent += headerLabels.join(',') + '\n';

    // Data rows
    enrichedBookings.forEach(row => {
      const line = displayHeaders.map(h => {
        const val = (row as any)[h];
        return typeof val === 'string' ? `"${val}"` : val;
      });
      csvContent += line.join(',') + '\n';
    });

    csvContent += '\n--- Summary Formulas ---\n';
    formulaResults.forEach(fr => {
      csvContent += `"${fr.label} (${fr.type.toUpperCase()})",${fr.result}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Custom_POB_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Configuration Builder Column */}
      <div className="lg:col-span-4 space-y-6 no-print">
        {/* Saved Report Selection */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Custom Admin Dashboards</h3>
          <select
            value={activeReportId}
            onChange={(e) => setActiveReportId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer font-medium"
          >
            <option value="">-- [Create New Report Configuration] --</option>
            {savedReports.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>

          {activeReportId && (
            <button
              onClick={() => handleDeleteReportConfig(activeReportId)}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all border border-red-100"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove Custom Configuration
            </button>
          )}
        </div>

        {/* Builder Panel */}
        {!activeConfig && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
            <h3 className="text-base font-bold text-slate-800 tracking-tight">Customize Dashboard Report</h3>
            
            {message && (
              <div className="p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-lg text-xs flex items-center gap-1.5 font-semibold">
                <Check className="w-4 h-4" /> {message}
              </div>
            )}

            {/* Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Report Dashboard Name</label>
              <input
                type="text"
                placeholder="e.g., East Zone Monthly POB Sales"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
              />
            </div>

            {/* Checkbox columns */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Selected Columns</label>
              <div className="grid grid-cols-1 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                {AVAILABLE_HEADERS.map(header => {
                  const isChecked = selectedHeaders.includes(header.key);
                  return (
                    <label key={header.key} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleHeaderToggle(header.key)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                      />
                      {header.label}
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Add Formulas */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Add Dynamic Formula Summaries</label>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-0.5">Type</label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-600"
                    >
                      <option value="sum">Sum</option>
                      <option value="average">Average</option>
                      <option value="count">Count (Count Bookings)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-0.5">Target Column</label>
                    <select
                      value={formColumn}
                      onChange={(e) => setFormColumn(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-600"
                    >
                      <option value="totalAmount">Invoice Value (₹)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-0.5">Formula Title</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="e.g., Sum of Booking Values"
                      value={formLabel}
                      onChange={(e) => setFormLabel(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddFormula}
                      className="bg-indigo-600 text-white font-bold hover:bg-indigo-700 px-3 py-1 rounded-lg text-xs transition-all shadow-sm shrink-0"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {formulas.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/60 divide-y divide-slate-200/40 text-xs">
                    {formulas.map(f => (
                      <div key={f.id} className="py-1.5 flex items-center justify-between text-slate-600">
                        <span className="font-semibold">{f.label} <code className="bg-white border border-slate-150 rounded px-1 text-[10px] text-slate-400">{f.type.toUpperCase()}</code></span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFormula(f.id)}
                          className="text-red-500 hover:text-red-600 p-1 hover:bg-red-50 rounded"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveReportConfig}
              className="w-full bg-slate-900 text-white font-bold hover:bg-slate-800 py-2.5 rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Save Custom Report Setup
            </button>
          </div>
        )}
      </div>

      {/* Spreadsheet Preview Grid Column */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-fit">
        {/* Actions bar on top */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-2 text-slate-700">
            <FileBarChart2 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Dashboard View: <span className="font-bold text-slate-800">{activeConfig ? activeConfig.name : 'Ad-Hoc Active Report'}</span>
            </h3>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:border-slate-300 text-slate-700 bg-white rounded-lg text-xs font-semibold transition-all shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-all shadow-sm"
            >
              <Download className="w-3.5 h-3.5" /> Export Excel/CSV
            </button>
          </div>
        </div>

        {/* Print Only Header */}
        <div className="hidden print-only p-6 border-b border-slate-100">
          <h1 className="text-xl font-bold text-slate-900 uppercase tracking-wider">{activeConfig ? activeConfig.name : 'POB Audit Dashboard Report'}</h1>
          <p className="text-xs text-slate-500 mt-1">Generated date: {new Date().toLocaleString()} | POB Stock & Booking Management Platform</p>
        </div>

        {/* Active formulas metrics row */}
        {formulaResults.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-slate-100 border-b border-slate-150">
            {formulaResults.map(fr => (
              <div key={fr.id} className="bg-white p-4 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{fr.label}</span>
                <span className="text-lg font-bold text-slate-800 font-mono block mt-1">
                  {fr.column === 'totalAmount' && fr.type !== 'count' ? '₹' : ''}
                  {Math.round(fr.result).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Report Table Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-150">
                {displayHeaders.map(headerKey => {
                  const matched = AVAILABLE_HEADERS.find(ah => ah.key === headerKey);
                  return (
                    <th key={headerKey} className="py-3 px-4 font-semibold">
                      {matched ? matched.label : headerKey}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150/40 text-xs">
              {enrichedBookings.length === 0 ? (
                <tr>
                  <td colSpan={displayHeaders.length} className="py-12 text-center text-slate-400">
                    No booking records found.
                  </td>
                </tr>
              ) : (
                enrichedBookings.map(row => (
                  <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                    {displayHeaders.map(headerKey => {
                      const val = (row as any)[headerKey];
                      
                      let formattedVal = val;
                      if (headerKey === 'totalAmount') {
                        formattedVal = `₹${val.toLocaleString()}`;
                      } else if (headerKey === 'status') {
                        formattedVal = (
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                            val === 'Approved' 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                              : val === 'Dispatched'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-150'
                                : 'bg-amber-50 text-amber-700 border-amber-100'
                          }`}>
                            {val}
                          </span>
                        );
                      }

                      return (
                        <td key={headerKey} className={`py-3 px-4 ${headerKey === 'id' || headerKey === 'totalAmount' ? 'font-mono' : 'text-slate-650'}`}>
                          {formattedVal}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
