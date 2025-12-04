import React, { useState, useMemo, useCallback, useRef } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Course, Department, Faculty, Room, TimeSlot, LessonType, GroupType, Program } from '@/types/database';
import { SplitClassFormData, SplitClassGroup } from '@/types/forms';
import { getDayName } from '@/utils/helpers';
import { checkSplitClassConflicts, ConflictCheckResult } from '@/utils/conflictUtils';
import { ConflictAlert } from '@/components/ConflictAlert';
import { ValidationError, validateSplitClassForm } from '@/utils/formValidation';
import { useFormValidation } from '@/hooks/useFormValidation';

interface SplitClassFormProps {
  formData: SplitClassFormData;
  setFormData: (data: SplitClassFormData) => void;
  departments: Department[];
  programs: Program[];
  courses: Course[];
  faculty: Faculty[];
  rooms: Room[];
  timeSlots: TimeSlot[];
  onConflictChange?: (result: ConflictCheckResult | null) => void;
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
}

export default function SplitClassForm({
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
}: SplitClassFormProps) {
  const [conflictResults, setConflictResults] = useState<Record<number, ConflictCheckResult | null>>({});
  
  // Use validation hook
  const { isValid, validationErrors, hasFieldError, getFieldError } = useFormValidation({
    validateFn: validateSplitClassForm,
    formData,
    onValidationChange
  });
  const [overallConflictResult, setOverallConflictResult] = useState<ConflictCheckResult | null>(null);
  const lastCheckRef = useRef<string>('');
  
  // Simple memoization based on groups length and basic properties
  const memoizedGroups = useMemo(() => {
    return formData.groups || [];
  }, [formData.groups]);

  // Stable course getter
  const getCourse = useCallback((courseId: string) => {
    return courses.find(c => c.id === courseId);
  }, [courses]);

  // Stable conflict change callback
  const handleConflictChange = useCallback((result: ConflictCheckResult | null) => {
    if (onConflictChange) {
      onConflictChange(result);
    }
  }, [onConflictChange]);
  
  // Initialize default groups if none exist
  React.useEffect(() => {
    // Initialize empty groups if none exist
    if (!formData.groups || formData.groups.length === 0) {
      setFormData({
        ...formData,
        groups: [
          { name: 'Group A', roomId: '', facultyId: formData.facultyId, maxStudents: 30 },
          { name: 'Group B', roomId: '', facultyId: formData.facultyId, maxStudents: 30 }
        ]
      });
    }
  }, [formData.facultyId, formData.groups, setFormData]);

  // Check conflicts for all groups whenever relevant data changes
  React.useEffect(() => {
    // Create a checksum of all relevant data to avoid unnecessary recalculations
    const checksum = JSON.stringify({
      groups: memoizedGroups.map((g: SplitClassGroup) => ({ 
        roomId: g.roomId, 
        facultyId: g.facultyId,
        dayOfWeek: g.dayOfWeek,
        startTime: g.startTime,
        endTime: g.endTime
      })),
      courseId: formData.courseId,
      dayOfWeek: formData.dayOfWeek,
      startTime: formData.startTime,
      endTime: formData.endTime,
      facultyId: formData.facultyId,
      yearLevel: formData.yearLevel,
      academicYear: formData.academicYear,
      semester: formData.semester,
      groupId: formData.groupId
    });

    // If nothing has changed, skip the calculation
    if (checksum === lastCheckRef.current) {
      return;
    }
    lastCheckRef.current = checksum;

    if (!memoizedGroups || !formData.courseId || !formData.dayOfWeek) {
      setConflictResults({});
      setOverallConflictResult(null);
      handleConflictChange(null);
      return;
    }

    const course = getCourse(formData.courseId);
    if (!course) return;

    // Use the new split class conflict checker
    const overallResult = checkSplitClassConflicts(
      formData,
      timeSlots,
      faculty,
      rooms,
      courses
    );

    setOverallConflictResult(overallResult);
    handleConflictChange(overallResult);
  }, [
    memoizedGroups,
    formData.courseId,
    formData.dayOfWeek,
    formData.startTime,
    formData.endTime,
    formData.facultyId,
    formData.yearLevel,
    formData.academicYear,
    formData.semester,
    formData.groupId,
    formData.departmentId,
    timeSlots,
    getCourse,
    handleConflictChange,
    faculty,
    rooms,
    courses
  ]);

  const handleAddGroup = () => {
    const groupNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const nextGroupIndex = formData.groups?.length || 0;
    const nextGroupName = nextGroupIndex < groupNames.length 
      ? `Group ${groupNames[nextGroupIndex]}`
      : `Group ${nextGroupIndex + 1}`;
    
    setFormData({
      ...formData,
      groups: [...(formData.groups || []), { 
        name: nextGroupName, 
        roomId: '', 
        facultyId: formData.facultyId, 
        maxStudents: 30 
      }]
    });
  };
  
  const handleRemoveGroup = (index: number) => {
    if ((formData.groups || []).length <= 2) {
      alert('You must have at least 2 groups for a class split.');
      return;
    }
    
    setFormData({
      ...formData,
      groups: formData.groups.filter((_: SplitClassGroup, i: number) => i !== index)
    });
  };
  
  const updateGroupField = (index: number, field: keyof SplitClassGroup, value: string | number | boolean) => {
    const updatedGroups = [...(formData.groups || [])];
    updatedGroups[index] = {
      ...updatedGroups[index],
      [field]: value
    };
    
    // If we're updating room or time, check for conflicts
    if (field === 'roomId' || field === 'startTime' || field === 'endTime') {
      const group = updatedGroups[index];
      const startTime = field === 'startTime' ? value : (group.startTime || formData.startTime);
      const endTime = field === 'endTime' ? value : (group.endTime || formData.endTime);
      const roomId = field === 'roomId' ? value : group.roomId;
      
      // Check if this group conflicts with other non-split classes
      if (roomId && startTime && endTime && formData.dayOfWeek) {
        // This would need access to existing time slots to check conflicts
        // For now, we'll add a warning message
        console.log('Group conflict check needed for:', { roomId, startTime, endTime });
      }
    }
    
    setFormData({
      ...formData,
      groups: updatedGroups
    });
  };
  
  return (
    <div className="space-y-6">
      {/* Header Section with Progress */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-2xl font-bold">Split Class Configuration</h2>
            <p className="text-blue-100 mt-1 text-sm">Divide a single course into multiple groups with separate faculty, rooms, or schedules</p>
          </div>
          <div className="bg-white bg-opacity-20 backdrop-blur px-3 py-2 rounded-lg">
            <p className="text-xs text-blue-100">Step-by-step setup</p>
          </div>
        </div>
      </div>

      {/* Information about Split Classes - Collapsed by default */}
      <details className="group">
        <summary className="bg-blue-50 border border-blue-200 p-3 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors flex items-center justify-between">
          <span className="font-medium text-blue-800">ℹ️ How Split Classes Work</span>
          <span className="text-blue-600 group-open:rotate-180 transition-transform">▼</span>
        </summary>
        <div className="mt-3 space-y-2 bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <p className="text-sm text-blue-700">
            Split classes divide a single course into multiple groups with different faculty, rooms, or times.
            Each group is independently configured and checked for conflicts.
          </p>
          <div className="bg-green-100 border border-green-300 p-3 rounded text-xs text-green-700 mt-2">
            <strong>✓ Smart Conflict Detection:</strong> Each group is checked against regular classes, joint sessions, and other split classes
          </div>
        </div>
      </details>

      {/* Step 1: Course & Lesson Type */}
      <div className="bg-white border-2 border-blue-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-100 text-blue-700 font-bold w-8 h-8 rounded-full flex items-center justify-center text-sm">1</div>
          <h3 className="text-lg font-semibold text-gray-800">Basic Setup</h3>
          {formData.courseId && formData.type && formData.programId && formData.yearLevel && <span className="ml-auto text-sm text-green-600 font-medium">✓ Complete</span>}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Program Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 uppercase mb-2">Select Program <span className="text-red-500">*</span></label>
            <select
              value={formData.programId || ''}
              onChange={(e) => {
                const programId = e.target.value;
                setFormData({
                  ...formData,
                  programId,
                  courseId: '', // Reset course when program changes
                  yearLevel: 1
                });
              }}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border text-sm"
              required
            >
              <option value="">Select a Program</option>
              {programs
                .sort((a, b) => a.name.localeCompare(b.name))
                .map(program => (
                  <option key={program.id} value={program.id}>
                    {program.code} - {program.name}
                  </option>
                ))
              }
            </select>
          </div>
          
          {/* Year Level Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 uppercase mb-2">Year Level <span className="text-red-500">*</span></label>
            <select
              value={formData.yearLevel || 1}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  yearLevel: parseInt(e.target.value),
                  courseId: '' // Reset course when year level changes
                });
              }}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border text-sm"
              disabled={!formData.programId}
            >
              <option value="">Select Year Level</option>
              {[1, 2, 3, 4, 5, 6].map(year => (
                <option key={year} value={year}>Year {year}</option>
              ))}
            </select>
          </div>
          
          {/* Course Selection */}
          <div>
            {!formData.courseId ? (
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-700 uppercase">Select Course <span className="text-red-500">*</span></label>
                <p className="text-xs text-gray-600">Choose a course to split into smaller groups</p>
                <select
                  value={formData.courseId || ''}
                  onChange={(e) => {
                    const courseId = e.target.value;
                    const selectedCourse = courses.find(c => c.id === courseId);
                    setFormData({
                      ...formData,
                      courseId,
                      departmentId: selectedCourse?.departmentId || ''
                    });
                  }}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border text-sm"
                  disabled={!formData.programId || !formData.yearLevel}
                  required
                >
                  <option value="">Select a Course</option>
                  {courses
                    .filter(c => c.yearLevel === formData.yearLevel && c.programId === formData.programId)
                    .sort((a, b) => a.code.localeCompare(b.code))
                    .map(course => (
                      <option key={course.id} value={course.id}>
                        {course.code} - {course.name}
                      </option>
                    ))
                  }
                </select>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 p-3 rounded-lg">
                <p className="text-xs text-blue-600 font-semibold uppercase mb-2">Selected Course</p>
                <p className="font-bold text-blue-900 text-sm mb-2">{getCourse(formData.courseId)?.code} - {getCourse(formData.courseId)?.name}</p>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, courseId: '' })}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Change Course
                </button>
              </div>
            )}
          </div>
          
          {/* Lesson Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 uppercase mb-2">Lesson Type <span className="text-red-500">*</span></label>
            <select
              value={formData.type || LessonType.Tutorial}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border text-sm"
            >
              {Object.values(LessonType).map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {/* Step 2: Configure Groups */}
      <div className="bg-white border-2 border-purple-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 text-purple-700 font-bold w-8 h-8 rounded-full flex items-center justify-center text-sm">2</div>
            <h3 className="text-lg font-semibold text-gray-800">Configure Groups</h3>
          </div>
          <button
            type="button"
            onClick={handleAddGroup}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200 shadow-md hover:shadow-lg font-medium text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Group
          </button>
        </div>
        
        {/* Groups Summary Stats */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-300 rounded-lg p-3 text-center">
            <p className="text-xs text-purple-600 font-semibold uppercase">Total Groups</p>
            <p className="text-2xl font-bold text-purple-800">{(formData.groups || []).length}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-300 rounded-lg p-3 text-center">
            <p className="text-xs text-blue-600 font-semibold uppercase">Total Capacity</p>
            <p className="text-2xl font-bold text-blue-800">
              {(formData.groups || []).reduce((sum, g) => sum + (g.maxStudents || 0), 0)}
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-300 rounded-lg p-3 text-center">
            <p className="text-xs text-green-600 font-semibold uppercase">Avg per Group</p>
            <p className="text-2xl font-bold text-green-800">
              {(formData.groups || []).length > 0 
                ? Math.round((formData.groups || []).reduce((sum, g) => sum + (g.maxStudents || 0), 0) / (formData.groups || []).length)
                : '—'
              }
            </p>
          </div>
        </div>
        
        <div className="space-y-3">
          {(formData.groups || []).map((group: SplitClassGroup, index: number) => (
            <div 
              key={index} 
              className="border-2 border-gray-200 rounded-lg p-4 bg-white hover:border-purple-300 transition-all duration-200 hover:shadow-md"
            >
              {/* Group Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-purple-100 text-purple-700 font-bold w-7 h-7 rounded-full flex items-center justify-center text-xs">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">{group.name || `Group ${index + 1}`}</h4>
                    <p className="text-xs text-gray-500">Capacity: {group.maxStudents || 0} students</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveGroup(index)}
                  className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-colors"
                  disabled={(formData.groups || []).length <= 2}
                  title={`${(formData.groups || []).length <= 2 ? 'Minimum 2 groups required' : 'Remove this group'}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              {/* Group Basic Info */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">Group Name</label>
                  <input
                    type="text"
                    value={group.name || ''}
                    onChange={(e) => updateGroupField(index, 'name', e.target.value)}
                    placeholder={`e.g., Group ${String.fromCharCode(65 + index)}`}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 border text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">Max Students</label>
                  <input
                    type="number"
                    value={group.maxStudents || ''}
                    onChange={(e) => updateGroupField(index, 'maxStudents', parseInt(e.target.value))}
                    min="1"
                    max="100"
                    placeholder="30"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 border text-sm"
                  />
                </div>
              </div>
              
              {/* Schedule: Day & Time */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 mb-4 space-y-3">
                <p className="text-xs font-semibold text-blue-700 uppercase">Schedule</p>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Day</label>
                    <select
                      value={group.dayOfWeek || formData.dayOfWeek || 1}
                      onChange={(e) => updateGroupField(index, 'dayOfWeek', parseInt(e.target.value))}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border text-sm"
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map(day => (
                        <option key={day} value={day}>{getDayName(day)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Start Time</label>
                    <input
                      type="time"
                      value={group.startTime || formData.startTime || ''}
                      onChange={(e) => updateGroupField(index, 'startTime', e.target.value)}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">End Time</label>
                    <input
                      type="time"
                      value={group.endTime || formData.endTime || ''}
                      onChange={(e) => updateGroupField(index, 'endTime', e.target.value)}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border text-sm"
                      required
                    />
                  </div>
                </div>
                
                {/* Per-group Duration Display */}
                {group.startTime && group.endTime && (() => {
                  const start = new Date(`1970/01/01 ${group.startTime}`).getTime();
                  const end = new Date(`1970/01/01 ${group.endTime}`).getTime();
                  const duration = (end - start) / (1000 * 60 * 60);
                  const isValid = Math.abs(duration - 2) < 0.01;
                  return (
                    <div className={`p-2 rounded border-2 flex items-center justify-between ${isValid ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-300'}`}>
                      <span className="text-xs font-medium text-gray-700">
                        Duration: <strong>{duration.toFixed(1)}h</strong>
                      </span>
                      <span className={`text-xs font-semibold ${isValid ? 'text-green-700' : 'text-red-700'}`}>
                        {isValid ? '✓' : '✗ 2h required'}
                      </span>
                    </div>
                  );
                })()}
              </div>
              
              {/* Room & Faculty Assignment */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">
                    Room <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={group.roomId || ''}
                    onChange={(e) => updateGroupField(index, 'roomId', e.target.value)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 border text-sm"
                    required
                  >
                    <option value="">Select Room</option>
                    {rooms
                      .filter(room => room.available)
                      .sort((a, b) => b.capacity - a.capacity)
                      .map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.code} - {room.name} (Cap: {room.capacity})
                        </option>
                      ))
                    }
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase mb-2">Faculty</label>
                  <select
                    value={group.facultyId || ''}
                    onChange={(e) => updateGroupField(index, 'facultyId', e.target.value || formData.facultyId)}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-purple-500 focus:ring-purple-500 border text-sm"
                  >
                    <option value="">Default Faculty</option>
                    {faculty.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.title} {f.firstName} {f.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Step 3: Review Conflicts & Validation */}
      <div className="bg-white border-2 border-amber-200 rounded-lg p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-amber-100 text-amber-700 font-bold w-8 h-8 rounded-full flex items-center justify-center text-sm">3</div>
          <h3 className="text-lg font-semibold text-gray-800">Validation & Conflicts</h3>
        </div>
        
        {/* Real-time Conflict Display */}
        {Object.entries(conflictResults).map(([groupIndex, result]) => 
          result && result.hasConflicts ? (
            <div key={groupIndex} className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">
                ⚠️ Group {parseInt(groupIndex) + 1} Conflicts:
              </p>
              <ConflictAlert result={result} />
            </div>
          ) : null
        )}
        
        {/* Overall Conflict Summary */}
        {overallConflictResult && overallConflictResult.hasConflicts && (
          <div className="mb-4 p-4 bg-amber-50 border-2 border-amber-300 rounded-lg">
            <h4 className="font-semibold text-amber-800 text-sm flex items-center gap-2 mb-2">
              <span className="text-lg">⚠️</span> Conflicts Detected
            </h4>
            <p className="text-sm text-amber-700">
              {overallConflictResult.canProceed 
                ? 'Some warnings were found but you can still proceed.'
                : 'Critical conflicts must be resolved before proceeding.'
              }
            </p>
          </div>
        )}
        
        {/* Validation Messages */}
        <div className="space-y-2">
          {!formData.courseId && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded flex items-start gap-3">
              <span className="text-xl">❌</span>
              <div>
                <p className="text-sm font-semibold text-red-800">Course Not Selected</p>
                <p className="text-xs text-red-700 mt-1">Please select a course to split</p>
              </div>
            </div>
          )}
          
          {!formData.type && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded flex items-start gap-3">
              <span className="text-xl">❌</span>
              <div>
                <p className="text-sm font-semibold text-red-800">Lesson Type Not Selected</p>
                <p className="text-xs text-red-700 mt-1">Please select a lesson type</p>
              </div>
            </div>
          )}
          
          {(formData.groups || []).some((g: SplitClassGroup) => !g.roomId) && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded flex items-start gap-3">
              <span className="text-xl">❌</span>
              <div>
                <p className="text-sm font-semibold text-red-800">Room Assignment Missing</p>
                <p className="text-xs text-red-700 mt-1">
                  {(formData.groups || []).filter((g: SplitClassGroup) => !g.roomId).length} group(s) need room assignments
                </p>
              </div>
            </div>
          )}
          
          {(formData.groups || []).some((g: SplitClassGroup) => {
            if (!g.startTime || !g.endTime) return false;
            const start = new Date(`1970/01/01 ${g.startTime}`).getTime();
            const end = new Date(`1970/01/01 ${g.endTime}`).getTime();
            const duration = (end - start) / (1000 * 60 * 60);
            return Math.abs(duration - 2) >= 0.01;
          }) && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded flex items-start gap-3">
              <span className="text-xl">❌</span>
              <div>
                <p className="text-sm font-semibold text-red-800">Invalid Group Schedule Duration</p>
                <p className="text-xs text-red-700 mt-1">
                  Some groups have invalid durations. All schedules must be exactly 2 hours.
                </p>
              </div>
            </div>
          )}
          
          {/* Success indicator */}
          {formData.courseId && formData.type &&
           !(formData.groups || []).some((g: SplitClassGroup) => !g.roomId) &&
           !(formData.groups || []).some((g: SplitClassGroup) => {
            if (!g.startTime || !g.endTime) return true;
            const start = new Date(`1970/01/01 ${g.startTime}`).getTime();
            const end = new Date(`1970/01/01 ${g.endTime}`).getTime();
            const duration = (end - start) / (1000 * 60 * 60);
            return Math.abs(duration - 2) >= 0.01;
           }) && (
            <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded flex items-start gap-3">
              <span className="text-xl">✓</span>
              <div>
                <p className="text-sm font-semibold text-green-800">Ready to Submit</p>
                <p className="text-xs text-green-700 mt-1">All required fields are complete and valid</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


