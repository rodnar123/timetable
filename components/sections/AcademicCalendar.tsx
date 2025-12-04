import React from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus } from 'lucide-react';
import { AcademicCalendar as AcademicCalendarType } from '@/types/database';

interface AcademicCalendarProps {
  academicCalendar: AcademicCalendarType[];
  showAlert: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
}

export default function AcademicCalendar({
  academicCalendar,
  showAlert
}: AcademicCalendarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent mb-2">Academic Calendar</h1>
          <p className="text-slate-600 font-medium">Manage academic periods and important dates</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            showAlert('info', 'Calendar editing coming soon');
          }}
          className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-semibold shadow-md"
        >
          <CalendarPlus className="w-5 h-5" />
          Add Period
        </motion.button>
      </motion.div>

      <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl shadow-lg p-6 border border-slate-200">
        <div className="space-y-4">
          {academicCalendar.length === 0 ? (
            <p className="text-slate-500 text-center py-12 font-medium">No academic calendar entries yet</p>
          ) : (
            academicCalendar.map((cal, index) => (
              <motion.div
                key={cal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="border-l-4 border-indigo-600 rounded-lg p-6 bg-white hover:shadow-md transition-shadow duration-300"
              >
                <h3 className="font-bold text-xl text-indigo-900 mb-4">
                  {cal.academicYear} - Semester {cal.semester}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl">
                    <span className="text-sm font-semibold text-indigo-700 uppercase tracking-wide">Start Date</span>
                    <p className="text-2xl font-bold text-indigo-900 mt-2">{new Date(cal.startDate).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl">
                    <span className="text-sm font-semibold text-indigo-700 uppercase tracking-wide">End Date</span>
                    <p className="text-2xl font-bold text-indigo-900 mt-2">{new Date(cal.endDate).toLocaleDateString()}</p>
                  </div>
                  {cal.breakStart && (
                    <>
                      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-xl">
                        <span className="text-sm font-semibold text-yellow-700 uppercase tracking-wide">Break Start</span>
                        <p className="text-2xl font-bold text-yellow-900 mt-2">{new Date(cal.breakStart).toLocaleDateString()}</p>
                      </div>
                      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-xl">
                        <span className="text-sm font-semibold text-yellow-700 uppercase tracking-wide">Break End</span>
                        <p className="text-2xl font-bold text-yellow-900 mt-2">{new Date(cal.breakEnd!).toLocaleDateString()}</p>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
