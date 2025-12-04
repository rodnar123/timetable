import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon, X, ChevronDown, LogOut } from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  subItems?: { id: string; label: string }[];
}

interface SidebarProps {
  sidebarOpen: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  menuItems: MenuItem[];
  setSidebarOpen?: (open: boolean) => void;
}

export default function Sidebar({ 
  sidebarOpen, 
  activeTab, 
  setActiveTab,
  menuItems,
  setSidebarOpen
}: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const handleMenuItemClick = (id: string) => {
    setActiveTab(id);
    // Auto-close sidebar on mobile after selection
    if (window.innerWidth < 1024 && setSidebarOpen) {
      setSidebarOpen(false);
    }
  };

  const toggleSubMenu = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const isActive = (id: string) => activeTab === id || activeTab.startsWith(id + '/');

  return (
    <>
      {/* Mobile backdrop overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen && setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -320 }}
        animate={{ x: sidebarOpen ? 0 : -320 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed left-0 top-14 h-[calc(100vh-56px)] w-64 bg-white shadow-xl z-40 lg:static lg:relative lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0 lg:shadow-none overflow-y-auto border-r border-slate-200 flex flex-col"
      >
        {/* Mobile close button */}
        <div className="lg:hidden absolute top-4 right-4 z-10">
          <button
            onClick={() => setSidebarOpen && setSidebarOpen(false)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Header section - logo and branding */}
        <div className="p-6 border-b border-slate-200 hidden lg:block bg-gradient-to-br from-blue-50 to-slate-50">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-11 h-11 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg"
            >
              <span className="text-white font-bold text-base">UT</span>
            </motion.div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">UNITECH</h3>
              <p className="text-xs text-slate-500 font-medium">Timetable Manager</p>
            </div>
          </motion.div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 lg:mt-4 flex-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const isItemActive = isActive(item.id);
            const isExpanded = expandedItems.includes(item.id);

            return (
              <div key={item.id}>
                <motion.button
                  whileHover={{ x: 4, backgroundColor: isItemActive ? undefined : 'rgba(51, 65, 85, 0.05)' }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    handleMenuItemClick(item.id);
                    if (hasSubItems) {
                      toggleSubMenu(item.id);
                    }
                  }}
                  className={`
                    w-full flex items-center justify-between px-4 py-3 rounded-xl
                    transition-all duration-300 text-left font-semibold text-sm
                    ${isItemActive
                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg border-0'
                      : 'text-slate-700 hover:text-slate-900'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <motion.div animate={{ scale: isItemActive ? 1.1 : 1 }} className="transition-transform">
                      <Icon className={`w-5 h-5 transition-colors ${isItemActive ? 'text-white' : 'text-slate-600'}`} />
                    </motion.div>
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.badge && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        whileHover={{ scale: 1.1 }}
                        className="px-2.5 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full font-bold shadow-md"
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </motion.span>
                    )}
                    {hasSubItems && (
                      <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
                        <ChevronDown className={`w-4 h-4 transition-colors ${isItemActive ? 'text-white' : 'text-slate-600'}`} />
                      </motion.div>
                    )}
                  </div>
                </motion.button>

                {/* Submenu Items */}
                <AnimatePresence>
                  {hasSubItems && isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="mt-2 space-y-1 pl-6 overflow-hidden"
                    >
                      {item.subItems?.map((subItem) => (
                        <motion.button
                          key={subItem.id}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleMenuItemClick(subItem.id)}
                          className={`
                            w-full px-3 py-2.5 text-sm text-left rounded-lg font-medium
                            transition-all duration-200 flex items-center gap-2
                            ${activeTab === subItem.id
                              ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                              : 'text-slate-600 hover:bg-slate-100'
                            }
                          `}
                        >
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: activeTab === subItem.id ? 1 : 0.7 }}
                            className={`w-2 h-2 rounded-full ${activeTab === subItem.id ? 'bg-white' : 'bg-slate-400'}`}
                          />
                          {subItem.label}
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Footer - Logout */}
        <div className="mt-auto p-4 border-t border-slate-200 bg-white flex-shrink-0">
          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="w-full px-4 py-3 rounded-xl font-semibold transition-all 
              flex items-center justify-center gap-2 
              text-red-600 hover:bg-red-50 hover:text-red-700 hover:shadow-md
              border-2 border-red-200 hover:border-red-400"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </motion.button>

          <p className="text-xs text-slate-400 text-center mt-4 hidden lg:block font-medium">
            © 2025 PNG Unitech
          </p>
        </div>
      </motion.aside>
    </>
  );
}
