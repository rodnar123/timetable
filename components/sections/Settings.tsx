import React from 'react';
import { motion } from 'framer-motion';
import { Download, Upload } from 'lucide-react';

interface SettingsProps {
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedSemester: number;
  setSelectedSemester: (semester: number) => void;
  handleExport: () => void;
  handleImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRunDiagnostics: () => Promise<void> | Promise<{ success: boolean; message: string; details: any; } | null | undefined>;
  onClearDatabase: () => Promise<void> | Promise<{ success: boolean; message: string; details: any; } | null | undefined>;
}

export default function Settings({
  selectedYear,
  setSelectedYear,
  selectedSemester,
  setSelectedSemester,
  handleExport,
  handleImport,
  onRunDiagnostics,
  onClearDatabase
}: SettingsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-600 to-slate-800 bg-clip-text text-transparent mb-2">Settings</h1>
        <p className="text-slate-600 font-medium">Manage system preferences and configurations</p>
      </motion.div>

      <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl shadow-lg overflow-hidden border border-slate-200">
        <div className="p-8 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <div className="w-1 h-6 bg-slate-700 rounded-full"></div>
              General Settings
            </h3>
            <div className="space-y-6 bg-white p-6 rounded-xl">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Academic Year</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-600 bg-white font-medium"
                >
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2026">2026</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Current Semester</label>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-600 bg-white font-medium"
                >
                  <option value={1}>Semester 1</option>
                  <option value={2}>Semester 2</option>
                </select>
              </div>
          </div>
        </div>

        <div className="p-8">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="w-1 h-6 bg-slate-700 rounded-full"></div>
            Data Management
          </h3>
          <div className="space-y-4 bg-white p-6 rounded-xl">
            <button
              onClick={handleExport}
              className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export All Data
            </button>
            <label className="w-full">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
              <span className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-5 h-5" />
                Import Data
              </span>
            </label>
            <button
              onClick={onRunDiagnostics}
              className="w-full px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold flex items-center justify-center gap-2"
            >
              Run Diagnostics
            </button>
            <button
              onClick={onClearDatabase}
              className="w-full px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold flex items-center justify-center gap-2"
            >
              Clear Database
            </button>
          </div>
        </div>

        <div className="p-8">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="w-1 h-6 bg-slate-700 rounded-full"></div>
            System Information
          </h3>
          <div className="space-y-3 bg-white p-6 rounded-xl">
            <div className="flex justify-between py-3 border-b border-slate-200 last:border-b-0">
              <span className="font-semibold text-slate-700">Version:</span>
              <span className="text-slate-900 font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between py-3 border-b border-slate-200 last:border-b-0">
              <span className="font-semibold text-slate-700">Database:</span>
              <span className="text-slate-900 font-medium">IndexedDB (Local)</span>
            </div>
            <div className="flex justify-between py-3 border-b border-slate-200 last:border-b-0">
              <span className="font-semibold text-slate-700">Last Backup:</span>
              <span className="text-slate-900 font-medium">{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
      </div>
    </motion.div>
  );
}
