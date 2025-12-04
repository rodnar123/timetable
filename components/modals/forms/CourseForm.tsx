import React, { useEffect } from 'react';
import { Department, Program } from '@/types/database';
import { CourseFormData } from '@/types/forms';
import { BookOpen, Hash, Calendar, CreditCard, Palette, FileText, Tag, CheckCircle, AlertCircle } from 'lucide-react';
import { validateCourseForm, ValidationError } from '@/utils/formValidation';
import { useFormValidation } from '@/hooks/useFormValidation';
import FieldError, { InputField } from '@/components/common/FieldError';
import { ModernInput, ModernSelect, ModernTextarea, FormSection, FormGrid } from '@/components/common/ModernFormElements';

interface CourseFormProps {
  formData: CourseFormData;
  setFormData: (data: CourseFormData) => void;
  departments: Department[];
  programs: Program[];
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
}

// Predefined color options for courses
const colorOptions = [
  { name: 'Blue', value: 'bg-blue-400' },
  { name: 'Green', value: 'bg-green-400' },
  { name: 'Purple', value: 'bg-purple-400' },
  { name: 'Red', value: 'bg-red-400' },
  { name: 'Yellow', value: 'bg-yellow-400' },
  { name: 'Pink', value: 'bg-pink-400' },
  { name: 'Indigo', value: 'bg-indigo-400' },
  { name: 'Gray', value: 'bg-gray-400' },
];

