'use client';

import React, { useState } from 'react';
import { X, FileText, Download, Filter, Calendar, Building2, BookOpen, Users, GraduationCap, MapPin, Clock } from 'lucide-react';
import { Department, Program, Course, Faculty, Room, TimeSlot } from '@/types/database';

interface GenerateTimetableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (config: ReportConfig) => Promise<void>;
  departments: Department[];
  programs: Program[];
  courses: Course[];
  faculty: Faculty[];
  rooms: Room[];
  timeSlots: TimeSlot[];
  selectedYear: string;
  selectedSemester: number;
}

export interface ReportConfig {
  reportType: 'master' | 'department' | 'program' | 'faculty' | 'room' | 'student' | 'custom';
  format: 'pdf' | 'excel' | 'print';
  academicYears: string[];
  semesters: number[];
  departments: string[];
  programs: string[];
  courses: string[];
  faculty: string[];
  rooms: string[];
  days: number[];
  yearLevels: number[];
  includeLabs: boolean;
  includeConflicts: boolean;
  groupByDay: boolean;
  showEmptySlots: boolean;
}

// For backward compatibility
export type GenerationConfig = ReportConfig;

export default function GenerateTimetableModal({
  isOpen,
  onClose,
  onGenerate,
  departments,
  programs,
  courses,
  faculty,
  rooms,
  timeSlots,
  selectedYear,
  selectedSemester
}: GenerateTimetableModalProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'filters' | 'options'>('filters');
  
  const [config, setConfig] = useState<ReportConfig>({
    reportType: 'master',
    format: 'pdf',
    academicYears: [],
    semesters: [],
    departments: [],
    programs: [],
    courses: [],
    faculty: [],
    rooms: [],
    days: [],
    yearLevels: [],
    includeLabs: true,
    includeConflicts: false,
    groupByDay: true,
    showEmptySlots: false
  });

  // Calculate filtered time slots count
  const filteredSlotsCount = timeSlots.filter(slot => {
    // Academic year
    if (config.academicYears.length > 0 && !config.academicYears.includes(slot.academicYear)) return false;
    
    // Semester
    if (config.semesters.length > 0 && !config.semesters.includes(slot.semester)) return false;
    
    // Department
    if (config.departments.length > 0 && !config.departments.includes(slot.departmentId)) return false;
    
    // Faculty
    if (config.faculty.length > 0 && !config.faculty.includes(slot.facultyId)) return false;
    
    // Room
    if (config.rooms.length > 0 && !config.rooms.includes(slot.roomId)) return false;
    
    // Course
    if (config.courses.length > 0 && !config.courses.includes(slot.courseId)) return false;
    
    // Day
    if (config.days.length > 0 && !config.days.includes(slot.dayOfWeek)) return false;
    
    // Year level
    if (config.yearLevels.length > 0 && !config.yearLevels.includes(slot.yearLevel)) return false;
    
    // Lab filter
    if (!config.includeLabs && slot.type === 'Lab') return false;
    
    return true;
  }).length;



  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await onGenerate(config);
      onClose();
    } catch (error) {
      console.error('Report generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleArrayItem = <T,>(array: T[], item: T, setter: (arr: T[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6" />
            <div>
              <h2 className="text-2xl font-bold">Generate Timetable Report</h2>
              <p className="text-emerald-100 text-sm">
                {selectedYear} - Semester {selectedSemester}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            disabled={isGenerating}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Two Column Layout */}
          <div className="grid grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Time Period
              </h3>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Academic Year</label>
                <select
                  value={config.academicYears[0] || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, academicYears: e.target.value ? [e.target.value] : [] }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Years</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Semester</label>
                <select
                  value={config.semesters[0] || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, semesters: e.target.value ? [Number(e.target.value)] : [] }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Semesters</option>
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Day of Week</label>
                <select
                  value={config.days[0] || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, days: e.target.value ? [Number(e.target.value)] : [] }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Days</option>
                  <option value="1">Monday</option>
                  <option value="2">Tuesday</option>
                  <option value="3">Wednesday</option>
                  <option value="4">Thursday</option>
                  <option value="5">Friday</option>
                </select>
              </div>

              <div className="pt-4 border-t">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-4">
                  <Building2 className="w-4 h-4" />
                  Academic Filters
                </h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Department</label>
                    <select
                      value={config.departments[0] || ''}
                      onChange={(e) => setConfig(prev => ({ ...prev, departments: e.target.value ? [e.target.value] : [] }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      <option value="">All Departments</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Program</label>
                    <select
                      value={config.programs[0] || ''}
                      onChange={(e) => setConfig(prev => ({ ...prev, programs: e.target.value ? [e.target.value] : [] }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      <option value="">All Programs</option>
                      {programs.map(prog => (
                        <option key={prog.id} value={prog.id}>{prog.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Resources
              </h3>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Course</label>
                <select
                  value={config.courses[0] || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, courses: e.target.value ? [e.target.value] : [] }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Courses</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.code} - {course.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Faculty</label>
                <select
                  value={config.faculty[0] || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, faculty: e.target.value ? [e.target.value] : [] }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Faculty</option>
                  {faculty.map(fac => (
                    <option key={fac.id} value={fac.id}>{fac.firstName} {fac.lastName}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Room</label>
                <select
                  value={config.rooms[0] || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, rooms: e.target.value ? [e.target.value] : [] }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Rooms</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>{room.code} - {room.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-4">
                  <FileText className="w-4 h-4" />
                  Output Format
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'pdf', label: 'PDF', icon: FileText },
                    { value: 'excel', label: 'Excel', icon: Download },
                    { value: 'print', label: 'Print', icon: FileText }
                  ].map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setConfig(prev => ({ ...prev, format: value as any }))}
                      className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center justify-center gap-1 ${
                        config.format === value
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-emerald-900">
                <p className="font-semibold mb-1">Report Summary</p>
                {timeSlots.length === 0 ? (
                  <p className="text-amber-700">
                    ⚠️ No time slots exist in the database. Please create time slots first.
                  </p>
                ) : (
                  <>
                    <p className="text-emerald-700">
                      {filteredSlotsCount} time slot{filteredSlotsCount !== 1 ? 's' : ''} will be included
                      {config.academicYears.length === 0 && config.semesters.length === 0 && 
                       config.departments.length === 0 && config.programs.length === 0 && 
                       config.courses.length === 0 && config.rooms.length === 0 && 
                       config.faculty.length === 0 && config.days.length === 0 ? ' (showing all)' : ''}
                    </p>
                    {filteredSlotsCount === 0 && (
                      <p className="text-amber-700 mt-2">
                        ⚠️ No time slots match your filters. Try selecting different filters.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t bg-slate-50 px-6 py-4 flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-6 py-2 text-slate-700 hover:bg-slate-200 rounded-lg font-medium transition-colors"
            disabled={isGenerating}
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Download className="w-5 h-5 animate-pulse" />
                Generating...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Generate Report
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
