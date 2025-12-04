// components/ProgramScheduleValidator.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle, AlertTriangle, AlertCircle, TrendingUp, BookOpen,
  Clock, Users, Zap, Target, ChevronDown, ChevronUp, RefreshCw
} from 'lucide-react';
import { useUnitectConstraints } from '@/hooks/useUnitectConstraints';
import { TimeSlot, Course, Program } from '@/types/database';

interface ProgramScheduleValidatorProps {
  timeSlots: TimeSlot[];
  courses: Course[];
  programs: Program[];
  academicYear: string;
  semester: number;
  programId?: string;
  yearLevel?: number;
}

export const ProgramScheduleValidator: React.FC<ProgramScheduleValidatorProps> = ({
  timeSlots,
  courses,
  programs,
  academicYear,
  semester,
  programId,
  yearLevel
}) => {
  const { validateProgram, getProgramSummary, getRecommendations, validateAllPrograms } = useUnitectConstraints(
    timeSlots,
    courses,
    programs
  );

  const [validationResults, setValidationResults] = useState<any>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  // Single program validation
  useEffect(() => {
    if (programId && yearLevel) {
      const validation = validateProgram(programId, yearLevel, academicYear, semester);
      setValidationResults(validation);
    }
  }, [programId, yearLevel, academicYear, semester, validateProgram]);

  const toggleSection = (section: string) => {
    const newSet = new Set(expandedSections);
    if (newSet.has(section)) {
      newSet.delete(section);
    } else {
      newSet.add(section);
    }
    setExpandedSections(newSet);
  };

  if (!validationResults) {
    return (
      <div className="p-4 text-center">
        <RefreshCw className="w-6 h-6 text-gray-400 mx-auto mb-2 animate-spin" />
        <p className="text-gray-600">Validating program schedule...</p>
      </div>
    );
  }

  const { isValid, courseBreakdown, totalHoursScheduled, totalHoursRequired, errors, warnings } = validationResults;

  const completedCourses = courseBreakdown.filter((c: any) => c.isComplete).length;
  const incompleteCourses = courseBreakdown.filter((c: any) => c.scheduledHours > 0 && !c.isComplete).length;
  const unscheduledCourses = courseBreakdown.filter((c: any) => c.scheduledHours === 0).length;

  const progressPercentage = (totalHoursScheduled / totalHoursRequired) * 100;

  return (
    <div className="space-y-4">
      {/* Overall Status Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-4 rounded-lg border-2 ${
          isValid
            ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-400'
            : 'bg-gradient-to-br from-red-50 to-rose-50 border-red-400'
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3">
            {isValid ? (
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className={`text-lg font-bold ${isValid ? 'text-green-800' : 'text-red-800'}`}>
                {isValid ? '✅ Schedule Complete' : '❌ Schedule Incomplete'}
              </h3>
              <p className={`text-sm ${isValid ? 'text-green-700' : 'text-red-700'}`}>
                {totalHoursScheduled} / {totalHoursRequired} hours scheduled ({Math.round(progressPercentage)}%)
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-800">{completedCourses}/4</p>
            <p className="text-xs text-gray-600">Subjects Complete</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-white/50 rounded-full h-3 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progressPercentage, 100)}%` }}
            transition={{ duration: 0.5 }}
            className={`h-full rounded-full ${
              isValid
                ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                : 'bg-gradient-to-r from-orange-500 to-red-500'
            }`}
          />
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div
          whileHover={{ y: -2 }}
          className="p-3 bg-gradient-to-br from-green-50 to-green-100 border border-green-300 rounded-lg"
        >
          <p className="text-xs text-gray-600 font-semibold">COMPLETE</p>
          <p className="text-2xl font-bold text-green-700">{completedCourses}</p>
          <p className="text-xs text-green-600 mt-1">Subjects</p>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          className="p-3 bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-300 rounded-lg"
        >
          <p className="text-xs text-gray-600 font-semibold">PARTIAL</p>
          <p className="text-2xl font-bold text-amber-700">{incompleteCourses}</p>
          <p className="text-xs text-amber-600 mt-1">Subjects</p>
        </motion.div>
        <motion.div
          whileHover={{ y: -2 }}
          className="p-3 bg-gradient-to-br from-red-50 to-red-100 border border-red-300 rounded-lg"
        >
          <p className="text-xs text-gray-600 font-semibold">PENDING</p>
          <p className="text-2xl font-bold text-red-700">{unscheduledCourses}</p>
          <p className="text-xs text-red-600 mt-1">Subjects</p>
        </motion.div>
      </div>

      {/* Errors Section */}
      {errors.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 bg-red-50 border border-red-300 rounded-lg"
        >
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleSection('errors')}>
            <AlertCircle className="w-5 h-5 text-red-600" />
            <h4 className="font-semibold text-red-800">
              {errors.length} Error{errors.length !== 1 ? 's' : ''}
            </h4>
            {expandedSections.has('errors') ? (
              <ChevronUp className="w-4 h-4 ml-auto text-red-600" />
            ) : (
              <ChevronDown className="w-4 h-4 ml-auto text-red-600" />
            )}
          </div>
          {expandedSections.has('errors') && (
            <ul className="mt-2 space-y-1 text-sm text-red-700">
              {errors.map((error: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">•</span>
                  <span>{error}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}

      {/* Warnings Section */}
      {warnings.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 bg-amber-50 border border-amber-300 rounded-lg"
        >
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleSection('warnings')}>
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h4 className="font-semibold text-amber-800">
              {warnings.length} Warning{warnings.length !== 1 ? 's' : ''}
            </h4>
            {expandedSections.has('warnings') ? (
              <ChevronUp className="w-4 h-4 ml-auto text-amber-600" />
            ) : (
              <ChevronDown className="w-4 h-4 ml-auto text-amber-600" />
            )}
          </div>
          {expandedSections.has('warnings') && (
            <ul className="mt-2 space-y-1 text-sm text-amber-700">
              {warnings.map((warning: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}

      {/* Course Breakdown */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="border border-gray-300 rounded-lg overflow-hidden"
      >
        <div
          className="p-3 bg-gradient-to-r from-slate-50 to-slate-100 flex items-center gap-2 cursor-pointer"
          onClick={() => toggleSection('courses')}
        >
          <BookOpen className="w-5 h-5 text-slate-600" />
          <h4 className="font-semibold text-slate-800">Course Breakdown</h4>
          {expandedSections.has('courses') ? (
            <ChevronUp className="w-4 h-4 ml-auto text-slate-600" />
          ) : (
            <ChevronDown className="w-4 h-4 ml-auto text-slate-600" />
          )}
        </div>

        {expandedSections.has('courses') && (
          <div className="divide-y divide-gray-200">
            {courseBreakdown.map((course: any) => (
              <div key={course.courseId} className="p-3 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">{course.courseName}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {course.scheduledHours}/{course.requiredHoursPerWeek} hours
                    </p>
                  </div>
                  {course.isComplete ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : course.scheduledHours > 0 ? (
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>

                {/* Session type breakdown */}
                <div className="flex flex-wrap gap-1">
                  {course.sessionTypes.map((type: any) => (
                    <span
                      key={type.type}
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        type.hours === 2
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {type.type}: {type.hours}h
                    </span>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      course.isComplete
                        ? 'bg-green-500'
                        : 'bg-gradient-to-r from-amber-400 to-orange-400'
                    }`}
                    style={{
                      width: `${(course.scheduledHours / course.requiredHoursPerWeek) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* PNG Unitech Requirements Reference */}
      <div className="p-3 bg-purple-50 border border-purple-300 rounded-lg">
        <div className="flex items-start gap-2 cursor-pointer" onClick={() => toggleSection('requirements')}>
          <Target className="w-5 h-5 text-purple-600" />
          <h4 className="font-semibold text-purple-800">Unitech Requirements</h4>
          {expandedSections.has('requirements') ? (
            <ChevronUp className="w-4 h-4 ml-auto text-purple-600" />
          ) : (
            <ChevronDown className="w-4 h-4 ml-auto text-purple-600" />
          )}
        </div>
        {expandedSections.has('requirements') && (
          <ul className="mt-2 space-y-2 text-sm text-purple-700 ml-7">
            <li>✓ 4 subjects required per year level</li>
            <li>✓ 6 hours per subject per week minimum</li>
            <li>✓ 5 session types: Lecture, Tutorial, Lab, Practical, Project</li>
            <li>✓ Each session must be exactly 2 hours</li>
            <li>✓ Large classes (50+ students) must be split</li>
            <li>✓ Total: 24 hours per week (4 subjects × 6 hours)</li>
          </ul>
        )}
      </div>
    </div>
  );
};

export default ProgramScheduleValidator;
