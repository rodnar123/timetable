import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save } from 'lucide-react';
import { ModalType, Department, Program, Course, Faculty, Room, TimeSlot, Student, Substitution } from '@/types/database';
import { ValidationError } from '@/utils/formValidation';
import { 
  DepartmentFormData, 
  ProgramFormData, 
  CourseFormData, 
  FacultyFormData, 
  RoomFormData, 
  StudentFormData, 
  SubstitutionFormData, 
  TimeSlotFormData, 
  SplitClassFormData, 
  JointSessionFormData 
} from '@/types/forms';

// Import form components
import DepartmentForm from './forms/DepartmentForm';
import ProgramForm from './forms/ProgramForm';
import CourseForm from './forms/CourseForm';
import FacultyForm from './forms/FacultyForm';
import RoomForm from './forms/RoomForm';
import StudentForm from './forms/StudentForm';
import SubstitutionForm from './forms/SubstitutionForm';
import TimeSlotForm from './forms/TimeSlotForm';
import JointSessionForm from './forms/JointSessionForm';
import SplitClassForm from './forms/SplitClassForm';
import UnifiedSchedulingForm from './forms/UnifiedSchedulingForm';

// Import validation summary
import ValidationSummary from '@/components/common/ValidationSummary';

// Import DebugPanel at the top with your other imports
import DebugPanel from '@/components/DebugPanel';

interface FormModalProps {
  showModal: boolean;
  modalType: ModalType;
  editingItem: Department | Program | Course | Faculty | Room | TimeSlot | Student | Substitution | null;
  formData: Record<string, unknown>;
  setFormData: (data: Record<string, unknown>) => void;
  closeModal: () => void;
  handleCreate: () => void;
  handleUpdate: () => void;
  departments: Department[];
  programs: Program[];
  courses: Course[];
  faculty: Faculty[];
  rooms: Room[];
  timeSlots: TimeSlot[];
  getDayName: (day: number) => string;
  conflictResult?: { canProceed: boolean; hasConflicts: boolean } | null;
}

const modalTitles: Record<ModalType, { create: string; edit: string }> = {
  department: { create: 'Add Department', edit: 'Edit Department' },
  program: { create: 'Add Program', edit: 'Edit Program' },
  course: { create: 'Add Course', edit: 'Edit Course' },
  faculty: { create: 'Add Faculty Member', edit: 'Edit Faculty Member' },
  room: { create: 'Add Room', edit: 'Edit Room' },
  student: { create: 'Add Student', edit: 'Edit Student' },
  timeslot: { create: 'Add Time Slot', edit: 'Edit Time Slot' },
  jointSession: { create: 'Create Joint Session', edit: 'Edit Joint Session' },
  classSplit: { create: 'Split Class into Groups', edit: 'Edit Class Groups' },
  unifiedSchedule: { create: 'Schedule Manager', edit: 'Schedule Manager' },
  substitution: { create: 'Add Substitution', edit: 'Edit Substitution' },
  conflict: { create: 'Add Conflict', edit: 'Edit Conflict' },
  // deletetimeslot: { create: 'Delete Time Slot', edit: 'Delete Time Slot' },
  academicCalendar: { create: '', edit: '' },
  attendance: { create: 'Add Attendance', edit: 'Edit Attendance' },
  report: { create: 'Add Report', edit: 'Edit Report' },
  alert: { create: 'Add Alert', edit: 'Edit Alert' },
  deleteRequest: {
    create: '',
    edit: ''
  },
  qrGenerator: {
    create: '',
    edit: ''
  },
  bulkImport: {
    create: '',
    edit: ''
  }
};

