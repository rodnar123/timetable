'use client';

import React, { useState } from 'react';
import { Menu, Bell, User, ChevronDown, Moon, Sun, Search, Command, LogOut, Settings, AlertCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Conflict } from '@/types/database';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  showNotifications: boolean;
  setShowNotifications: (show: boolean) => void;
  conflicts: Conflict[];
}

const Header: React.FC<HeaderProps> = ({ 
  sidebarOpen, 
  setSidebarOpen, 
  showNotifications, 
  setShowNotifications,
  conflicts 
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSearchPalette, setShowSearchPalette] = useState(false);

  // Handle keyboard shortcut for search (Cmd+K or Ctrl+K)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearchPalette(!showSearchPalette);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSearchPalette]);

  return (
    <>
      <header className="sticky top-0 z-30 bg-gradient-to-r from-white to-slate-50 border-b border-slate-200 shadow-sm h-14">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 h-full">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: 'rgba(51, 65, 85, 0.1)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors lg:hidden"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5 text-slate-700" />
            </motion.button>

            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="hidden lg:flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-xs">UT</span>
              </div>
              <h1 className="text-sm font-bold text-slate-900">UNITECH Timetable</h1>
            </motion.div>

            <h2 className="text-base sm:text-lg font-bold text-slate-900 lg:hidden">
              Timetable
            </h2>
          </div>

          {/* Center Section - Search */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="hidden md:flex flex-1 max-w-xs mx-8">
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={() => setShowSearchPalette(true)}
              className="w-full px-4 py-2.5 bg-gradient-to-r from-slate-100 to-slate-200 rounded-xl flex items-center justify-between text-slate-600 hover:from-slate-200 hover:to-slate-300 transition-all shadow-sm border border-slate-300 hover:border-slate-400 font-medium text-sm"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                <span>Search...</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs bg-white px-2.5 py-1 rounded-lg border border-slate-200 font-semibold">
                <Command className="w-3 h-3" />
                <span>K</span>
              </div>
            </motion.button>
          </motion.div>

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {/* Notifications */}
            <motion.div className="relative">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors relative group"
                aria-label="View notifications"
              >
                <Bell className="w-5 h-5 text-slate-700 group-hover:text-blue-600 transition-colors" />
                <AnimatePresence>
                  {conflicts.length > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      whileHover={{ scale: 1.2 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg"
                    >
                      {conflicts.length > 9 ? '9+' : conflicts.length}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Notifications Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                    className="absolute right-0 mt-3 w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden"
                  >
                    <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">
                        🔔 Notifications
                      </h3>
                      {conflicts.length > 0 && (
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="px-3 py-1.5 bg-gradient-to-r from-red-100 to-red-200 text-red-700 text-xs rounded-full font-bold shadow-sm">
                          {conflicts.length} new
                        </motion.span>
                      )}
                    </div>
                    
                    <div className="max-h-80 overflow-y-auto">
                      {conflicts.length === 0 ? (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-8 text-center">
                          <div className="w-14 h-14 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <Bell className="w-7 h-7 text-slate-400" />
                          </div>
                          <p className="text-sm font-medium text-slate-600">All caught up!</p>
                          <p className="text-xs text-slate-500 mt-1">No conflicts at the moment</p>
                        </motion.div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {conflicts.slice(0, 5).map((conflict, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                              className="p-4 cursor-pointer transition-colors"
                            >
                              <div className="flex items-start gap-3">
                                <motion.div whileHover={{ rotate: 10, scale: 1.1 }}>
                                  <AlertCircle className="w-5 h-5 text-red-500 mt-1 flex-shrink-0" />
                                </motion.div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-bold text-slate-900 capitalize">
                                    ⚠️ {conflict.type} Conflict
                                  </p>
                                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                                    {conflict.description}
                                  </p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                      conflict.severity === 'high' ? 'bg-red-100 text-red-700' :
                                      conflict.severity === 'medium' ? 'bg-orange-100 text-orange-700' :
                                      'bg-yellow-100 text-yellow-700'
                                    }`}>
                                      {conflict.severity}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                          {conflicts.length > 5 && (
                            <div className="p-3 text-center border-t border-slate-100 bg-slate-50">
                              <p className="text-xs text-slate-500">
                                +{conflicts.length - 5} more conflicts
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.1, rotate: 20 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors group"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5 text-slate-700 group-hover:text-amber-600 transition-colors" />
              ) : (
                <Moon className="w-5 h-5 text-slate-700 group-hover:text-blue-600 transition-colors" />
              )}
            </motion.button>

            {/* Divider */}
            <motion.div initial={{ opacity: 0, scaleY: 0 }} animate={{ opacity: 1, scaleY: 1 }} className="h-6 w-px bg-gradient-to-b from-transparent via-slate-300 to-transparent mx-2" />

            {/* User Profile Menu */}
            <motion.div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 px-3 py-2.5 hover:bg-slate-100 rounded-xl transition-colors group"
              >
                <motion.div 
                  whileHover={{ scale: 1.1 }}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow"
                >
                  <User className="w-4 h-4 text-white" />
                </motion.div>
                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-sm font-bold text-slate-900">Admin</span>
                  <span className="text-xs text-slate-500 font-medium">Administrator</span>
                </div>
                <motion.div animate={{ rotate: showProfileMenu ? 180 : 0 }} transition={{ duration: 0.3 }}>
                  <ChevronDown className="w-4 h-4 text-slate-600" />
                </motion.div>
              </motion.button>

              {/* Profile Dropdown */}
              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                    className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden"
                  >
                    <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-slate-50">
                      <p className="text-sm font-bold text-slate-900">Admin User</p>
                      <p className="text-xs text-slate-500 mt-1 font-medium">admin@unitech.edu.pg</p>
                    </div>

                    <div className="py-2">
                      <motion.button whileHover={{ x: 4, backgroundColor: 'rgba(59, 130, 246, 0.1)' }} className="w-full px-6 py-3 text-sm text-slate-700 hover:text-blue-600 flex items-center gap-3 transition-all font-medium">
                        <User className="w-4 h-4" />
                        Profile
                      </motion.button>
                      <motion.button whileHover={{ x: 4, backgroundColor: 'rgba(59, 130, 246, 0.1)' }} className="w-full px-6 py-3 text-sm text-slate-700 hover:text-blue-600 flex items-center gap-3 transition-all font-medium">
                        <Settings className="w-4 h-4" />
                        Settings
                      </motion.button>
                    </div>

                    <div className="border-t border-slate-200 py-2">
                      <motion.button whileHover={{ x: 4, backgroundColor: 'rgba(239, 68, 68, 0.1)' }} className="w-full px-6 py-3 text-sm text-red-600 hover:text-red-700 flex items-center gap-3 transition-all font-medium">
                        <LogOut className="w-4 h-4" />
                        Logout
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Search Command Palette */}
      <AnimatePresence>
        {showSearchPalette && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50"
            onClick={() => setShowSearchPalette(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                  <Search className="w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search departments, courses, faculty, rooms..."
                    autoFocus
                    className="flex-1 bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none text-base"
                  />
                  <button onClick={() => setShowSearchPalette(false)} className="p-1 hover:bg-slate-100 rounded">
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>

                <div className="max-h-96 overflow-y-auto">
                  <div className="px-4 py-8 text-center text-slate-500">
                    <p className="text-sm">Start typing to search...</p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-600 flex items-center justify-between">
                  <div className="flex gap-2">
                    <kbd className="px-2 py-1 bg-white border border-slate-300 rounded">↑↓</kbd>
                    <span>Navigate</span>
                    <kbd className="px-2 py-1 bg-white border border-slate-300 rounded ml-3">⏎</kbd>
                    <span>Select</span>
                  </div>
                  <kbd className="px-2 py-1 bg-white border border-slate-300 rounded">Esc</kbd>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
