// components/ScheduleValidationStatus.tsx
'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle, AlertTriangle, Clock, BookOpen, Users, AlertCircle,
  TrendingUp
} from 'lucide-react';
import { TimeSlot, Course, Program } from '@/types/database';

interface ScheduleValidationStatusProps {
  timeSlots: TimeSlot[];
  courses: Course[];
  programs: Program[];
  selectedYear: string;
  selectedSemester: number;
}

export const ScheduleValidationStatus: React.FC<ScheduleValidationStatusProps> = ({
  timeSlots,
  courses,
  programs,
  selectedYear,
  selectedSemester
}) => {
  const validation = useMemo(() => {
    const currentSlots = timeSlots.filter(
      s => s.academicYear === selectedYear && s.semester === selectedSemester
    );

    // Check for 2-hour sessions
    const invalidDurationSlots = currentSlots.filter(slot => {
      const start = new Date(`1970/01/01 ${slot.startTime}`);
      const end = new Date(`1970/01/01 ${slot.endTime}`);
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      return hours !== 2;
    });

    // Check for all 5 session types per course
    const courseSessionTypes = new Map<string, Set<string>>();
    currentSlots.forEach(slot => {
      if (!courseSessionTypes.has(slot.courseId)) {
        courseSessionTypes.set(slot.courseId, new Set());
      }
      courseSessionTypes.get(slot.courseId)?.add(slot.type?.toLowerCase() || '');
    });

    const incompleteSessionTypes = Array.from(courseSessionTypes.entries()).filter(
      ([_, types]) => types.size < 5
    ).length;

    // Check for 6 hours per course
    const courseHours = new Map<string, number>();
    currentSlots.forEach(slot => {
      const start = new Date(`1970/01/01 ${slot.startTime}`);
      const end = new Date(`1970/01/01 ${slot.endTime}`);
      const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      courseHours.set(slot.courseId, (courseHours.get(slot.courseId) || 0) + hours);
    });

    const incompleteCourseHours = Array.from(courseHours.entries()).filter(
      ([courseId, hours]) => hours !== 6
    ).length;

    // Check for 4 subjects
    const uniqueCourses = new Set(currentSlots.map(s => s.courseId)).size;

    return {
      totalSlots: currentSlots.length,
      invalidDuration: invalidDurationSlots.length,
      incompleteSessionTypes,
      incompleteCourseHours,
      uniqueCourses,
      twoHourSessionsCompliant: invalidDurationSlots.length === 0,
      sessionTypesCompliant: incompleteSessionTypes === 0,
      courseHoursCompliant: incompleteCourseHours === 0,
      fourSubjectsCompliant: uniqueCourses >= 4,
      overallValid:
        invalidDurationSlots.length === 0 &&
        incompleteSessionTypes === 0 &&
        incompleteCourseHours === 0 &&
        uniqueCourses >= 4
    };
  }, [timeSlots, selectedYear, selectedSemester, courses]);

  const requirements = [
    {
      title: '2-Hour Sessions',
      icon: Clock,
      compliant: validation.twoHourSessionsCompliant,
      detail: `${validation.twoHourSessionsCompliant ? 'All sessions are exactly 2 hours' : `${validation.invalidDuration} sessions have incorrect duration`}`,
      color: validation.twoHourSessionsCompliant ? 'green' : 'red'
    },
    {
      title: '5 Session Types',
      icon: BookOpen,
      compliant: validation.sessionTypesCompliant,
      detail: `${validation.sessionTypesCompliant ? 'All courses have all 5 session types' : `${validation.incompleteSessionTypes} courses missing session types`}`,
      color: validation.sessionTypesCompliant ? 'green' : 'amber'
    },
    {
      title: '6 Hours/Subject',
      icon: TrendingUp,
      compliant: validation.courseHoursCompliant,
      detail: `${validation.courseHoursCompliant ? 'All courses meet 6-hour requirement' : `${validation.incompleteCourseHours} courses need more hours`}`,
      color: validation.courseHoursCompliant ? 'green' : 'amber'
    },
    {
      title: '4 Subjects',
      icon: Users,
      compliant: validation.fourSubjectsCompliant,
      detail: `${validation.uniqueCourses}/4 subjects scheduled`,
      color: validation.fourSubjectsCompliant ? 'green' : 'red'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Overall Status */}
      <div
        className={`p-4 rounded-lg border-2 ${
          validation.overallValid
            ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-400'
            : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-400'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {validation.overallValid ? (
              <CheckCircle className="w-6 h-6 text-green-600" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            )}
            <div>
              <p className={`font-bold ${validation.overallValid ? 'text-green-800' : 'text-amber-800'}`}>
                {validation.overallValid
                  ? '✅ PNG Unitech Requirements Met'
                  : '⚠️ PNG Unitech Requirements - In Progress'}
              </p>
              <p className={`text-sm ${validation.overallValid ? 'text-green-700' : 'text-amber-700'}`}>
                {validation.totalSlots} time slots scheduled
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-800">{validation.uniqueCourses}/4</p>
            <p className="text-xs text-gray-600">Subjects</p>
          </div>
        </div>
      </div>

      {/* Requirements Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {requirements.map(req => {
          const Icon = req.icon;
          const bgColor =
            req.color === 'green'
              ? 'from-green-50 to-emerald-50 border-green-300'
              : req.color === 'amber'
              ? 'from-amber-50 to-yellow-50 border-amber-300'
              : 'from-red-50 to-rose-50 border-red-300';

          const textColor =
            req.color === 'green'
              ? 'text-green-700'
              : req.color === 'amber'
              ? 'text-amber-700'
              : 'text-red-700';

          const iconColor =
            req.color === 'green'
              ? 'text-green-600'
              : req.color === 'amber'
              ? 'text-amber-600'
              : 'text-red-600';

          return (
            <motion.div
              key={req.title}
              whileHover={{ y: -2 }}
              className={`p-3 rounded-lg border bg-gradient-to-br ${bgColor}`}
            >
              <div className="flex items-start gap-2 mb-2">
                <Icon className={`w-4 h-4 ${iconColor} flex-shrink-0 mt-0.5`} />
                <p className="font-semibold text-sm text-gray-800">{req.title}</p>
                {req.compliant ? (
                  <CheckCircle className="w-4 h-4 text-green-600 ml-auto flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-600 ml-auto flex-shrink-0" />
                )}
              </div>
              <p className={`text-xs ${textColor} font-medium`}>{req.detail}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Detailed Issues */}
      {!validation.overallValid && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 bg-amber-50 border border-amber-300 rounded-lg"
        >
          <p className="text-sm font-semibold text-amber-800 mb-2">⚠️ Issues to Resolve:</p>
          <ul className="text-xs text-amber-700 space-y-1">
            {validation.invalidDuration > 0 && (
              <li>• {validation.invalidDuration} session(s) don't have exactly 2-hour duration</li>
            )}
            {validation.incompleteSessionTypes > 0 && (
              <li>• {validation.incompleteSessionTypes} course(s) missing session types (need all 5: lecture, tutorial, lab, practical, project)</li>
            )}
            {validation.incompleteCourseHours > 0 && (
              <li>• {validation.incompleteCourseHours} course(s) don't have 6 hours per week</li>
            )}
            {!validation.fourSubjectsCompliant && (
              <li>• Only {validation.uniqueCourses} of 4 required subjects scheduled</li>
            )}
          </ul>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ScheduleValidationStatus;
