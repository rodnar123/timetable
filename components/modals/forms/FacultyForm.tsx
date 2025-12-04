import React from 'react';
import { Department } from '@/types/database';
import { FacultyFormData } from '@/types/forms';
import { User, Mail, Phone, Briefcase, FileText } from 'lucide-react';
import { validateFacultyForm, ValidationError } from '@/utils/formValidation';
import { useFormValidation } from '@/hooks/useFormValidation';
import { ModernInput, ModernSelect, FormSection, FormGrid } from '@/components/common/ModernFormElements';

interface FacultyFormProps {
  formData: FacultyFormData;
  setFormData: (data: FacultyFormData) => void;
  departments: Department[];
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
}

export default function FacultyForm({ formData, setFormData, departments, onValidationChange }: FacultyFormProps) {
  const { validationErrors, hasFieldError, getFieldError } = useFormValidation({
    validateFn: validateFacultyForm,
    formData,
    onValidationChange
  });
  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <FormSection icon={User} title="Personal Information">
        <FormGrid columns={3}>
          <ModernSelect
            label="Title"
            value={formData.title || ''}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            options={[
              { value: '', label: 'Select Title' },
              { value: 'Mr.', label: 'Mr.' },
              { value: 'Mrs.', label: 'Mrs.' },
              { value: 'Ms.', label: 'Ms.' },
              { value: 'Dr.', label: 'Dr.' },
              { value: 'Prof.', label: 'Prof.' }
            ]}
          />
          <ModernInput 
            label="First Name" 
            placeholder="John"
            value={formData.firstName || ''}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            error={getFieldError('firstName')}
            required
          />
          <ModernInput 
            label="Last Name" 
            placeholder="Smith"
            value={formData.lastName || ''}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            error={getFieldError('lastName')}
            required
          />
        </FormGrid>
      </FormSection>

      {/* Staff Information */}
      <FormSection icon={Briefcase} title="Staff Information">
        <FormGrid columns={1}>
          <ModernInput 
            label="Staff ID" 
            placeholder="e.g., FAC001"
            value={formData.staffId || ''}
            onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
            error={getFieldError('staffId')}
            required
            helperText="Unique staff identifier"
          />
        </FormGrid>

        <FormGrid columns={2}>
          <ModernSelect
            label="Department"
            value={formData.departmentId || ''}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            error={getFieldError('departmentId')}
            required
            options={[
              { value: '', label: 'Select Department' },
              ...departments.map(dept => ({ value: dept.id, label: dept.name }))
            ]}
          />
          <ModernInput 
            label="Specialization" 
            placeholder="e.g., Artificial Intelligence"
            value={formData.specialization || ''}
            onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
            helperText="Academic area of expertise"
          />
        </FormGrid>
      </FormSection>

      {/* Contact Information */}
      <FormSection icon={Mail} title="Contact Information">
        <FormGrid columns={2}>
          <ModernInput 
            label="Email" 
            type="email"
            placeholder="john.smith@pnguot.ac.pg"
            value={formData.email || ''}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={getFieldError('email')}
            helperText="University email address"
          />
          <ModernInput 
            label="Phone" 
            type="tel"
            placeholder="+675 7XX XXXXX"
            value={formData.phone || ''}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            helperText="Contact phone number"
          />
        </FormGrid>
      </FormSection>

      {/* Office Information */}
      <FormSection icon={Briefcase} title="Office Details">
        <FormGrid columns={2}>
          <ModernInput 
            label="Office Number" 
            placeholder="e.g., A201"
            value={formData.officeNumber || ''}
            onChange={(e) => setFormData({ ...formData, officeNumber: e.target.value })}
            helperText="Office location/room number"
          />
          <ModernInput 
            label="Office Hours" 
            placeholder="e.g., Mon-Wed 2-4pm"
            value={formData.officeHours || ''}
            onChange={(e) => setFormData({ ...formData, officeHours: e.target.value })}
            helperText="When available for consultation"
          />
        </FormGrid>
      </FormSection>
    </div>
  );
}
