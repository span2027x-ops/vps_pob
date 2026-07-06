import React, { useState, useEffect } from 'react';
import { Database, ArrowUpDown, Copy, Check, FileSpreadsheet, RefreshCw, HelpCircle } from 'lucide-react';

interface SyncConfigProps {
  onSyncComplete: () => void;
}

export default function SyncConfig({ onSyncComplete }: SyncConfigProps) {
  const [webAppUrl, setWebAppUrl] = useState('');
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [lastSynced, setLastSynced] = useState('Never');
  const [isSyncing, setIsSyncing] = useState<'push' | 'pull' | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/sheets-config')
      .then(res => res.json())
      .then(data => {
        if (data.webAppUrl) setWebAppUrl(data.webAppUrl);
        setSyncEnabled(data.syncEnabled);
        setLastSynced(data.lastSynced);
      })
      .catch(err => console.error('Error fetching sheets config:', err));
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/sheets-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webAppUrl, syncEnabled: !!webAppUrl })
      });
      if (res.ok) {
        const data = await res.json();
        setSyncEnabled(data.syncEnabled);
        setMessage({ type: 'success', text: 'Google Sheets Apps Script configuration saved successfully!' });
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to save configuration.' });
    }
  };

  const handleTriggerSync = async (action: 'push' | 'pull') => {
    if (!webAppUrl) {
      setMessage({ type: 'error', text: 'Please configure and save your Google Apps Script URL first.' });
      return;
    }

    setIsSyncing(action);
    setMessage(null);

    try {
      const res = await fetch('/api/sync-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webAppUrl, action })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setLastSynced(new Date().toISOString());
        setMessage({ type: 'success', text: data.message });
        onSyncComplete();
      } else {
        setMessage({ type: 'error', text: data.error || 'Synchronization failed.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Network error or invalid Google Sheets script URL.' });
    } finally {
      setIsSyncing(null);
    }
  };

  const appsScriptCode = `/**
 * Google Sheets Apps Script for POB App Integration
 * Paste this into Google Sheets > Extensions > Apps Script
 * Save, click "Deploy" > "New Deployment", select "Web App"
 * Set "Execute as": Me, and "Who has access": Anyone
 */

function doGet(e) {
  var action = e.parameter.action;
  var sheet = SpreadsheetApp.getActiveSpreadsheet();
  
  if (action === "pull") {
    var result = {
      companies: getSheetData(sheet, "Companies"),
      divisions: getSheetData(sheet, "Divisions"),
      products: getSheetData(sheet, "Products"),
      stockists: getSheetData(sheet, "Stockists"),
      stocks: getSheetData(sheet, "Stocks"),
      bookings: getSheetData(sheet, "Bookings")
    };
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  return ContentService.createTextOutput(JSON.stringify({ error: "Invalid Action" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var postData = JSON.parse(e.postData.contents);
    var action = postData.action;
    var data = postData.data;
    var sheet = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === "push") {
      updateSheet(sheet, "Companies", data.companies);
      updateSheet(sheet, "Divisions", data.divisions);
      updateSheet(sheet, "Products", data.products);
      updateSheet(sheet, "Stockists", data.stockists);
      updateSheet(sheet, "Stocks", data.stocks);
      updateSheet(sheet, "Bookings", data.bookings);
      
      return ContentService.createTextOutput(JSON.stringify({ success: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Helper: Get data as JSON array from sheet
function getSheetData(spreadsheet, sheetName) {
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    return [];
  }
  var rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return [];
  
  var headers = rows[0];
  var data = [];
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var val = row[j];
      // Handle JSON strings (e.g. items in bookings)
      if (typeof val === "string" && (val.startsWith("[") || val.startsWith("{"))) {
        try { val = JSON.parse(val); } catch(e) {}
      }
      obj[headers[j]] = val;
    }
    data.push(obj);
  }
  return data;
}

// Helper: Write data array to sheet
function updateSheet(spreadsheet, sheetName, dataArray) {
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (sheet) {
    sheet.clear();
  } else {
    sheet = spreadsheet.insertSheet(sheetName);
  }
  
  if (!dataArray || dataArray.length === 0) {
    sheet.appendRow(["id"]); // placeholder header
    return;
  }
  
  // Extract headers
  var headers = Object.keys(dataArray[0]);
  sheet.appendRow(headers);
  
  var rows = [];
  for (var i = 0; i < dataArray.length; i++) {
    var item = dataArray[i];
    var row = [];
    for (var j = 0; j < headers.length; j++) {
      var val = item[headers[j]];
      if (typeof val === "object") {
        val = JSON.stringify(val);
      }
      row.push(val);
    }
    rows.push(row);
  }
  
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">Google Sheets Sync Setup</h2>
              <p className="text-sm text-slate-500">Enable real-time data persistence with zero API costs.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
              syncEnabled 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${syncEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              {syncEnabled ? 'Active Integration' : 'Disabled'}
            </span>
          </div>
        </div>

        {message && (
          <div className={`mt-4 p-4 rounded-lg text-sm border ${
            message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-150' : 'bg-red-50 text-red-800 border-red-150'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSaveConfig} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              Google Apps Script Web App URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                required
                placeholder="https://script.google.com/macros/s/.../exec"
                value={webAppUrl}
                onChange={(e) => setWebAppUrl(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
              />
              <button
                type="submit"
                className="bg-slate-900 text-white font-semibold hover:bg-slate-800 px-5 py-2.5 rounded-lg text-sm transition-all shadow-sm shrink-0"
              >
                Save Connection
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 font-medium">
              Input the Web App URL deployed from your Google Apps Script editor.
            </p>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Last Synced Timestamp</h3>
            <p className="text-xs text-slate-500 mb-3 font-mono">
              {lastSynced !== 'Never' ? new Date(lastSynced).toLocaleString() : 'Never Synced'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!syncEnabled || isSyncing !== null}
                onClick={() => handleTriggerSync('push')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-sm"
              >
                {isSyncing === 'push' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ArrowUpDown className="w-3.5 h-3.5" />
                )}
                Push Local Data
              </button>
              <button
                type="button"
                disabled={!syncEnabled || isSyncing !== null}
                onClick={() => handleTriggerSync('pull')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-300 transition-all shadow-sm"
              >
                {isSyncing === 'pull' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                Pull Sheets Data
              </button>
            </div>
          </div>

          <div className="bg-indigo-50/50 rounded-lg p-4 border border-indigo-100 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-500" />
                How does Sheets Sync work?
              </h3>
              <p className="text-xs text-indigo-700 leading-relaxed font-medium">
                We've built a direct bridge using Google Apps Script. Your web app securely syncs its local storage with your own spreadsheet, keeping standard database structure intact in a completely free tier.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Script Copy-Paste Instructions */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 tracking-tight">Copy Apps Script Template</h3>
            <p className="text-sm text-slate-500">Copy this script and deploy it in Google Sheets to connect your sheets seamlessly.</p>
          </div>
          <button
            onClick={copyToClipboard}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:border-slate-300 text-slate-700 bg-white rounded-lg text-xs font-semibold transition-all shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                Copy Script
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-950 rounded-lg p-4 max-h-80 overflow-y-auto border border-slate-800">
          <pre className="text-xs font-mono text-emerald-400 leading-relaxed whitespace-pre select-all">
            {appsScriptCode}
          </pre>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Setup Tutorial Steps</h4>
          <ol className="list-decimal list-inside space-y-2 text-xs text-slate-600 leading-relaxed">
            <li>Open a new or existing <strong>Google Sheet</strong>.</li>
            <li>Add these blank sheets/tabs at the bottom of your spreadsheet: <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono font-medium">Companies</code>, <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono font-medium">Divisions</code>, <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono font-medium">Products</code>, <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono font-medium">Stockists</code>, <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono font-medium">Stocks</code>, and <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono font-medium">Bookings</code>.</li>
            <li>In the top menu, go to <strong>Extensions &gt; Apps Script</strong>.</li>
            <li>Delete any code in the editor, paste the copied template above, and click the <strong>Save icon</strong>.</li>
            <li>Click <strong>Deploy &gt; New Deployment</strong> (top right).</li>
            <li>Click the gear icon next to "Select type", and select <strong>Web App</strong>.</li>
            <li>Fill details: Execute as: <strong>"Me"</strong>, Who has access: <strong>"Anyone"</strong>. Click <strong>Deploy</strong>.</li>
            <li>Authorize permissions if requested, copy the generated <strong>Web App URL</strong>, and paste it into the form above. Click <strong>Save Connection</strong>.</li>
            <li>Finally, click <strong>Push Local Data</strong> to initialize your sheet headers and load all starting mock data!</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
