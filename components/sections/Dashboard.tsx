import React from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Download, Building2, BookOpen, Users, GraduationCap, Database, AlertCircle, Activity, BookPlus, UserPlus, MapPin, TrendingUp, TrendingDown } from 'lucide-react';
import { Department, Program, Course, Faculty, Room, Student, TimeSlot, Conflict, ModalType } from '@/types/database';

interface DashboardProps {
  departments: Department[];
  courses: Course[];
  faculty: Faculty[];
  students: Student[];
  rooms: Room[];
  timeSlots: TimeSlot[];
  conflicts: Conflict[];
  onGenerateTimetable: () => Promise<void>;
  onExport: () => Promise<void>;
  openModal: (type: ModalType, item?: any) => void;
  onMigrateTimeSlots: () => Promise<void>;
}

export default function Dashboard({
  departments,
  courses,
  faculty,
  students,
  rooms,
  timeSlots,
  conflicts,
  onGenerateTimetable,
  onExport,
  openModal
}: DashboardProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Header with Actions - Enhanced */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-2">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-2">
            Dashboard
          </h1>
          <p className="text-slate-600 font-medium">Welcome back! Here's your timetable overview.</p>
        </motion.div>
        <div className="flex flex-wrap gap-3">
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={onGenerateTimetable}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-semibold shadow-md"
          >
            <RefreshCw className="w-5 h-5" />
            Generate Timetable
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={onExport}
            className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-semibold shadow-md"
          >
            <Download className="w-5 h-5" />
            Export Data
          </motion.button>
        </div>
      </div>

      {/* Stats Cards Grid - Enhanced */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* Departments Card */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -6 }}
          className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-lg p-6 border border-blue-200 hover:shadow-2xl transition-all"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-blue-700 uppercase tracking-wide">Departments</p>
              <p className="text-4xl font-bold text-blue-900 mt-2">{departments.length}</p>
              <div className="flex items-center gap-1 text-sm font-medium text-blue-600 mt-2">
                <TrendingUp className="w-4 h-4" />
                <span>Active</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Building2 className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full" style={{width: '85%'}}></div>
          </div>
        </motion.div>

        {/* Courses Card */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -6 }}
          className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl shadow-lg p-6 border border-emerald-200 hover:shadow-2xl transition-all"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">Total Courses</p>
              <p className="text-4xl font-bold text-emerald-900 mt-2">{courses.length}</p>
              <div className="flex items-center gap-1 text-sm font-medium text-emerald-600 mt-2">
                <TrendingUp className="w-4 h-4" />
                <span>Offered</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-emerald-200 rounded-full h-2">
            <div className="bg-emerald-600 h-2 rounded-full" style={{width: '70%'}}></div>
          </div>
        </motion.div>

        {/* Faculty Card */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -6 }}
          className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-lg p-6 border border-purple-200 hover:shadow-2xl transition-all"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-purple-700 uppercase tracking-wide">Faculty Members</p>
              <p className="text-4xl font-bold text-purple-900 mt-2">{faculty.length}</p>
              <div className="flex items-center gap-1 text-sm font-medium text-purple-600 mt-2">
                <TrendingUp className="w-4 h-4" />
                <span>Registered</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Users className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full" style={{width: '65%'}}></div>
          </div>
        </motion.div>

        {/* Students Card */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -6 }}
          className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl shadow-lg p-6 border border-orange-200 hover:shadow-2xl transition-all"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-orange-700 uppercase tracking-wide">Students Enrolled</p>
              <p className="text-4xl font-bold text-orange-900 mt-2">{students.length}</p>
              <div className="flex items-center gap-1 text-sm font-medium text-orange-600 mt-2">
                <TrendingUp className="w-4 h-4" />
                <span>Total</span>
              </div>
            </div>
            <div className="w-14 h-14 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-orange-200 rounded-full h-2">
            <div className="bg-orange-600 h-2 rounded-full" style={{width: '80%'}}></div>
          </div>
        </motion.div>
      </motion.div>

      {/* System Status & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Status */}
        <div className="lg:col-span-2">
          <motion.div
            variants={itemVariants}
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
          >
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              System Status
            </h3>
            <div className="space-y-3">
              {/* Database Status */}
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-50 to-emerald-100/50 rounded-lg border border-emerald-200">
                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">Database Connected</p>
                  <p className="text-xs text-slate-600">All systems operational</p>
                </div>
                <Database className="w-5 h-5 text-emerald-600" />
              </div>

              {/* Conflicts Status */}
              {conflicts.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 p-4 bg-gradient-to-r from-red-50 to-red-100/50 rounded-lg border border-red-200"
                >
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">{conflicts.length} Conflicts Detected</p>
                    <p className="text-xs text-slate-600">Review and resolve scheduling issues</p>
                  </div>
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </motion.div>
              ) : (
                <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-50 to-emerald-100/50 rounded-lg border border-emerald-200">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">No Conflicts</p>
                    <p className="text-xs text-slate-600">All schedules are optimized</p>
                  </div>
                </div>
              )}

              {/* Time Slots Status */}
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100/50 rounded-lg border border-blue-200">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">{timeSlots.length} Time Slots Scheduled</p>
                  <p className="text-xs text-slate-600">Current semester timetable</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Stats */}
        <motion.div
          variants={itemVariants}
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
        >
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="border-b border-slate-200 pb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-600">Rooms Available</span>
                <span className="text-2xl font-bold text-slate-900">{rooms.length}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1.5">
                <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: `${(rooms.length / 50) * 100}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-600">Utilization</span>
                <span className="text-2xl font-bold text-slate-900">{Math.round((timeSlots.length / (rooms.length * 20 + 1)) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1.5">
                <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(timeSlots.length / (rooms.length * 20 + 1)) * 100}%` }}></div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        variants={itemVariants}
        className="bg-white p-6 rounded-xl shadow-sm border border-slate-200"
      >
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => openModal('department')}
            className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg hover:shadow-lg transition-all flex flex-col items-center gap-2 border border-blue-200"
          >
            <Building2 className="w-6 h-6 text-blue-600" />
            <span className="text-xs font-medium text-slate-900">Add Department</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => openModal('course')}
            className="p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg hover:shadow-lg transition-all flex flex-col items-center gap-2 border border-emerald-200"
          >
            <BookPlus className="w-6 h-6 text-emerald-600" />
            <span className="text-xs font-medium text-slate-900">Add Course</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => openModal('faculty')}
            className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg hover:shadow-lg transition-all flex flex-col items-center gap-2 border border-purple-200"
          >
            <UserPlus className="w-6 h-6 text-purple-600" />
            <span className="text-xs font-medium text-slate-900">Add Faculty</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => openModal('room')}
            className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg hover:shadow-lg transition-all flex flex-col items-center gap-2 border border-orange-200"
          >
            <MapPin className="w-6 h-6 text-orange-600" />
            <span className="text-xs font-medium text-slate-900">Add Room</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
