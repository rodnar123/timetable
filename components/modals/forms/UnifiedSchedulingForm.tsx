'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Clock, Users, BookOpen, Share2, CalendarPlus } from 'lucide-react';
import { Course, Department, Faculty, Room, TimeSlot, LessonType, GroupType, Program } from '@/types/database';
import { TimeSlotFormData, JointSessionFormData, SplitClassFormData, SplitClassGroup } from '@/types/forms';
import { validateTimeSlotForm, validateJointSessionForm, validateSplitClassForm, ValidationError } from '@/utils/formValidation';
import { ConflictCheckResult } from '@/utils/conflictUtils';
import { checkTimeSlotConflicts, checkJointSessionConflicts, checkSplitClassConflicts } from '@/utils/conflictUtils';
import { ConflictAlert } from '@/components/ConflictAlert';
import { getDayName } from '@/utils/helpers';
import { Plus, Trash2 } from 'lucide-react';

type SchedulingMode = 'add' | 'joint' | 'split';

interface UnifiedSchedulingFormProps {
  formData: any;
  setFormData: (data: any) => void;
  departments: Department[];
  programs: Program[];
  courses: Course[];
  faculty: Faculty[];
  rooms: Room[];
  timeSlots: TimeSlot[];
  onConflictChange?: (result: ConflictCheckResult | null) => void;
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
  initialMode?: SchedulingMode;
}

/**
 * Unified Scheduling Form - Centralized management of:
 * 1. Add Time Slot (single class for one program/year)
 * 2. Joint Session (one course for multiple programs/year levels)
 * 3. Split Class (one course split into multiple groups with different schedules)
 * 
 * All three modes use the same conflict detection logic via UniversalConflictDetector
 */
