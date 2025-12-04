'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, AlertCircle, Clock, Users, Trash2 } from 'lucide-react';
import { Course, Department, Faculty, Room, TimeSlot, LessonType, GroupType, Program } from '@/types/database';
import { getDayName } from '@/utils/helpers';
import { checkJointSessionConflicts, ConflictCheckResult } from '@/utils/conflictUtils';
import { ConflictAlert } from '@/components/ConflictAlert';
import { ValidationError, validateJointSessionForm } from '@/utils/formValidation';
import { useFormValidation } from '@/hooks/useFormValidation';

interface JointSessionFormProps {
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
}

/**
 * Joint Session Form - One course taught to multiple programs at different year levels
 * 
 * Example: English 101 taught to:
 * - Computer Science Year 1
 * - Computer Science Year 2
 * - Engineering Year 1
 * - Engineering Year 3
 * All in the same time slot with one faculty member
 */
export default function JointSessionForm({
  formData,
  setFormData,
  departments,
  programs,
  courses,
  faculty,
  rooms,
  timeSlots,
  onConflictChange,
  onValidationChange
}: JointSessionFormProps) {
  const [timeError, setTimeError] = useState<string | null>(null);
  const [conflictResult, setConflictResult] = useState<ConflictCheckResult | null>(null);
  
  // Use validation hook
  const { isValid, validationErrors, hasFieldError, getFieldError } = useFormValidation({
    validateFn: validateJointSessionForm,
    formData,
    onValidationChange
  });
  
  // Initialize form data if needed
  useEffect(() => {
    const initializedData = {
      ...formData,
      courseId: formData.courseId || '',
      programGroups: formData.programGroups || [], // Array of { id, programId, yearLevel }
      dayOfWeek: formData.dayOfWeek || 1,
      groupId: formData.groupId || `joint-${Date.now()}`
    };
    
    if (JSON.stringify(initializedData) !== JSON.stringify(formData)) {
      setFormData(initializedData);
    }
  }, []);
  
  // Validate time and check conflicts
  useEffect(() => {
    if (formData.startTime && formData.endTime) {
      if (formData.endTime <= formData.startTime) {
        setTimeError('End time must be after start time');
        setConflictResult(null);
      } else {
        setTimeError(null);
        
        // Check conflicts only if we have all required data
        if (formData.courseId && formData.facultyId && formData.roomId && formData.programGroups?.length > 0) {
          const result = checkJointSessionConflicts(
            formData,
            timeSlots,
            faculty,
            rooms,
            courses
          );
          setConflictResult(result);
          onConflictChange?.(result);
        }
      }
    }
  }, [
    formData.startTime,
    formData.endTime,
    formData.courseId,
    formData.facultyId,
    formData.roomId,
    formData.dayOfWeek,
    formData.programGroups,
    formData.academicYear,
    formData.semester,
    timeSlots,
    faculty,
    rooms,
    courses,
    onConflictChange
  ]);
  
  const getCourse = (courseId: string) => courses.find(c => c.id === courseId);
  const getProgram = (programId: string) => programs.find(p => p.id === programId);
  
  // Get available programs to add (not already in the session)
  const getAvailablePrograms = () => {
    const selectedProgramIds = new Set(formData.programGroups?.map((g: any) => g.programId) || []);
    return programs.filter(p => !selectedProgramIds.has(p.id));
  };
  
  const handleAddProgramGroup = () => {
    if (!formData.courseId) {
      alert('Please select a course first');
      return;
    }
    
    const course = getCourse(formData.courseId);
    if (!course) return;
    
    // Create new program group with default year level from course
    const newGroup = {
      id: `group-${Date.now()}`,
      programId: '',
      yearLevel: course.yearLevel // Default to course's year level
    };
    
    setFormData({
      ...formData,
      programGroups: [...(formData.programGroups || []), newGroup]
    });
  };
  
  const handleRemoveProgramGroup = (groupId: string) => {
    setFormData({
      ...formData,
      programGroups: formData.programGroups.filter((g: any) => g.id !== groupId)
    });
  };
  
  const handleUpdateProgramGroup = (groupId: string, field: string, value: any) => {
    setFormData({
      ...formData,
      programGroups: formData.programGroups.map((g: any) => 
        g.id === groupId ? { ...g, [field]: value } : g
      )
    });
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-4 rounded-lg shadow-sm mb-6">
        <h3 className="font-medium text-blue-800 flex items-center gap-2">
          <Users className="w-5 h-5" />
          About Joint Sessions
        </h3>
        <p className="text-sm text-purple-700 mt-2">
          A joint session is when <strong>ONE course is taught to multiple programs at different year levels</strong> 
          in a single time slot with one faculty member and one room.
        </p>
        <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded text-xs text-purple-800">
          <strong>Example:</strong> English 101 taught to:
          <ul className="mt-2 ml-4 list-disc space-y-1">
            <li>Computer Science Year 1 students</li>
            <li>Computer Science Year 2 students</li>
            <li>Engineering Year 1 students</li>
            <li>Engineering Year 3 students</li>
          </ul>
          <div className="mt-2 text-purple-700">→ All in the same session with one instructor</div>
        </div>
        <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
          <strong>✨ Benefits:</strong> Efficient resource usage, combined instruction, shared learning experience
        </div>
      </div>
      
      {/* Course Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Course <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.courseId || ''}
          onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">-- Select a course --</option>
          {courses.map(course => (
            <option key={course.id} value={course.id}>
              {course.code} - {course.name} (Year {course.yearLevel})
            </option>
          ))}
        </select>
        {hasFieldError('courseId') && (
          <p className="mt-1 text-sm text-red-600">{getFieldError('courseId')}</p>
        )}
      </div>
      
      {/* Schedule Details */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Day of Week <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.dayOfWeek || 1}
            onChange={(e) => setFormData({ ...formData, dayOfWeek: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            {[1, 2, 3, 4, 5, 6, 7].map(day => (
              <option key={day} value={day}>{getDayName(day)}</option>
            ))}
          </select>
        </div>
        
        {/* Time Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={formData.startTime || ''}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              className={`w-full px-4 py-2 border ${timeError ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={formData.endTime || ''}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              className={`w-full px-4 py-2 border ${timeError ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
          </div>
        </div>
        {timeError && <p className="text-sm text-red-600">{timeError}</p>}
      </div>
      
      {/* Faculty Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Faculty <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.facultyId || ''}
          onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">-- Select faculty --</option>
          {faculty.map(fac => (
            <option key={fac.id} value={fac.id}>
              {fac.title} {fac.firstName} {fac.lastName}
            </option>
          ))}
        </select>
        {hasFieldError('facultyId') && (
          <p className="mt-1 text-sm text-red-600">{getFieldError('facultyId')}</p>
        )}
      </div>
      
      {/* Room Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Room <span className="text-red-500">*</span>
        </label>
        <select
          value={formData.roomId || ''}
          onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">-- Select room --</option>
          {rooms.map(room => (
            <option key={room.id} value={room.id}>
              {room.code} - {room.name} (Capacity: {room.capacity})
            </option>
          ))}
        </select>
        {hasFieldError('roomId') && (
          <p className="mt-1 text-sm text-red-600">{getFieldError('roomId')}</p>
        )}
      </div>
      
      {/* Program Groups */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            Programs & Year Levels <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={handleAddProgramGroup}
            disabled={!formData.courseId || (formData.programGroups?.length || 0) >= programs.length}
            className="px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Program
          </button>
        </div>
        
        {formData.programGroups && formData.programGroups.length > 0 ? (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {formData.programGroups.map((group: any) => (
              <div key={group.id} className="flex gap-3 items-end p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="flex-grow">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Program</label>
                  <select
                    value={group.programId || ''}
                    onChange={(e) => handleUpdateProgramGroup(group.id, 'programId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">-- Select --</option>
                    {getAvailablePrograms().map(prog => (
                      <option key={prog.id} value={prog.id}>{prog.name}</option>
                    ))}
                    {group.programId && (
                      <option value={group.programId}>{getProgram(group.programId)?.name}</option>
                    )}
                  </select>
                </div>
                
                <div className="w-32">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Year Level</label>
                  <select
                    value={group.yearLevel || 1}
                    onChange={(e) => handleUpdateProgramGroup(group.id, 'yearLevel', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={1}>Year 1</option>
                    <option value={2}>Year 2</option>
                    <option value={3}>Year 3</option>
                    <option value={4}>Year 4</option>
                  </select>
                </div>
                
                <button
                  type="button"
                  onClick={() => handleRemoveProgramGroup(group.id)}
                  className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove program"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">No programs added yet. Click "Add Program" to add programs/year levels.</p>
        )}
        {hasFieldError('programGroups') && (
          <p className="text-sm text-red-600">{getFieldError('programGroups')}</p>
        )}
      </div>
      
      {/* Real-time Conflict Display */}
      {conflictResult && conflictResult.hasConflicts && (
        <div className="mt-4">
          <ConflictAlert result={conflictResult} />
        </div>
      )}
      
      {/* Validation errors */}
      {validationErrors.length > 0 && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</p>
          <ul className="list-disc ml-4 space-y-1">
            {validationErrors.map((error, i) => (
              <li key={i} className="text-sm text-red-700">{error.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

