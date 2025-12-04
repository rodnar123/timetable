import React from 'react';
import { Department, Room } from '@/types/database';
import { Home, Users, Settings, Zap, Wifi, Check } from 'lucide-react';
import { validateRoomForm, ValidationError } from '@/utils/formValidation';
import { useFormValidation } from '@/hooks/useFormValidation';
import { ModernInput, ModernSelect, FormSection, FormGrid } from '@/components/common/ModernFormElements';

interface RoomFormProps {
  formData: Partial<Room>;
  setFormData: (data: Partial<Room>) => void;
  departments: Department[];
  onValidationChange?: (isValid: boolean, errors: ValidationError[]) => void;
}

export default function RoomForm({ formData, setFormData, departments = [], onValidationChange }: RoomFormProps) {
  const { validationErrors, hasFieldError, getFieldError } = useFormValidation({
    validateFn: validateRoomForm,
    formData,
    onValidationChange
  });
  // Handler for department change
  const handleDepartmentChange = (departmentId: string) => {
    setFormData({
      ...formData,
      departmentId
    });
  };

  return (
    <div className="space-y-6">
      {/* Basic Room Information */}
      <FormSection icon={Home} title="Room Information">
        <FormGrid columns={2}>
          <ModernInput 
            label="Room Code" 
            placeholder="e.g., LT-101"
            value={formData.code || ''}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            error={getFieldError('code')}
            required
            helperText="Unique identifier for the room"
          />
          <ModernInput 
            label="Room Name" 
            placeholder="e.g., Lecture Theater 1"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={getFieldError('name')}
            required
            helperText="Descriptive name of the room"
          />
        </FormGrid>
      </FormSection>

      {/* Location & Department */}
      <FormSection icon={Home} title="Location & Department">
        <FormGrid columns={3}>
          <ModernInput 
            label="Building" 
            placeholder="e.g., Main Building"
            value={formData.building || ''}
            onChange={(e) => setFormData({ ...formData, building: e.target.value })}
            error={getFieldError('building')}
            required
          />
          <ModernInput 
            label="Floor" 
            type="number"
            placeholder="e.g., 1"
            value={formData.floor || ''}
            onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) })}
          />
          <ModernSelect
            label="Department"
            value={formData.departmentId || ''}
            onChange={(e) => handleDepartmentChange(e.target.value)}
            options={[
              { value: '', label: 'Select Department' },
              ...(departments && departments.length > 0
                ? departments.map(department => ({ 
                    value: department.id, 
                    label: `${department.code} - ${department.name}` 
                  }))
                : [])
            ]}
          />
        </FormGrid>
      </FormSection>

      {/* Capacity & Type */}
      <FormSection icon={Users} title="Room Specifications">
        <FormGrid columns={2}>
          <ModernInput 
            label="Capacity" 
            type="number"
            placeholder="e.g., 100"
            value={formData.capacity || ''}
            onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
            error={getFieldError('capacity')}
            required
            min="1"
            helperText="Maximum number of students"
          />
          <ModernSelect
            label="Room Type"
            value={formData.type || ''}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as Room['type'] })}
            error={getFieldError('type')}
            required
            options={[
              { value: '', label: 'Select Type' },
              { value: 'lecture', label: 'Lecture Hall' },
              { value: 'tutorial', label: 'Tutorial Room' },
              { value: 'lab', label: 'Laboratory' },
              { value: 'computer', label: 'Computer Lab' },
              { value: 'workshop', label: 'Workshop' }
            ]}
          />
        </FormGrid>
      </FormSection>

      {/* Facilities */}
      <FormSection icon={Zap} title="Facilities & Features">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-cyan-600" />
              Equipment (comma-separated)
            </label>
            <input
              type="text"
              value={formData.equipment?.join(', ') || ''}
              onChange={(e) => setFormData({
                ...formData,
                equipment: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              placeholder="e.g., Projector, Whiteboard, AC"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 placeholder-slate-500"
            />
            <p className="text-xs text-slate-500 mt-2">List items separated by commas</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-cyan-600" />
              Features (comma-separated)
            </label>
            <input
              type="text"
              value={formData.features?.join(', ') || ''}
              onChange={(e) => setFormData({
                ...formData,
                features: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
              })}
              placeholder="e.g., Wheelchair Access, Sound System"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 placeholder-slate-500"
            />
            <p className="text-xs text-slate-500 mt-2">Special features and accessibility options</p>
          </div>
        </div>
      </FormSection>

      {/* Availability */}
      <FormSection icon={Check} title="Status">
        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <input
            type="checkbox"
            id="available"
            checked={formData.available !== false}
            onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
            className="w-4 h-4 text-cyan-600 rounded focus:ring-2 focus:ring-cyan-500 cursor-pointer"
          />
          <label htmlFor="available" className="flex-1 text-sm font-medium text-slate-900 cursor-pointer">
            Room is available for scheduling
          </label>
        </div>
      </FormSection>
    </div>
  );
}
  

