// components/ConflictNotificationCenter.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, X, AlertTriangle, CheckCircle, AlertCircle, Info, 
  TrendingDown, Filter, Clock, Users, MapPin, BookOpen,
  ChevronDown, ChevronUp
} from 'lucide-react';

export interface ConflictNotification {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  details?: string;
  timestamp: Date;
  read: boolean;
  courseId?: string;
  facultyId?: string;
  roomId?: string;
  affectedCount?: number;
  metadata?: Record<string, any>;
}

interface ConflictNotificationCenterProps {
  notifications: ConflictNotification[];
  onDismiss?: (id: string) => void;
  onClearAll?: () => void;
  maxVisible?: number;
}

export const ConflictNotificationCenter: React.FC<
  ConflictNotificationCenterProps
> = ({
  notifications,
  onDismiss,
  onClearAll,
  maxVisible = 5
}) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<'all' | 'error' | 'warning'>('all');
  const [showPanel, setShowPanel] = useState(false);

  const filteredNotifications = notifications.filter(n => {
    if (filterType === 'all') return true;
    return n.type === filterType;
  });

  const unreadCount = notifications.filter(n => !n.read).length;
  const errorCount = notifications.filter(n => n.type === 'error').length;
  const warningCount = notifications.filter(n => n.type === 'warning').length;

  const toggleExpanded = (id: string) => {
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedIds(newSet);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <AlertCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      case 'success':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'from-red-50 to-red-100 border-red-300 text-red-800';
      case 'warning':
        return 'from-amber-50 to-amber-100 border-amber-300 text-amber-800';
      case 'success':
        return 'from-green-50 to-green-100 border-green-300 text-green-800';
      default:
        return 'from-blue-50 to-blue-100 border-blue-300 text-blue-800';
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'text-red-600';
      case 'warning':
        return 'text-amber-600';
      case 'success':
        return 'text-green-600';
      default:
        return 'text-blue-600';
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-w-[calc(100vw-2rem)]">
      {/* Floating notification button */}
      {!showPanel && (
        <motion.button
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowPanel(true)}
          className="absolute bottom-0 right-0 w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow relative"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </motion.button>
      )}

      {/* Notification panel */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-800">Conflict Notifications</h3>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowPanel(false)}
                  className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </motion.button>
              </div>

              {/* Summary stats */}
              <div className="flex gap-2 mb-3">
                <div className="flex-1 p-2 bg-red-100 rounded-lg text-center">
                  <p className="text-xs text-gray-600">Errors</p>
                  <p className="text-lg font-bold text-red-700">{errorCount}</p>
                </div>
                <div className="flex-1 p-2 bg-amber-100 rounded-lg text-center">
                  <p className="text-xs text-gray-600">Warnings</p>
                  <p className="text-lg font-bold text-amber-700">{warningCount}</p>
                </div>
                <div className="flex-1 p-2 bg-blue-100 rounded-lg text-center">
                  <p className="text-xs text-gray-600">Total</p>
                  <p className="text-lg font-bold text-blue-700">
                    {notifications.length}
                  </p>
                </div>
              </div>

              {/* Filter buttons */}
              <div className="flex gap-2">
                {['all', 'error', 'warning'].map(type => (
                  <button
                    key={type}
                    onClick={() =>
                      setFilterType(type as 'all' | 'error' | 'warning')
                    }
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      filterType === type
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Notifications list */}
            <div className="max-h-96 overflow-y-auto">
              {filteredNotifications.length === 0 ? (
                <div className="p-6 text-center">
                  <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-2" />
                  <p className="text-gray-600 font-medium">No conflicts detected</p>
                  <p className="text-sm text-gray-500">Your schedule is conflict-free!</p>
                </div>
              ) : (
                <div className="space-y-2 p-3">
                  {filteredNotifications.slice(0, maxVisible).map(notification => {
                    const isExpanded = expandedIds.has(notification.id);

                    return (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className={`p-3 rounded-lg border bg-gradient-to-r ${getColor(
                          notification.type
                        )} transition-all`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={getIconColor(notification.type)}>
                            {getIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <p className="font-semibold text-sm">
                                  {notification.title}
                                </p>
                                <p className="text-xs mt-1 opacity-90">
                                  {notification.message}
                                </p>
                              </div>
                              {notification.details && (
                                <button
                                  onClick={() => toggleExpanded(notification.id)}
                                  className="flex-shrink-0 p-1 hover:bg-white/30 rounded"
                                >
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </button>
                              )}
                            </div>

                            {/* Expanded details */}
                            <AnimatePresence>
                              {isExpanded && notification.details && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-2 pt-2 border-t border-current/20 text-xs"
                                >
                                  <p className="opacity-75">{notification.details}</p>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Metadata tags */}
                            {notification.metadata && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {notification.metadata.courseName && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-white/30 rounded-full text-xs">
                                    <BookOpen className="w-3 h-3" />
                                    {notification.metadata.courseName}
                                  </span>
                                )}
                                {notification.metadata.facultyName && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-white/30 rounded-full text-xs">
                                    <Users className="w-3 h-3" />
                                    {notification.metadata.facultyName}
                                  </span>
                                )}
                                {notification.metadata.roomName && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-white/30 rounded-full text-xs">
                                    <MapPin className="w-3 h-3" />
                                    {notification.metadata.roomName}
                                  </span>
                                )}
                                {notification.metadata.time && (
                                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-white/30 rounded-full text-xs">
                                    <Clock className="w-3 h-3" />
                                    {notification.metadata.time}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Dismiss button */}
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => onDismiss?.(notification.id)}
                            className="flex-shrink-0 p-1 hover:bg-white/30 rounded transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}

                  {filteredNotifications.length > maxVisible && (
                    <div className="p-2 text-center">
                      <p className="text-xs text-gray-500">
                        +{filteredNotifications.length - maxVisible} more notification
                        {filteredNotifications.length - maxVisible !== 1 ? 's' : ''}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-gray-200 p-3 bg-gray-50 flex gap-2">
                <button
                  onClick={() => onClearAll?.()}
                  className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowPanel(false)}
                  className="flex-1 px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConflictNotificationCenter;
