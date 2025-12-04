// components/ConflictAlert.tsx
import React from 'react';
import { AlertCircle, CheckCircle, Info, Lightbulb, Clock, Users, MapPin, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ConflictCheckResult } from '@/utils/conflictUtils';

interface ConflictAlertProps {
  result: ConflictCheckResult;
  showSuccessMessage?: boolean;
}

const getConflictIcon = (type: string) => {
  switch (type) {
    case 'faculty':
      return <Users className="w-4 h-4" />;
    case 'room':
      return <MapPin className="w-4 h-4" />;
    case 'time':
      return <Clock className="w-4 h-4" />;
    case 'course':
      return <AlertTriangle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

const getConflictColor = (type: string) => {
  switch (type) {
    case 'faculty':
      return 'from-blue-50 to-blue-100 border-blue-300 text-blue-800 text-blue-700';
    case 'room':
      return 'from-purple-50 to-purple-100 border-purple-300 text-purple-800 text-purple-700';
    case 'time':
      return 'from-orange-50 to-orange-100 border-orange-300 text-orange-800 text-orange-700';
    case 'course':
      return 'from-rose-50 to-rose-100 border-rose-300 text-rose-800 text-rose-700';
    default:
      return 'from-red-50 to-red-100 border-red-300 text-red-800 text-red-700';
  }
};

export const ConflictAlert: React.FC<ConflictAlertProps> = ({ result, showSuccessMessage = true }) => {
  const errorCount = result.conflicts.filter(c => c.severity === 'error').length;
  const warningCount = result.conflicts.filter(c => c.severity === 'warning').length;

  // Show success message if no conflicts
  if (!result.hasConflicts && showSuccessMessage) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-300 rounded-lg shadow-sm"
      >
        <div className="flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-green-800">✅ No Conflicts Detected</p>
            <p className="text-sm text-green-700 mt-1">This time slot can be scheduled successfully.</p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (!result.hasConflicts) return null;

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-red-800">
              {errorCount > 0 ? `${errorCount} Error${errorCount !== 1 ? 's' : ''}` : 'Conflict Detected'}
              {warningCount > 0 && `, ${warningCount} Warning${warningCount !== 1 ? 's' : ''}`}
            </p>
            <p className="text-xs text-red-700">
              {result.canProceed ? 'With warnings' : 'Scheduling blocked'}
            </p>
          </div>
        </div>
        <div className="text-right text-xs">
          <p className="text-red-600 font-semibold">{result.conflicts.length} total</p>
        </div>
      </div>

      {/* Error conflicts - must fix */}
      <AnimatePresence>
        {result.conflicts.filter(c => c.severity === 'error').map((conflict, index) => {
          const [bgColor, borderColor, textColor, subTextColor] = getConflictColor(conflict.type).split(' ');
          return (
            <motion.div
              key={`error-${index}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className={`p-4 rounded-lg border bg-gradient-to-r ${getConflictColor(conflict.type)}`}
            >
              <div className="flex items-start gap-3">
                <div className="text-red-600 flex-shrink-0 mt-0.5">
                  {getConflictIcon(conflict.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold capitalize text-red-800">
                    {conflict.type} Conflict — Must Fix
                  </p>
                  <p className="text-sm mt-1 text-red-700 break-words">
                    {conflict.message}
                  </p>
                  {conflict.conflictingSlot && (
                    <div className="mt-2 p-2 bg-white/50 rounded text-xs text-red-700">
                      <p><strong>Conflicting with:</strong> {conflict.conflictingSlot.type} at {conflict.conflictingSlot.startTime}-{conflict.conflictingSlot.endTime}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Warning conflicts - proceed with caution */}
      <AnimatePresence>
        {result.conflicts.filter(c => c.severity === 'warning').map((conflict, index) => {
          const [bgColor, borderColor, textColor, subTextColor] = getConflictColor(conflict.type).split(' ');
          return (
            <motion.div
              key={`warning-${index}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className={`p-4 rounded-lg border bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold capitalize text-amber-800">
                    {conflict.type} Warning
                  </p>
                  <p className="text-sm mt-1 text-amber-700 break-words">
                    {conflict.message}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Suggestions */}
      {result.suggestions && result.suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-300 rounded-lg"
        >
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-blue-800 mb-2">💡 Suggestions to Resolve:</p>
              <ul className="space-y-1">
                {result.suggestions.map((suggestion, index) => (
                  <li key={index} className="text-sm text-blue-700 flex items-start gap-2">
                    <span className="text-blue-500 font-bold mt-0.5">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Status message */}
      {!result.canProceed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 bg-red-100 border border-red-400 rounded-lg"
        >
          <p className="text-sm text-red-800 font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Cannot save - Please fix all errors before proceeding
          </p>
        </motion.div>
      )}
    </div>
  );
};