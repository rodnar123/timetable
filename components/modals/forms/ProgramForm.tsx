'use client';

import React from 'react';
import { Department } from '@/types/database';
import { GraduationCap, Clock, CreditCard, FileText, BookOpen, Globe, CheckCircle } from 'lucide-react';
import { useFormValidation } from '@/hooks/useFormValidation';
import { validateProgramForm, ValidationError } from '@/utils/formValidation';
import { ModernInput, ModernSelect, ModernTextarea, FormSection, FormGrid } from '@/components/common/ModernFormElements';

interface ProgramFormProps {
  formData: any;
  setFormData: (data: any) => void;
  departments: Department[];
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
}

const degreeTypes = {
  undergraduate: [
    { value: 'bachelor', label: "Bachelor's Degree" },
    { value: 'associate', label: "Associate Degree" },
    { value: 'diploma', label: "Diploma" },
    { value: 'certificate', label: "Certificate" }
  ],
  postgraduate: [
    { value: 'master', label: "Master's Degree" },
    { value: 'phd', label: "PhD/Doctorate" },
    { value: 'postgrad_diploma', label: "Postgraduate Diploma" },
    { value: 'postgrad_certificate', label: "Postgraduate Certificate" }
  ]
};

export default function ProgramForm({ formData, setFormData, departments, onValidationChange }: ProgramFormProps) {
  const { getFieldError } = useFormValidation({ 
    validateFn: validateProgramForm, 
    formData,
    onValidationChange 
  });

  const handleDurationChange = (value: string) => {
    setFormData({ ...formData, duration: value ? parseFloat(value) : null });
  };

  const handleCreditsChange = (value: string) => {
    setFormData({ ...formData, totalCredits: value ? parseInt(value) : null });
  };

  const handleMaxEnrollmentChange = (value: string) => {
    setFormData({ ...formData, maxEnrollment: value ? parseInt(value) : null });
  };

  const availableDegreeTypes = formData.level ? degreeTypes[formData.level as keyof typeof degreeTypes] : [];

  React.useEffect(() => {
    if (formData.level && formData.degreeType) {
      const validDegreeTypes = degreeTypes[formData.level as keyof typeof degreeTypes].map(dt => dt.value);
      if (!validDegreeTypes.includes(formData.degreeType)) {
        setFormData({ ...formData, degreeType: '' });
      }
    }
  }, [formData.level]);

  return (
    <div className="space-y-8">
      {/* Basic Program Information */}
      <FormSection icon={GraduationCap} title="Program Information">
        <FormGrid columns={2}>
          <ModernInput
            label="Program Code"
            placeholder="e.g., BCS"
            value={formData.code || ''}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            error={getFieldError('code')}
            required
            helperText="Short code for the program (3-10 characters)"
          />
          <ModernInput
            label="Program Name"
            placeholder="e.g., Bachelor of Computer Science"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={getFieldError('name')}
            required
          />
        </FormGrid>
      </FormSection>

      {/* Academic Details */}
      <FormSection title="Academic Details" description="Program level, type, and duration settings">
        <FormGrid columns={2}>
          <ModernSelect
            label="Department"
            value={formData.departmentId || ''}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            error={getFieldError('departmentId')}
            required
            options={[
              { value: '', label: 'Select Department' },
              ...departments.map(d => ({ value: d.id, label: d.name }))
            ]}
          />
          <ModernSelect
            label="Level"
            value={formData.level || ''}
            onChange={(e) => setFormData({ ...formData, level: e.target.value })}
            error={getFieldError('level')}
            required
            options={[
              { value: '', label: 'Select Level' },
              { value: 'undergraduate', label: 'Undergraduate' },
              { value: 'postgraduate', label: 'Postgraduate' }
            ]}
          />
        </FormGrid>

        <FormGrid columns={2}>
          <ModernSelect
            label="Degree Type"
            value={formData.degreeType || ''}
            onChange={(e) => setFormData({ ...formData, degreeType: e.target.value })}
            error={getFieldError('degreeType')}
            required
            disabled={!formData.level}
            options={[
              { value: '', label: 'Select Degree Type' },
              ...availableDegreeTypes
            ]}
          />
          <ModernSelect
            label="Mode of Study"
            value={formData.mode || 'full-time'}
            onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
            options={[
              { value: 'full-time', label: 'Full-time' },
              { value: 'part-time', label: 'Part-time' },
              { value: 'online', label: 'Online' },
              { value: 'hybrid', label: 'Hybrid' }
            ]}
          />
        </FormGrid>

        <FormGrid columns={3}>
          <ModernInput
            label="Duration (years)"
            type="number"
            placeholder="e.g., 4"
            value={formData.duration ?? ''}
            onChange={(e) => handleDurationChange(e.target.value)}
            error={getFieldError('duration')}
            required
            min="0.5"
            max="8"
            step="0.5"
          />
          <ModernInput
            label="Total Credits"
            icon={CreditCard}
            type="number"
            placeholder="e.g., 120"
            value={formData.totalCredits ?? ''}
            onChange={(e) => handleCreditsChange(e.target.value)}
            min="30"
            max="300"
          />
          <ModernInput
            label="Max Enrollment"
            type="number"
            placeholder="e.g., 100"
            value={formData.maxEnrollment ?? ''}
            onChange={(e) => handleMaxEnrollmentChange(e.target.value)}
            min="1"
          />
        </FormGrid>
      </FormSection>

      {/* Program Details */}
      <FormSection icon={BookOpen} title="Program Details">
        <FormGrid columns={1}>
          <ModernInput
            label="Program Coordinator"
            placeholder="e.g., Dr. Jane Smith"
            value={formData.coordinator || ''}
            onChange={(e) => setFormData({ ...formData, coordinator: e.target.value })}
            error={getFieldError('coordinator')}
          />
          
          <ModernTextarea
            label="Description"
            icon={FileText}
            placeholder="Brief description of the program, its objectives, and career prospects..."
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
          />

          <ModernTextarea
            label="Prerequisites"
            icon={BookOpen}
            placeholder="Entry requirements or prerequisites for this program..."
            value={formData.prerequisites || ''}
            onChange={(e) => setFormData({ ...formData, prerequisites: e.target.value })}
            rows={2}
          />

          <ModernInput
            label="Accreditation"
            icon={Globe}
            placeholder="e.g., ABET Accredited, AACSB Certified"
            value={formData.accreditation || ''}
            onChange={(e) => setFormData({ ...formData, accreditation: e.target.value })}
          />
        </FormGrid>
      </FormSection>

      {/* Form Summary */}
      {formData.code && formData.name && formData.departmentId && formData.duration && (
        <div className="border-t border-slate-200 pt-8">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <h4 className="font-semibold text-slate-900">Program Summary</h4>
            </div>
            <div className="text-sm text-slate-700 space-y-2 ml-8">
              <p><span className="font-medium text-slate-900">{formData.code}</span> · {formData.name}</p>
              <p className="text-slate-600">Department: <span className="font-medium text-slate-900">{departments.find(d => d.id === formData.departmentId)?.name}</span></p>
              <p className="text-slate-600">Level: <span className="font-medium text-slate-900">{formData.level === 'undergraduate' ? 'Undergraduate' : 'Postgraduate'}</span></p>
              <p className="text-slate-600">Duration: <span className="font-medium text-slate-900">{formData.duration} year{formData.duration !== 1 ? 's' : ''}</span></p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}