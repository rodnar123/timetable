import React, { useEffect, useState, useCallback } from 'react';
import { Program, Course } from '@/types/database';
import { BookOpen, User, Mail, Phone, Calendar, Hash, MapPin, Award, CreditCard, FileText, AlertCircle, Globe, Info, X, CheckCircle } from 'lucide-react';
import { validateStudentForm, ValidationError, getFieldError, hasFieldError } from '@/utils/formValidation';
import { ModernInput, ModernSelect, FormSection, FormGrid } from '@/components/common/ModernFormElements';

interface StudentFormProps {
  formData: any;
  setFormData: (data: any) => void;
  programs: Program[];
  courses?: Course[];
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
}

export default function StudentForm({ formData, setFormData, programs, courses = [], onValidationChange }: StudentFormProps) {
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>(formData.enrolledCourses || []);
  const [completedCredits, setCompletedCredits] = useState(0);

  // Memoize the validation change callback to prevent unnecessary re-renders
  const handleValidationChange = useCallback((isValid: boolean, errors: ValidationError[]) => {
    onValidationChange?.(isValid, errors);
  }, [onValidationChange]);

  // Validate form whenever formData changes
  useEffect(() => {
    const validation = validateStudentForm(formData);
    setValidationErrors(validation.errors);
    handleValidationChange(validation.isValid, validation.errors);
  }, [formData, handleValidationChange]);

  // Debug logging for semester changes
  useEffect(() => {
    console.log('FormData updated:', {
      currentYear: formData.currentYear,
      currentSemester: formData.currentSemester,
      yearType: typeof formData.currentYear,
      semesterType: typeof formData.currentSemester
    });
  }, [formData.currentYear, formData.currentSemester]);

  // Force re-render when formData changes
  useEffect(() => {
    // This ensures the component re-renders with new formData
    console.log('Full formData:', formData);
  }, [formData]);

  // Calculate completed credits
  useEffect(() => {
    if (formData.completedCourses && courses.length > 0) {
      const credits = formData.completedCourses.reduce((sum: number, courseId: string) => {
        const course = courses.find(c => c.id === courseId);
        return sum + (course?.credits || 0);
      }, 0);
      setCompletedCredits(credits);
    }
  }, [formData.completedCourses, courses]);

  // Update available courses when program changes (allow all courses from the program)
 useEffect(() => {
  if (formData.programId && courses.length > 0) {
    let filteredCourses = courses.filter(course => course.programId === formData.programId);
    
    if (formData.currentYear) {
      filteredCourses = filteredCourses.filter(course => 
        course.yearLevel === Number(formData.currentYear)
      );
    }
    
    if (formData.currentSemester) {
      filteredCourses = filteredCourses.filter(course => 
        course.semester === Number(formData.currentSemester)
      );
    }
    
    setAvailableCourses(filteredCourses.sort((a, b) => a.code.localeCompare(b.code)));
    
    const validCourseIds = filteredCourses.map(c => c.id);
    setSelectedCourses(prev => prev.filter(id => validCourseIds.includes(id)));
  } else {
    setAvailableCourses([]);
    setSelectedCourses([]);
  }
}, [formData.programId, formData.currentYear, formData.currentSemester, courses.length]);

  // Sync enrolledCourses to formData only when selectedCourses changes
// This should be syncing selectedCourses to formData.enrolledCourses
useEffect(() => {
  const currentEnrolledCourses = formData.enrolledCourses || [];
  const isDifferent = currentEnrolledCourses.length !== selectedCourses.length || 
    !currentEnrolledCourses.every((id: string) => selectedCourses.includes(id));
  
  if (isDifferent) {
    setFormData((prev: any) => ({ ...prev, enrolledCourses: selectedCourses }));
  }
}, [selectedCourses]);

  const handleCourseToggle = (courseId: string) => {
    setSelectedCourses(prev => {
      if (prev.includes(courseId)) {
        return prev.filter(id => id !== courseId);
      } else {
        return [...prev, courseId];
      }
    });
  };

  const handleGPAChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const gpa = e.target.value ? parseFloat(e.target.value) : null;
    setFormData({ ...formData, gpa });
  };

  // Get program details for duration validation
  const selectedProgram = programs.find(p => p.id === formData.programId);

  return (
    <div className="space-y-6">
      {/* Basic Information Section */}
      <FormSection icon={User} title="Personal Information">
        <FormGrid columns={2}>
          <ModernInput 
            label="Student ID" 
            placeholder="e.g., 21001234"
            value={formData.studentId || ''}
            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
            error={getFieldError(validationErrors, 'studentId')}
            required
            helperText="Unique student identifier"
          />
          <ModernInput 
            label="Enrollment Date" 
            type="date"
            value={formData.enrollmentDate || ''}
            onChange={(e) => setFormData({ ...formData, enrollmentDate: e.target.value })}
            helperText="When the student enrolled"
          />
        </FormGrid>
        
        <FormGrid columns={3}>
          <ModernInput 
            label="First Name" 
            placeholder="John"
            value={formData.firstName || ''}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            error={getFieldError(validationErrors, 'firstName')}
            required
          />
          <ModernInput 
            label="Middle Name" 
            placeholder="Michael"
            value={formData.middleName || ''}
            onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
          />
          <ModernInput 
            label="Last Name" 
            placeholder="Doe"
            value={formData.lastName || ''}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            error={getFieldError(validationErrors, 'lastName')}
            required
          />
        </FormGrid>

        <FormGrid columns={2}>
          <ModernInput 
            label="Date of Birth" 
            type="date"
            value={formData.dateOfBirth || ''}
            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
          />
          <ModernSelect
            label="Gender"
            value={formData.gender || ''}
            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            options={[
              { value: '', label: 'Select Gender' },
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
              { value: 'prefer-not-to-say', label: 'Prefer not to say' }
            ]}
          />
        </FormGrid>
      </FormSection>

      {/* Contact Information Section */}
      <FormSection icon={Mail} title="Contact Information">
        <FormGrid columns={2}>
          <ModernInput 
            label="Email Address" 
            type="email"
            placeholder="john.doe@student.university.edu"
            value={formData.email || ''}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            helperText="University email address"
          />
          <ModernInput 
            label="Phone Number" 
            type="tel"
            placeholder="+675 7XX XXXXX"
            value={formData.phone || ''}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            helperText="Mobile or contact number"
          />
        </FormGrid>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-600" />
              Address
            </label>
            <textarea
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Enter full address..."
              rows={2}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 placeholder-slate-500"
            />
          </div>

          <FormGrid columns={2}>
            <ModernInput 
              label="Emergency Contact Name" 
              placeholder="Contact name"
              value={formData.emergencyContactName || ''}
              onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
            />
            <ModernInput 
              label="Emergency Contact Phone" 
              type="tel"
              placeholder="Emergency phone"
              value={formData.emergencyContactPhone || ''}
              onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
            />
          </FormGrid>
        </div>
      </FormSection>

      {/* Academic Information Section */}
      <FormSection icon={BookOpen} title="Academic Information">
        <FormGrid columns={2}>
          <ModernSelect
            label="Program"
            value={formData.programId || ''}
            onChange={(e) => {
              setFormData((prev: any) => ({ 
                ...prev, 
                programId: e.target.value,
                enrolledCourses: []
              }));
            }}
            required
            options={[
              { value: '', label: 'Select Program' },
              ...programs.map(prog => ({ 
                value: prog.id, 
                label: `${prog.name} (${prog.level === 'undergraduate' ? 'UG' : 'PG'})` 
              }))
            ]}
          />
          <ModernSelect
            label="Current Year"
            value={formData.currentYear ? formData.currentYear.toString() : ''}
            onChange={(e) => {
              const yearValue = e.target.value ? parseInt(e.target.value) : null;
              setFormData((prev: any) => ({ 
                ...prev, 
                currentYear: yearValue
              }));
            }}
            required
            disabled={!formData.programId}
            options={[
              { value: '', label: 'Select Year' },
              ...(selectedProgram 
                ? Array.from({ length: selectedProgram.duration }, (_, i) => ({
                    value: (i + 1).toString(),
                    label: `Year ${i + 1}`
                  }))
                : [
                    { value: '1', label: 'Year 1' },
                    { value: '2', label: 'Year 2' },
                    { value: '3', label: 'Year 3' },
                    { value: '4', label: 'Year 4' }
                  ])
            ]}
          />
        </FormGrid>

        <FormGrid columns={2}>
          <ModernSelect
            label="Current Semester"
            value={formData.currentSemester ? formData.currentSemester.toString() : ''}
            onChange={(e) => {
              const semesterValue = e.target.value ? parseInt(e.target.value) : null;
              setFormData((prev: any) => ({ 
                ...prev, 
                currentSemester: semesterValue
              }));
            }}
            required
            disabled={!formData.currentYear}
            options={[
              { value: '', label: 'Select Semester' },
              { value: '1', label: 'Semester 1' },
              { value: '2', label: 'Semester 2' }
            ]}
          />
          <ModernSelect
            label="Add Course"
            value=""
            onChange={(e) => {
              if (e.target.value && !selectedCourses.includes(e.target.value)) {
                setSelectedCourses([...selectedCourses, e.target.value]);
              }
            }}
            disabled={!formData.programId || availableCourses.length === 0}
            options={[
              { 
                value: '', 
                label: !formData.programId 
                  ? "Select program first" 
                  : availableCourses.length === 0 
                  ? "No courses available" 
                  : "Select a course"
              },
              ...availableCourses.map(course => ({
                value: course.id,
                label: `${course.code} - ${course.name} (${course.credits} cr)`
              }))
            ]}
          />
        </FormGrid>

        <FormGrid columns={2}>
          <ModernInput 
            label="Current GPA" 
            type="number"
            placeholder="e.g., 3.75"
            value={formData.gpa ?? ''}
            onChange={handleGPAChange}
            min="0"
            max="4"
            step="0.01"
            helperText="Grade Point Average (0-4.0)"
          />
          <ModernInput 
            label="Completed Credits" 
            type="number"
            value={completedCredits}
            readOnly
            disabled
            helperText="Auto-calculated from completed courses"
          />
        </FormGrid>
      </FormSection>

      {/* Enrolled Courses */}
      {formData.programId && (
        <FormSection icon={BookOpen} title={`Enrolled Courses (${selectedCourses.length})`}>
          {selectedCourses.length === 0 ? (
            <div className="border border-slate-300 rounded-lg p-4 bg-slate-50">
              <p className="text-sm text-slate-500 text-center">
                No courses enrolled. Select courses above to add them.
              </p>
            </div>
          ) : (
            <div className="border border-slate-300 rounded-lg overflow-hidden max-h-64 overflow-y-auto">
              <div className="space-y-2 p-3">
                {selectedCourses
                  .map(courseId => courses.find(c => c.id === courseId))
                  .filter((course): course is typeof courses[0] => course !== undefined)
                  .map(course => (
                    <div
                      key={course.id}
                      className="flex items-center justify-between p-2 bg-slate-50 rounded hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm text-slate-900">
                          {course.code} - {course.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          Sem {course.semester} | {course.credits} cr | 
                          {course.isCore ? ' Core' : ' Elective'}
                          {course.yearLevel !== formData.currentYear && (
                            <span className="text-amber-600 ml-1">(Y{course.yearLevel})</span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCourseToggle(course.id)}
                        className="ml-2 text-red-600 hover:text-red-800 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </FormSection>
      )}

      {/* Status & Additional Information */}
      <FormSection icon={AlertCircle} title="Status & Additional Information">
        <FormGrid columns={2}>
          <ModernSelect
            label="Student Status"
            value={formData.status || 'active'}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'graduated', label: 'Graduated' },
              { value: 'withdrawn', label: 'Withdrawn' }
            ]}
          />
          <ModernSelect
            label="Student Type"
            value={formData.studentType || 'regular'}
            onChange={(e) => setFormData({ ...formData, studentType: e.target.value })}
            options={[
              { value: 'regular', label: 'Regular' },
              { value: 'transfer', label: 'Transfer' },
              { value: 'exchange', label: 'Exchange' },
              { value: 'international', label: 'International' }
            ]}
          />
        </FormGrid>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-600" />
            Notes
          </label>
          <textarea
            value={formData.notes || ''}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Any additional notes or special circumstances..."
            rows={3}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 placeholder-slate-500"
          />
        </div>
      </FormSection>

      {/* Form Summary */}
      {formData.studentId && formData.firstName && formData.lastName && formData.programId && (
        <div className="bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 border border-cyan-200 rounded-lg p-4 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-cyan-600" />
            Student Summary
          </h4>
          <div className="text-sm text-slate-700 space-y-1.5">
            <p><span className="font-semibold text-slate-900">ID:</span> {formData.studentId}</p>
            <p><span className="font-semibold text-slate-900">Name:</span> {formData.firstName} {formData.middleName} {formData.lastName}</p>
            <p><span className="font-semibold text-slate-900">Program:</span> {programs.find(p => p.id === formData.programId)?.name}</p>
            <p><span className="font-semibold text-slate-900">Current:</span> Year {formData.currentYear || 'N/A'}, Semester {formData.currentSemester || 'N/A'}</p>
            {formData.gpa && <p><span className="font-semibold text-slate-900">GPA:</span> {formData.gpa.toFixed(2)}</p>}
            <p><span className="font-semibold text-slate-900">Status:</span> {(formData.status || 'active').charAt(0).toUpperCase() + (formData.status || 'active').slice(1)}</p>
            <p><span className="font-semibold text-slate-900">Enrolled Courses:</span> {selectedCourses.length} ({completedCredits} credits)</p>
          </div>
        </div>
      )}
    </div>
  );
}