export default function FormModal({
  showModal,
  modalType,
  editingItem,
  formData,
  setFormData,
  closeModal,
  handleCreate,
  handleUpdate,
  departments,
  programs,
  courses,
  faculty,
  rooms,
  timeSlots,
  conflictResult
}: FormModalProps) {
  const [localConflictResult, setLocalConflictResult] = React.useState<{ canProceed: boolean; hasConflicts: boolean } | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isFormValid, setIsFormValid] = useState(false);

  // Handle validation changes from child forms - memoized to prevent infinite loops
  const handleValidationChange = useCallback((isValid: boolean, errors: ValidationError[]) => {
    console.log('FormModal - Validation changed:', { isValid, errors, modalType });
    setIsFormValid(isValid);
    setValidationErrors(errors);
  }, [modalType]);

  // Use local conflict result if available, otherwise use passed conflict result
  const currentConflictResult = localConflictResult || conflictResult;
  
  const handleConflictChange = useCallback((result: { canProceed: boolean; hasConflicts: boolean } | null) => {
    setLocalConflictResult(result);
  }, []);
  
  const renderForm = () => {
    switch (modalType) {
      case 'department':
        return <DepartmentForm formData={formData as unknown as DepartmentFormData} setFormData={setFormData as unknown as (data: DepartmentFormData) => void} onValidationChange={handleValidationChange} />;
      case 'program':
        return <ProgramForm formData={formData as unknown as ProgramFormData} setFormData={setFormData as unknown as (data: ProgramFormData) => void} departments={departments} onValidationChange={handleValidationChange} />;
      case 'course':
        return <CourseForm formData={formData as unknown as CourseFormData} setFormData={setFormData as unknown as (data: CourseFormData) => void} departments={departments} programs={programs} onValidationChange={handleValidationChange} />;
      case 'faculty':
        return <FacultyForm formData={formData as unknown as FacultyFormData} setFormData={setFormData as unknown as (data: FacultyFormData) => void} departments={departments} onValidationChange={handleValidationChange} />;
      case 'room':
        return <RoomForm formData={formData as any} setFormData={setFormData as any} departments={departments} onValidationChange={handleValidationChange} />;
      case 'student':
        return <StudentForm formData={formData as unknown as StudentFormData} setFormData={setFormData as unknown as (data: StudentFormData) => void}  programs={programs} courses={courses} onValidationChange={handleValidationChange} />;
      case 'timeslot':
        return <TimeSlotForm formData={formData as unknown as TimeSlotFormData} setFormData={setFormData as unknown as (data: TimeSlotFormData) => void} departments={departments} courses={courses} faculty={faculty} rooms={rooms} timeSlots={timeSlots} onValidationChange={handleValidationChange} />;
      case 'substitution':
        return <SubstitutionForm formData={formData as unknown as SubstitutionFormData} setFormData={setFormData} timeSlots={timeSlots} courses={courses} faculty={faculty} />;
      case 'jointSession':
        return <JointSessionForm formData={formData as unknown as JointSessionFormData} setFormData={setFormData} departments={departments} programs={programs} courses={courses} faculty={faculty} rooms={rooms} timeSlots={timeSlots} onConflictChange={handleConflictChange} onValidationChange={handleValidationChange} />;
      case 'classSplit':
        return <SplitClassForm formData={formData as unknown as SplitClassFormData} setFormData={setFormData as unknown as (data: SplitClassFormData) => void} departments={departments} programs={programs} courses={courses} faculty={faculty} rooms={rooms} timeSlots={timeSlots} onConflictChange={handleConflictChange} onValidationChange={handleValidationChange} />;
      case 'unifiedSchedule':
        return <UnifiedSchedulingForm formData={formData} setFormData={setFormData} departments={departments} programs={programs} courses={courses} faculty={faculty} rooms={rooms} timeSlots={timeSlots} onConflictChange={handleConflictChange} onValidationChange={handleValidationChange} initialMode={(formData?.mode as any) || 'add'} />;
    }
  };

  return (
    <AnimatePresence>
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className={`bg-white rounded-xl shadow-2xl w-full max-h-[90vh] overflow-hidden flex flex-col ${
              modalType === 'unifiedSchedule' ? 'max-w-4xl' : 'max-w-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {editingItem ? modalTitles[modalType]?.edit : modalTitles[modalType]?.create}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  {modalType === 'jointSession' ? 'Configure courses, time, faculty, and room' : 
                   modalType === 'classSplit' ? 'Define groups, capacities, and schedules' : 
                   'Complete all required fields'}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-white rounded-lg transition-all duration-200 text-gray-400 hover:text-gray-600 hover:shadow-sm"
                title="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="px-6 py-6">
                {renderForm()}
                
                {/* Pre-Save Summary Cards */}
                {modalType === 'jointSession' && (formData as unknown as JointSessionFormData)?.courseId && (formData as unknown as JointSessionFormData).programGroups?.length > 0 && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="text-sm font-semibold text-blue-900 mb-3">Joint Session Summary</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-blue-800">Course:</span>
                        <span className="font-medium text-blue-900">{courses?.find(c => c.id === (formData as unknown as JointSessionFormData).courseId)?.code || 'Not assigned'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-800">Program Groups:</span>
                        <span className="font-medium text-blue-900">{(formData as unknown as JointSessionFormData).programGroups?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-800">Time:</span>
                        <span className="font-medium text-blue-900">
                          {(formData as unknown as JointSessionFormData).startTime} - {(formData as unknown as JointSessionFormData).endTime}
                        </span>
                      </div>
                      <div className="flex justify-between col-span-2">
                        <span className="text-blue-800">Faculty:</span>
                        <span className="font-medium text-blue-900">
                          {faculty?.find(f => f.id === (formData as unknown as JointSessionFormData).facultyId)?.firstName}{' '}
                          {faculty?.find(f => f.id === (formData as unknown as JointSessionFormData).facultyId)?.lastName}
                        </span>
                      </div>
                      <div className="flex justify-between col-span-2">
                        <span className="text-blue-800">Room:</span>
                        <span className="font-medium text-blue-900">
                          {rooms?.find(r => r.id === (formData as unknown as JointSessionFormData).roomId)?.code || 'Not assigned'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {modalType === 'classSplit' && (formData as unknown as SplitClassFormData)?.groups && (formData as unknown as SplitClassFormData).groups.length > 0 && (
                  <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <h4 className="text-sm font-semibold text-indigo-900 mb-3">Class Split Summary</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-indigo-800">Groups:</span>
                        <span className="font-medium text-indigo-900">{(formData as unknown as SplitClassFormData).groups?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-indigo-800">Total Capacity:</span>
                        <span className="font-medium text-indigo-900">
                          {(formData as unknown as SplitClassFormData).groups?.reduce((sum: number, g: any) => sum + (g.maxStudents || 0), 0) || 0} students
                        </span>
                      </div>
                      <div className="flex justify-between col-span-2">
                        <span className="text-indigo-800">Base Session Time:</span>
                        <span className="font-medium text-indigo-900">
                          {(formData as unknown as SplitClassFormData).startTime} - {(formData as unknown as SplitClassFormData).endTime}
                        </span>
                      </div>
                      <div className="flex justify-between col-span-2">
                        <span className="text-indigo-800">Course:</span>
                        <span className="font-medium text-indigo-900">
                          {courses?.find(c => c.id === (formData as unknown as SplitClassFormData).courseId)?.code}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Validation Summary */}
                {(validationErrors.length > 0 || isFormValid) && (
                  <div className="mt-6">
                    <ValidationSummary 
                      errors={validationErrors} 
                      isValid={isFormValid} 
                      showSuccess={isFormValid && validationErrors.length === 0}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Debug Panel - only shown in development
            {process.env.NODE_ENV === 'development' && (
              <DebugPanel 
                show={modalType === 'jointSession'} 
                title="Joint Session Debug Data"
                data={{
                  formData,
                  editingItem,
                  hasId: editingItem?.id !== undefined,
                  groupId: formData?.groupId,
                  refId: formData?.refId,
                  courses: formData?.courses?.length
                }}
              />
            )} */}

            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={editingItem ? handleUpdate : handleCreate}
                disabled={!isFormValid || !!(currentConflictResult && currentConflictResult.hasConflicts && !currentConflictResult.canProceed)}
                className={`px-5 py-2 rounded-lg transition-all duration-200 font-medium flex items-center gap-2 ${
                  !isFormValid || (currentConflictResult && currentConflictResult.hasConflicts && !currentConflictResult.canProceed)
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl'
                }`}
                title={!isFormValid ? 'Form validation failed' : (currentConflictResult && currentConflictResult.hasConflicts && !currentConflictResult.canProceed) ? 'Cannot proceed due to conflicts' : 'Click to save'}
              >
                <Save className="w-4 h-4" />
                {editingItem ? 'Update' : 'Create'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