export default function UnifiedSchedulingForm({
  formData,
  setFormData,
  departments,
  programs,
  courses,
  faculty,
  rooms,
  timeSlots,
  onConflictChange,
  onValidationChange,
  initialMode = 'add'
}: UnifiedSchedulingFormProps) {
  const [mode, setMode] = useState<SchedulingMode>(formData.mode || initialMode);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [conflictResult, setConflictResult] = useState<ConflictCheckResult | null>(null);
  const [timeError, setTimeError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Sync mode when formData.mode changes (important for edit)
  useEffect(() => {
    if (formData.mode && formData.mode !== mode) {
      setMode(formData.mode as SchedulingMode);
    }
  }, [formData.mode]);

  // Initialize form data based on mode (only once on mount)
  useEffect(() => {
    if (!isInitialized) {
      setIsInitialized(true);
      
      // Only set defaults if values are missing
      const initialData: any = {
        ...formData,
        mode: formData.mode || mode,
        // Common fields - preserve existing values
        academicYear: formData.academicYear || '2025',
        semester: formData.semester !== undefined ? formData.semester : 1,
      };
      
      // Add mode-specific defaults only if not present (excluding day/time for new entries)
      if (mode === 'add') {
        // Only set defaults if editing (has id)
        if (formData.id) {
          if (formData.dayOfWeek === undefined) initialData.dayOfWeek = 1;
          if (!formData.startTime) initialData.startTime = '08:00';
          if (!formData.endTime) initialData.endTime = '10:00';
        }
        if (formData.yearLevel === undefined) initialData.yearLevel = 1;
        if (!formData.type) initialData.type = LessonType.Lecture;
      } else if (mode === 'joint') {
        if (!formData.programGroups) initialData.programGroups = [];
        // Only set time defaults if editing (has groupId)
        if (formData.groupId) {
          if (formData.dayOfWeek === undefined) initialData.dayOfWeek = 1;
          if (!formData.startTime) initialData.startTime = '08:00';
          if (!formData.endTime) initialData.endTime = '10:00';
        }
        if (!formData.type) initialData.type = LessonType.Lecture;
      } else if (mode === 'split') {
        if (!formData.groups) initialData.groups = [];
        if (formData.yearLevel === undefined) initialData.yearLevel = 1;
        if (!formData.type) initialData.type = LessonType.Tutorial;
      }
      
      setFormData(initialData);
    }
  }, []);

  // Validate form based on mode
  useEffect(() => {
    let validation: any = { isValid: false, errors: [] };

    switch (mode) {
      case 'add':
        validation = validateTimeSlotForm(formData);
        break;
      case 'joint':
        validation = validateJointSessionForm(formData);
        break;
      case 'split':
        validation = validateSplitClassForm(formData);
        break;
    }

    setValidationErrors(validation.errors);
    onValidationChange?.(validation.isValid, validation.errors);
  }, [formData, mode, onValidationChange]);

  // Check conflicts based on mode
  useEffect(() => {
    // Validate times first
    if (formData.startTime && formData.endTime) {
      if (formData.endTime <= formData.startTime) {
        setTimeError('End time must be after start time');
        setConflictResult(null);
        onConflictChange?.(null);
        return;
      } else {
        setTimeError(null);
      }
    }

    // Check conflicts based on mode
    let result: ConflictCheckResult | null = null;

    try {
      switch (mode) {
        case 'add':
          if (formData.facultyId && formData.roomId && formData.courseId && 
              formData.dayOfWeek && formData.startTime && formData.endTime &&
              formData.academicYear && formData.semester && formData.yearLevel) {
            result = checkTimeSlotConflicts(
              formData,
              timeSlots,
              formData.id,
              faculty,
              rooms,
              courses
            );
          }
          break;
        case 'joint':
          if (formData.courseId && formData.facultyId && formData.roomId && 
              formData.programGroups?.length > 0) {
            result = checkJointSessionConflicts(
              formData,
              timeSlots,
              faculty,
              rooms,
              courses
            );
          }
          break;
        case 'split':
          if (formData.courseId && formData.programId && formData.yearLevel &&
              formData.groups?.length >= 2) {
            result = checkSplitClassConflicts(
              formData,
              timeSlots,
              faculty,
              rooms,
              courses
            );
          }
          break;
      }
    } catch (error) {
      console.error('Conflict detection error:', error);
    }

    setConflictResult(result);
    onConflictChange?.(result);
  }, [formData, mode, timeSlots, faculty, rooms, courses, onConflictChange]);

  const switchMode = (newMode: SchedulingMode) => {
    setMode(newMode);
    
    // Preserve common fields, reset mode-specific fields
    const baseData = {
      academicYear: formData.academicYear || '2025',
      semester: formData.semester !== undefined ? formData.semester : 1,
      mode: newMode
    };
    
    // Add mode-specific defaults (no day/time defaults for clean slate)
    if (newMode === 'add') {
      setFormData({
        ...baseData,
        yearLevel: 1,
        type: LessonType.Lecture
      });
    } else if (newMode === 'joint') {
      setFormData({
        ...baseData,
        programGroups: [],
        type: LessonType.Lecture
      });
    } else if (newMode === 'split') {
      setFormData({
        ...baseData,
        groups: [],
        yearLevel: 1,
        type: LessonType.Tutorial
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 text-white p-8 rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <CalendarPlus className="w-8 h-8" />
            Schedule Manager
          </h2>
          <p className="text-indigo-100 text-sm">Unified interface for all scheduling needs • Real-time conflict detection</p>
        </div>
      </div>

      {/* Mode Selector - Modern Tabs */}
      <div className="bg-white/40 backdrop-blur-xl border border-white/20 rounded-2xl p-5 shadow-xl">
        <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-4">Scheduling Mode</p>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => switchMode('add')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 ${
              mode === 'add'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                : 'bg-white/30 text-gray-900 hover:bg-white/40 hover:shadow-md backdrop-blur-sm border border-white/40'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            Add Time Slot
          </button>
          <button
            onClick={() => switchMode('joint')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 ${
              mode === 'joint'
                ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-105'
                : 'bg-white/30 text-gray-900 hover:bg-white/40 hover:shadow-md backdrop-blur-sm border border-white/40'
            }`}
          >
            <Share2 className="w-5 h-5" />
            Joint Session
          </button>
          <button
            onClick={() => switchMode('split')}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 ${
              mode === 'split'
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30 scale-105'
                : 'bg-white/30 text-gray-900 hover:bg-white/40 hover:shadow-md backdrop-blur-sm border border-white/40'
            }`}
          >
            <Users className="w-5 h-5" />
            Split Class
          </button>
        </div>
      </div>

      {/* Mode Info - Glassmorphic */}
      <div className={`bg-gradient-to-r rounded-2xl p-5 backdrop-blur-xl border shadow-lg ${
        mode === 'add' ? 'from-blue-50/60 to-cyan-50/60 border-blue-200/30 bg-blue-50/40' :
        mode === 'joint' ? 'from-indigo-50/60 to-purple-50/60 border-indigo-200/30 bg-indigo-50/40' :
        'from-purple-50/60 to-pink-50/60 border-purple-200/30 bg-purple-50/40'
      }`}>
        <p className="text-sm font-medium ${
          mode === 'add' ? 'text-blue-900' :
          mode === 'joint' ? 'text-indigo-900' :
          'text-purple-900'
        }">
          {mode === 'add' && '📚 Schedule a single class for one program/year level'}
          {mode === 'joint' && '🤝 One course taught to multiple programs simultaneously'}
          {mode === 'split' && '👥 Divide one course into multiple independent groups'}
        </p>
      </div>

      {/* Conflict Alert */}
      {conflictResult && <ConflictAlert result={conflictResult} />}
      {timeError && (
        <div className="bg-red-50/60 backdrop-blur-xl border border-red-200/30 rounded-xl p-4 flex gap-3 shadow-md">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 font-medium">{timeError}</p>
        </div>
      )}

      {/* Common Fields Section */}
      <div className="bg-white/40 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-xl">
        <h3 className="text-lg font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-5 flex items-center gap-2">
          <Clock className="w-5 h-5 text-gray-600" />
          Academic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Academic Year */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Academic Year <span className="text-rose-400">*</span></label>
            <select
              value={formData.academicYear || '2025'}
              onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-white/30 backdrop-blur-sm border border-white/40 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/60 focus:bg-white/50 focus:border-blue-400/60 transition-all duration-200 text-sm shadow-lg hover:bg-white/40 hover:border-white/50 hover:shadow-xl"
            >
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

          {/* Semester */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Semester <span className="text-rose-400">*</span></label>
            <select
              value={formData.semester || 1}
              onChange={(e) => setFormData({ ...formData, semester: parseInt(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl bg-white/30 backdrop-blur-sm border border-white/40 text-gray-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/60 focus:bg-white/50 focus:border-blue-400/60 transition-all duration-200 text-sm shadow-lg hover:bg-white/40 hover:border-white/50 hover:shadow-xl"
            >
              <option value={1}>Semester 1</option>
              <option value={2}>Semester 2</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mode-Specific Fields */}
      {mode === 'add' && (
        <AddTimeSlotFields
          formData={formData}
          setFormData={setFormData}
          courses={courses}
          faculty={faculty}
          rooms={rooms}
          validationErrors={validationErrors}
        />
      )}

      {mode === 'joint' && (
        <JointSessionFields
          formData={formData}
          setFormData={setFormData}
          programs={programs}
          courses={courses}
          faculty={faculty}
          rooms={rooms}
          validationErrors={validationErrors}
        />
      )}

      {mode === 'split' && (
        <SplitClassFields
          formData={formData}
          setFormData={setFormData}
          programs={programs}
          courses={courses}
          faculty={faculty}
          rooms={rooms}
          validationErrors={validationErrors}
        />
      )}

      {/* Validation Summary */}
      {validationErrors.length > 0 && (
        <div className="bg-amber-50/60 backdrop-blur-xl border border-amber-200/30 rounded-xl p-5 shadow-md">
          <p className="text-sm font-bold text-amber-900 mb-3">⚠️ Please fix validation issues:</p>
          <ul className="text-sm text-amber-800 space-y-2">
            {validationErrors.map((error, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-600 font-bold mt-0.5">•</span>
                <span>{error.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// Add Time Slot Fields Component
function AddTimeSlotFields({
  formData,
  setFormData,
  courses,
  faculty,
  rooms,
  validationErrors
}: any) {
  return (
    <div className="bg-gradient-to-br from-blue-50/40 to-cyan-50/40 backdrop-blur-xl border-2 border-blue-200/30 rounded-2xl p-6 shadow-lg space-y-6">
      <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent flex items-center gap-2">
        <BookOpen className="w-6 h-6 text-blue-600" />
        Class Details
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Course */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">📚 Course <span className="text-rose-400">*</span></label>
          <select
            value={formData.courseId || ''}
            onChange={(e) => {
              const course = courses.find((c: Course) => c.id === e.target.value);
              setFormData({
                ...formData,
                courseId: e.target.value,
                yearLevel: course?.yearLevel || 1,
                departmentId: course?.departmentId || ''
              });
            }}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select a Course</option>
            {courses
              .sort((a: Course, b: Course) => `${a.yearLevel}-${a.code}`.localeCompare(`${b.yearLevel}-${b.code}`))
              .map((course: Course) => (
                <option key={course.id} value={course.id}>
                  Year {course.yearLevel} - {course.code} - {course.name}
                </option>
              ))}
          </select>
        </div>

        {/* Lesson Type */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🎓 Lesson Type <span className="text-rose-400">*</span></label>
          <select
            value={formData.type || LessonType.Lecture}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            {Object.values(LessonType).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Faculty */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">👨‍🏫 Faculty <span className="text-rose-400">*</span></label>
          <select
            value={formData.facultyId || ''}
            onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select Faculty</option>
            {faculty
              .sort((a: Faculty, b: Faculty) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`))
              .map((f: Faculty) => (
                <option key={f.id} value={f.id}>{f.firstName} {f.lastName}</option>
              ))}
          </select>
        </div>

        {/* Room */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🏢 Room <span className="text-rose-400">*</span></label>
          <select
            value={formData.roomId || ''}
            onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select Room</option>
            {rooms
              .sort((a: Room, b: Room) => a.code.localeCompare(b.code))
              .map((r: Room) => (
                <option key={r.id} value={r.id}>{r.code} - {r.name} (Capacity: {r.capacity})</option>
              ))}
          </select>
        </div>
      </div>

      {/* Schedule Section */}
      <div className="border-t pt-4">
        <h4 className="text-md font-semibold text-gray-700 mb-3">Schedule</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Day */}
          <div>
            <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">📅 Day <span className="text-rose-400">*</span></label>
            <select
              value={formData.dayOfWeek !== undefined ? formData.dayOfWeek : ''}
              onChange={(e) => setFormData({ ...formData, dayOfWeek: parseInt(e.target.value) })}
              className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
            >
              <option value="">Select Day</option>
              {[1, 2, 3, 4, 5, 6, 7].map(day => (
                <option key={day} value={day}>{getDayName(day)}</option>
              ))}
            </select>
          </div>

          {/* Start Time */}
          <div>
            <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🕐 Start Time <span className="text-rose-400">*</span></label>
            <input
              type="time"
              value={formData.startTime || ''}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
            />
          </div>

          {/* End Time */}
          <div>
            <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🕑 End Time <span className="text-rose-400">*</span></label>
            <input
              type="time"
              value={formData.endTime || ''}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
            />
          </div>

          {/* Year Level */}
          <div>
            <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">📊 Year Level <span className="text-rose-400">*</span></label>
            <select
              value={formData.yearLevel || 1}
              onChange={(e) => setFormData({ ...formData, yearLevel: parseInt(e.target.value) })}
              className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
            >
              {[1, 2, 3, 4, 5, 6].map(year => (
                <option key={year} value={year}>Year {year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

// Joint Session Fields Component
function JointSessionFields({
  formData,
  setFormData,
  programs,
  courses,
  faculty,
  rooms,
  validationErrors
}: any) {
  const handleAddProgram = () => {
    setFormData({
      ...formData,
      programGroups: [...(formData.programGroups || []), { id: `pg-${Date.now()}-${Math.random()}`, programId: '', yearLevel: 1 }]
    });
  };

  const handleRemoveProgram = (index: number) => {
    setFormData({
      ...formData,
      programGroups: formData.programGroups.filter((_: any, i: number) => i !== index)
    });
  };

  return (
    <div className="bg-white border-2 border-indigo-200 rounded-lg p-5 shadow-sm space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Joint Session Details</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Course */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">📚 Course <span className="text-rose-400">*</span></label>
          <select
            value={formData.courseId || ''}
            onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select a Course</option>
            {courses
              .sort((a: Course, b: Course) => `${a.code}-${a.name}`.localeCompare(`${b.code}-${b.name}`))
              .map((course: Course) => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.name}
                </option>
              ))}
          </select>
        </div>

        {/* Lesson Type */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🎓 Lesson Type <span className="text-rose-400">*</span></label>
          <select
            value={formData.type || LessonType.Lecture}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
            className="w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl text-sm text-gray-800 font-medium transition-all duration-200 hover:bg-white/60 hover:border-white/50 focus:bg-white/70 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            {Object.values(LessonType).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        {/* Faculty */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">👨‍🏫 Faculty <span className="text-rose-400">*</span></label>
          <select
            value={formData.facultyId || ''}
            onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
            className="w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl text-sm text-gray-800 font-medium transition-all duration-200 hover:bg-white/60 hover:border-white/50 focus:bg-white/70 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select Faculty</option>
            {faculty
              .sort((a: Faculty, b: Faculty) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`))
              .map((f: Faculty) => (
                <option key={f.id} value={f.id}>{f.firstName} {f.lastName}</option>
              ))}
          </select>
        </div>

        {/* Room */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🏢 Room <span className="text-rose-400">*</span></label>
          <select
            value={formData.roomId || ''}
            onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
            className="w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl text-sm text-gray-800 font-medium transition-all duration-200 hover:bg-white/60 hover:border-white/50 focus:bg-white/70 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select Room</option>
            {rooms
              .sort((a: Room, b: Room) => a.code.localeCompare(b.code))
              .map((r: Room) => (
                <option key={r.id} value={r.id}>{r.code} - {r.name} (Capacity: {r.capacity})</option>
              ))}
          </select>
        </div>
      </div>

      {/* Schedule Section */}
      <div className="border-t border-white/20 pt-4">
        <h4 className="text-md font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-3 flex items-center gap-2">⏱️ Schedule</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Day */}
          <div>
            <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">📅 Day <span className="text-rose-400">*</span></label>
            <select
              value={formData.dayOfWeek !== undefined ? formData.dayOfWeek : ''}
              onChange={(e) => setFormData({ ...formData, dayOfWeek: parseInt(e.target.value) })}
              className="w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl text-sm text-gray-800 font-medium transition-all duration-200 hover:bg-white/60 hover:border-white/50 focus:bg-white/70 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl px-4 py-2.5"
            >
              <option value="">Select Day</option>
              {[1, 2, 3, 4, 5, 6, 7].map(day => (
                <option key={day} value={day}>{getDayName(day)}</option>
              ))}
            </select>
          </div>

          {/* Start Time */}
          <div>
            <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🕐 Start Time <span className="text-rose-400">*</span></label>
            <input
              type="time"
              value={formData.startTime || ''}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              className="w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl text-sm text-gray-800 font-medium transition-all duration-200 hover:bg-white/60 hover:border-white/50 focus:bg-white/70 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl px-4 py-2.5"
            />
          </div>

          {/* End Time */}
          <div>
            <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🕑 End Time <span className="text-rose-400">*</span></label>
            <input
              type="time"
              value={formData.endTime || ''}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              className="w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl text-sm text-gray-800 font-medium transition-all duration-200 hover:bg-white/60 hover:border-white/50 focus:bg-white/70 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl px-4 py-2.5"
            />
          </div>

          {/* Placeholder */}
          <div></div>
        </div>
      </div>

      {/* Program/Year Groups */}
      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-md font-semibold text-gray-700">Programs & Year Levels</h4>
          <button
            type="button"
            onClick={handleAddProgram}
            className="flex items-center gap-1 px-3 py-1 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        <div className="space-y-2">
          {(formData.programGroups || []).map((group: any, idx: number) => (
            <div key={group.id || `pg-${idx}`} className="flex gap-2">
            <select
                value={group.programId || ''}
                onChange={(e) => {
                  const updated = [...formData.programGroups];
                  updated[idx] = { ...updated[idx], programId: e.target.value };
                  setFormData({ ...formData, programGroups: updated });
                }}
                className="flex-1 bg-white/30 backdrop-blur-sm border border-white/40 rounded-lg text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-3 py-2"
              >
                <option value="">Select Program</option>
                {programs
                  .sort((a: Program, b: Program) => a.name.localeCompare(b.name))
                  .map((p: Program) => (
                    <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
                  ))}
              </select>
              <select
                value={group.yearLevel || 1}
                onChange={(e) => {
                  const updated = [...formData.programGroups];
                  updated[idx] = { ...updated[idx], yearLevel: parseInt(e.target.value) };
                  setFormData({ ...formData, programGroups: updated });
                }}
                className="w-24 bg-white/30 backdrop-blur-sm border border-white/40 rounded-lg text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-3 py-2"
              >
                {[1, 2, 3, 4, 5, 6].map(year => (
                  <option key={year} value={year}>Year {year}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleRemoveProgram(idx)}
                className="px-2 py-1 text-rose-400 hover:bg-rose-50 rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Split Class Fields Component
function SplitClassFields({
  formData,
  setFormData,
  programs,
  courses,
  faculty,
  rooms,
  validationErrors
}: any) {
  const handleAddGroup = () => {
    const groupNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const nextIndex = (formData.groups || []).length;
    const name = nextIndex < groupNames.length ? `Group ${groupNames[nextIndex]}` : `Group ${nextIndex + 1}`;

    setFormData({
      ...formData,
      groups: [...(formData.groups || []), { id: `grp-${Date.now()}-${Math.random()}`, name, roomId: '', facultyId: '', maxStudents: 30 }]
    });
  };

  const handleRemoveGroup = (index: number) => {
    if ((formData.groups || []).length <= 2) {
      alert('You must have at least 2 groups for a class split.');
      return;
    }
    setFormData({
      ...formData,
      groups: formData.groups.filter((_: any, i: number) => i !== index)
    });
  };

  const updateGroup = (index: number, field: string, value: any) => {
    const updated = [...(formData.groups || [])];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, groups: updated });
  };

  return (
    <div className="bg-white border-2 border-purple-200 rounded-lg p-5 shadow-sm space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">Split Class Details</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Program */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🏢 Program <span className="text-rose-400">*</span></label>
          <select
            value={formData.programId || ''}
            onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select Program</option>
            {programs
              .sort((a: Program, b: Program) => a.name.localeCompare(b.name))
              .map((p: Program) => (
                <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
              ))}
          </select>
        </div>

        {/* Year Level */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">📊 Year Level <span className="text-rose-400">*</span></label>
          <select
            value={formData.yearLevel || ''}
            onChange={(e) => setFormData({ ...formData, yearLevel: parseInt(e.target.value), courseId: '' })}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            <option value="">Select Year</option>
            {[1, 2, 3, 4, 5, 6].map(year => (
              <option key={year} value={year}>Year {year}</option>
            ))}
          </select>
        </div>

        {/* Course */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">📚 Course <span className="text-rose-400">*</span></label>
          <select
            value={formData.courseId || ''}
            onChange={(e) => {
              const course = courses.find((c: Course) => c.id === e.target.value);
              setFormData({
                ...formData,
                courseId: e.target.value,
                departmentId: course?.departmentId || '',
                programId: course?.programId || formData.programId || ''
              });
            }}
            disabled={!formData.yearLevel}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">Select Course</option>
            {courses
              .filter((c: Course) => {
                // Filter by year level only since courses don't have programId assigned
                const yearMatch = Number(c.yearLevel) === Number(formData.yearLevel);
                return yearMatch;
              })
              .sort((a: Course, b: Course) => a.code.localeCompare(b.code))
              .map((course: Course) => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.name}
                </option>
              ))}
          </select>
        </div>

        {/* Lesson Type */}
        <div>
          <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">🎓 Lesson Type <span className="text-rose-400">*</span></label>
          <select
            value={formData.type || LessonType.Tutorial}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
            className="w-full bg-white/30 backdrop-blur-sm border border-white/40 rounded-xl text-sm text-gray-900 font-semibold transition-all duration-200 hover:bg-white/40 hover:border-white/50 focus:bg-white/50 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/60 shadow-lg hover:shadow-xl px-4 py-2.5"
          >
            {Object.values(LessonType).map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Groups Summary */}
      <div className="grid grid-cols-3 gap-3 border-t pt-4">
        <div className="bg-purple-50 border border-purple-200 rounded p-3 text-center">
          <p className="text-xs text-purple-600 font-semibold uppercase">Total Groups</p>
          <p className="text-2xl font-bold text-purple-800">{(formData.groups || []).length}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded p-3 text-center">
          <p className="text-xs text-blue-600 font-semibold uppercase">Total Capacity</p>
          <p className="text-2xl font-bold text-blue-800">
            {(formData.groups || []).reduce((sum: number, g: any) => sum + (g.maxStudents || 0), 0)}
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded p-3 text-center">
          <p className="text-xs text-green-600 font-semibold uppercase">Avg per Group</p>
          <p className="text-2xl font-bold text-green-800">
            {(formData.groups || []).length > 0
              ? Math.round((formData.groups || []).reduce((sum: number, g: any) => sum + (g.maxStudents || 0), 0) / (formData.groups || []).length)
              : '—'}
          </p>
        </div>
      </div>

      {/* Groups List */}
      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-md font-semibold text-gray-700">Split Groups</h4>
          <button
            type="button"
            onClick={handleAddGroup}
            className="flex items-center gap-1 px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
          >
            <Plus className="w-4 h-4" /> Add Group
          </button>
        </div>

        <div className="space-y-3">
          {(formData.groups || []).map((group: any, idx: number) => (
            <div key={group.id || `grp-${idx}`} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <input
                    type="text"
                    value={group.name || ''}
                    onChange={(e) => updateGroup(idx, 'name', e.target.value)}
                    placeholder="Group name"
                    className="w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl text-sm text-gray-800 font-medium transition-all duration-200 hover:bg-white/60 hover:border-white/50 focus:bg-white/70 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/50 shadow-lg hover:shadow-xl px-4 py-2.5"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveGroup(idx)}
                  className="ml-2 px-2 py-1 text-rose-400 hover:bg-rose-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                {/* Faculty */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Faculty</label>
                  <select
                    value={group.facultyId || ''}
                    onChange={(e) => updateGroup(idx, 'facultyId', e.target.value)}
                    className="w-full bg-white/25 backdrop-blur-sm border border-white/40 rounded-lg text-xs text-gray-900 font-semibold transition-all duration-200 hover:bg-white/35 hover:border-white/50 focus:bg-white/40 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/50 shadow-md px-2.5 py-1.5"
                  >
                    <option value="">Select</option>
                    {faculty.map((f: Faculty) => (
                      <option key={f.id} value={f.id}>{f.firstName} {f.lastName}</option>
                    ))}
                  </select>
                </div>

                {/* Room */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Room</label>
                  <select
                    value={group.roomId || ''}
                    onChange={(e) => updateGroup(idx, 'roomId', e.target.value)}
                    className="w-full bg-white/25 backdrop-blur-sm border border-white/40 rounded-lg text-xs text-gray-900 font-semibold transition-all duration-200 hover:bg-white/35 hover:border-white/50 focus:bg-white/40 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/50 shadow-md px-2.5 py-1.5"
                  >
                    <option value="">Select</option>
                    {rooms.map((r: Room) => (
                      <option key={r.id} value={r.id}>{r.code}</option>
                    ))}
                  </select>
                </div>

                {/* Max Students */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Max Students</label>
                  <input
                    type="number"
                    value={group.maxStudents || 30}
                    onChange={(e) => updateGroup(idx, 'maxStudents', parseInt(e.target.value))}
                    className="w-full bg-white/25 backdrop-blur-sm border border-white/40 rounded-lg text-xs text-gray-900 font-semibold transition-all duration-200 hover:bg-white/35 hover:border-white/50 focus:bg-white/40 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/50 shadow-md px-2.5 py-1.5"
                  />
                </div>

                {/* Day of Week */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Day</label>
                  <select
                    value={group.dayOfWeek !== undefined ? group.dayOfWeek : ''}
                    onChange={(e) => updateGroup(idx, 'dayOfWeek', parseInt(e.target.value))}
                    className="w-full bg-white/25 backdrop-blur-sm border border-white/40 rounded-lg text-xs text-gray-900 font-semibold transition-all duration-200 hover:bg-white/35 hover:border-white/50 focus:bg-white/40 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/50 shadow-md px-2.5 py-1.5"
                  >
                    <option value="">Select Day</option>
                    {[1, 2, 3, 4, 5, 6, 7].map(day => (
                      <option key={day} value={day}>{getDayName(day).substring(0, 3)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                {/* Start Time */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Start</label>
                  <input
                    type="time"
                    value={group.startTime || ''}
                    onChange={(e) => updateGroup(idx, 'startTime', e.target.value)}
                    className="w-full bg-white/25 backdrop-blur-sm border border-white/40 rounded-lg text-xs text-gray-900 font-semibold transition-all duration-200 hover:bg-white/35 hover:border-white/50 focus:bg-white/40 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/50 shadow-md px-2.5 py-1.5"
                  />
                </div>

                {/* End Time */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">End</label>
                  <input
                    type="time"
                    value={group.endTime || ''}
                    onChange={(e) => updateGroup(idx, 'endTime', e.target.value)}
                    className="w-full bg-white/25 backdrop-blur-sm border border-white/40 rounded-lg text-xs text-gray-900 font-semibold transition-all duration-200 hover:bg-white/35 hover:border-white/50 focus:bg-white/40 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/50 shadow-md px-2.5 py-1.5"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