export default function CourseForm({ formData, setFormData, departments, programs, onValidationChange }: CourseFormProps) {
  const { validationErrors, hasFieldError, getFieldError } = useFormValidation({
    validateFn: validateCourseForm,
    formData,
    onValidationChange
  });
  // Ensure yearLevel and semester are always numbers, never null
  React.useEffect(() => {
    let needsUpdate = false;
    const updates: any = {};

    // Convert string values to numbers
    if (formData.yearLevel && typeof formData.yearLevel === 'string') {
      updates.yearLevel = parseInt(formData.yearLevel);
      needsUpdate = true;
    }
    if (formData.semester && typeof formData.semester === 'string') {
      updates.semester = parseInt(formData.semester);
      needsUpdate = true;
    }

    // Ensure we never have null values for yearLevel or semester
    if (formData.yearLevel === null || formData.yearLevel === undefined) {
      updates.yearLevel = 1; // Default to 1 instead of null
      needsUpdate = true;
    }
    if (formData.semester === null || formData.semester === undefined) {
      updates.semester = 1; // Default to 1 instead of null
      needsUpdate = true;
    }

    if (needsUpdate) {
      setFormData({ ...formData, ...updates });
    }
  }, []);

  const handleDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const deptId = e.target.value;
    setFormData({ 
      ...formData, 
      departmentId: deptId,
      programId: '' // Reset program when department changes
    });
  };

  const handleYearLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    // Always convert to number, never null
    const yearLevel = e.target.value ? parseInt(e.target.value) : 1;
    console.log('Setting course yearLevel to:', yearLevel, 'Type:', typeof yearLevel);
    setFormData({ ...formData, yearLevel });
  };

  const handleSemesterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    // Always convert to number, never null
    const semester = e.target.value ? parseInt(e.target.value) as 1 | 2 : 1;
    console.log('Setting course semester to:', semester, 'Type:', typeof semester);
    setFormData({ ...formData, semester });
  };

  const handleCreditsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const credits = e.target.value ? parseInt(e.target.value) : 0;
    setFormData({ ...formData, credits });
  };

  // Filter programs based on selected department
  const availablePrograms = formData.departmentId 
    ? programs.filter(p => p.departmentId === formData.departmentId)
    : programs;

  return (
    <div className="space-y-6">
      {/* Basic Course Information */}
      <FormSection icon={BookOpen} title="Course Information" description="Enter course code and name">
        <FormGrid columns={2}>
          <ModernInput 
            label="Course Code" 
            placeholder="e.g., CS101"
            value={formData.code || ''}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            error={getFieldError('code')}
            required
            helperText="Unique course identifier (3-10 characters)"
          />
          <ModernInput 
            label="Course Name" 
            placeholder="e.g., Introduction to Programming"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={getFieldError('name')}
            required
            helperText="Full name of the course"
          />
        </FormGrid>

        {/* Color Selection */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <label className="block text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Palette className="w-4 h-4 text-cyan-600" />
            Course Color
            <span className="text-xs text-slate-500 font-normal">Used in calendar view</span>
          </label>
          <div className="flex gap-2 flex-wrap">
            {colorOptions.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => setFormData({ ...formData, color: color.value })}
                className={`w-10 h-10 rounded-lg ${color.value} border-2 transition-all hover:scale-110 ${
                  formData.color === color.value ? 'border-slate-800 ring-2 ring-slate-400' : 'border-transparent'
                }`}
                title={color.name}
              />
            ))}
          </div>
        </div>
      </FormSection>

      {/* Academic Assignment */}
      <FormSection icon={Hash} title="Academic Assignment">
        <FormGrid columns={2}>
          <ModernSelect
            label="Department"
            value={formData.departmentId || ''}
            onChange={handleDepartmentChange}
            error={getFieldError('departmentId')}
            required
            options={[
              { value: '', label: 'Select Department' },
              ...departments.map(dept => ({ value: dept.id, label: dept.name }))
            ]}
          />
          <ModernSelect
            label="Program"
            value={formData.programId || ''}
            onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
            error={getFieldError('programId')}
            required
            disabled={!formData.departmentId}
            options={[
              { value: '', label: formData.departmentId ? 'Select Program' : 'Select department first' },
              ...availablePrograms.map(prog => ({ value: prog.id, label: prog.name }))
            ]}
          />
        </FormGrid>

        {formData.departmentId && availablePrograms.length === 0 && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">No programs available in this department</p>
          </div>
        )}
      </FormSection>

      {/* Schedule and Credits */}
      <FormSection icon={Calendar} title="Schedule & Credits">
        <FormGrid columns={3}>
          <ModernInput
            label="Credits"
            type="number"
            placeholder="e.g., 3"
            value={formData.credits || ''}
            onChange={handleCreditsChange}
            error={getFieldError('credits')}
            required
            min="1"
            max="6"
            helperText="Credit points (1-6)"
          />
          <ModernSelect
            label="Year Level"
            value={formData.yearLevel?.toString() || ''}
            onChange={handleYearLevelChange}
            error={getFieldError('yearLevel')}
            required
            options={[
              { value: '', label: 'Select Year' },
              { value: '1', label: 'Year 1' },
              { value: '2', label: 'Year 2' },
              { value: '3', label: 'Year 3' },
              { value: '4', label: 'Year 4' }
            ]}
          />
          <ModernSelect
            label="Semester"
            value={formData.semester?.toString() || ''}
            onChange={handleSemesterChange}
            error={getFieldError('semester')}
            required
            options={[
              { value: '', label: 'Select Semester' },
              { value: '1', label: 'Semester 1' },
              { value: '2', label: 'Semester 2' }
            ]}
          />
        </FormGrid>
      </FormSection>

      {/* Course Details */}
      <FormSection icon={Tag} title="Course Type & Details">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-cyan-600" />
              Course Type
            </label>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="isCore"
                  checked={formData.isCore === true}
                  onChange={() => setFormData({ ...formData, isCore: true })}
                  className="w-4 h-4 text-cyan-600 focus:ring-2 focus:ring-cyan-500"
                />
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">Core Course</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="isCore"
                  checked={formData.isCore === false}
                  onChange={() => setFormData({ ...formData, isCore: false })}
                  className="w-4 h-4 text-cyan-600 focus:ring-2 focus:ring-cyan-500"
                />
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">Elective Course</span>
              </label>
            </div>
          </div>

          <ModernTextarea
            label="Description"
            placeholder="Enter course description..."
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
          />
        </div>
      </FormSection>

      {/* Form Summary */}
      {formData.code && formData.name && formData.programId && (
        <div className="bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 border border-cyan-200 rounded-lg p-4 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-cyan-600" />
            Course Summary
          </h4>
          <div className="text-sm text-slate-700 space-y-1.5">
            <p><span className="font-semibold text-slate-900">Code:</span> {formData.code}</p>
            <p><span className="font-semibold text-slate-900">Name:</span> {formData.name}</p>
            <p><span className="font-semibold text-slate-900">Program:</span> {programs.find(p => p.id === formData.programId)?.name}</p>
            <p><span className="font-semibold text-slate-900">Schedule:</span> Year {formData.yearLevel || 1}, Semester {formData.semester || 1}</p>
            <p><span className="font-semibold text-slate-900">Credits:</span> {formData.credits || 'Not set'}</p>
            <p><span className="font-semibold text-slate-900">Type:</span> {formData.isCore ? 'Core' : formData.isCore === false ? 'Elective' : 'Not set'}</p>
            {formData.color && (
              <p className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">Color:</span>
                <span className={`w-4 h-4 rounded ${formData.color}`}></span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}