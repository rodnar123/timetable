'use client';

import React from 'react';
import { Building2, MapPin, Calendar, FileText, Phone, Mail, Globe, CheckCircle } from 'lucide-react';
import { DepartmentFormData } from '@/types/forms';
import { validateDepartmentForm, ValidationError } from '@/utils/formValidation';
import { useFormValidation } from '@/hooks/useFormValidation';
import { ModernInput, ModernTextarea, FormSection, FormGrid } from '@/components/common/ModernFormElements';

interface DepartmentFormProps {
  formData: DepartmentFormData;
  setFormData: (data: DepartmentFormData) => void;
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
}

export default function DepartmentForm({ formData, setFormData, onValidationChange }: DepartmentFormProps) {
  const { validationErrors, hasFieldError, getFieldError } = useFormValidation({
    validateFn: validateDepartmentForm,
    formData,
    onValidationChange
  });

  const handleEstablishedYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const year = e.target.value ? parseInt(e.target.value) : undefined;
    setFormData({ ...formData, establishedYear: year });
  };

  return (
    <div className="space-y-8">
      {/* Basic Department Information */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Building2 className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">Department Information</h3>
        </div>
        
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <ModernInput 
              label="Department Code"
              icon={Building2}
              required
              type="text"
              value={formData.code || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g., CS"
              error={getFieldError('code')}
            />
            <ModernInput 
              label="Department Name"
              required
              type="text"
              value={formData.name || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Computer Science"
              error={getFieldError('name')}
            />
          </div>

          <ModernInput 
            label="Department Head"
            required
            type="text"
            value={formData.head || ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, head: e.target.value })}
            placeholder="e.g., Dr. John Smith"
            error={getFieldError('head')}
          />
        </div>
      </div>

      {/* Department Details */}
      <div className="border-t border-slate-200 pt-8">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">Department Details</h3>
        
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <ModernInput 
              label="Location/Building"
              icon={MapPin}
              type="text"
              value={formData.location || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., Science Building, Floor 3"
              error={getFieldError('location')}
            />
            <ModernInput 
              label="Established Year"
              icon={Calendar}
              type="number"
              value={formData.establishedYear ?? ''}
              onChange={handleEstablishedYearChange}
              placeholder="e.g., 1995"
              min="1900"
              max={new Date().getFullYear()}
              error={getFieldError('establishedYear')}
            />
          </div>

          <ModernTextarea 
            label="Description"
            icon={FileText}
            value={formData.description || ''}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description of the department, its mission, and focus areas..."
            rows={4}
            error={getFieldError('description')}
          />
        </div>
      </div>

      {/* Contact Information */}
      <div className="border-t border-slate-200 pt-8">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">Contact Information</h3>
        
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <ModernInput 
              label="Phone Number"
              icon={Phone}
              type="tel"
              value={formData.phone || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g., +1 234 567 8900"
              error={getFieldError('phone')}
            />
            <ModernInput 
              label="Email Address"
              icon={Mail}
              type="email"
              value={formData.email || ''}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g., cs.dept@university.edu"
              error={getFieldError('email')}
            />
          </div>

          <ModernInput 
            label="Website"
            icon={Globe}
            type="url"
            value={formData.website || ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, website: e.target.value })}
            placeholder="e.g., https://cs.university.edu"
            error={getFieldError('website')}
          />
        </div>
      </div>

      {/* Form Summary */}
      {formData.code && formData.name && formData.head && (
        <div className="border-t border-slate-200 pt-8">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <h4 className="font-semibold text-slate-900">Department Summary</h4>
            </div>
            <div className="text-sm text-slate-700 space-y-2 ml-8">
              <p><span className="font-medium text-slate-900">{formData.code}</span> · {formData.name}</p>
              <p className="text-slate-600">Head: <span className="font-medium text-slate-900">{formData.head}</span></p>
              {formData.location && (
                <p className="text-slate-600">Location: <span className="font-medium text-slate-900">{formData.location}</span></p>
              )}
              {formData.establishedYear && (
                <p className="text-slate-600">Established: <span className="font-medium text-slate-900">{formData.establishedYear}</span></p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}