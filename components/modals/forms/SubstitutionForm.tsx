import React from 'react';
import { TimeSlot, Course, Faculty } from '@/types/database';
import { Clock, Users, Calendar, FileText } from 'lucide-react';
import { getDayName } from '@/utils/helpers';
import { ModernSelect, ModernTextarea, FormSection, FormGrid } from '@/components/common/ModernFormElements';

interface SubstitutionFormProps {
  formData: any;
  setFormData: (data: any) => void;
  timeSlots: TimeSlot[];
  courses: Course[];
  faculty: Faculty[];
}

export default function SubstitutionForm({ formData, setFormData, timeSlots, courses, faculty }: SubstitutionFormProps) {
  return (
    <div className="space-y-6">
      <FormSection icon={Clock} title="Substitution Information">
        <FormGrid columns={1}>
          <ModernSelect
            label="Original Time Slot"
            value={formData.originalSlotId || ''}
            onChange={(e) => setFormData({ ...formData, originalSlotId: e.target.value })}
            required
            options={[
              { value: '', label: 'Select Time Slot' },
              ...timeSlots.map(slot => {
                const course = courses.find(c => c.id === slot.courseId);
                const facultyMember = faculty.find(f => f.id === slot.facultyId);
                return {
                  value: slot.id,
                  label: `${getDayName(slot.dayOfWeek)} ${slot.startTime} - ${course?.code} (${facultyMember?.firstName} ${facultyMember?.lastName})`
                };
              })
            ]}
          />
        </FormGrid>
      </FormSection>

      <FormSection icon={Users} title="Substitute Faculty">
        <FormGrid columns={1}>
          <ModernSelect
            label="Substitute Faculty Member"
            value={formData.substituteFactoryId || ''}
            onChange={(e) => setFormData({ ...formData, substituteFactoryId: e.target.value })}
            required
            options={[
              { value: '', label: 'Select Faculty' },
              ...faculty.map(member => ({
                value: member.id,
                label: `${member.title} ${member.firstName} ${member.lastName}${member.specialization ? ` (${member.specialization})` : ''}`
              }))
            ]}
          />
        </FormGrid>
      </FormSection>

      <FormSection icon={Calendar} title="Substitution Date">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-600" />
            Date
            <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={formData.date ? new Date(formData.date).toISOString().split('T')[0] : ''}
            onChange={(e) => setFormData({ ...formData, date: new Date(e.target.value) })}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 placeholder-slate-500"
          />
        </div>
      </FormSection>

      <FormSection icon={FileText} title="Reason">
        <ModernTextarea
          label="Reason for Substitution"
          placeholder="Enter reason for faculty substitution..."
          value={formData.reason || ''}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          rows={3}
        />
      </FormSection>
    </div>
  );
}
