import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Substitution, TimeSlot, Course, Faculty, ModalType } from '@/types/database';
import { getDayName } from '@/utils/helpers';

interface SubstitutionsProps {
  substitutions: Substitution[];
  timeSlots: TimeSlot[];
  courses: Course[];
  faculty: Faculty[];
  openModal: (type: ModalType, item?: any) => void;
  handleSubstitutionAction: (id: string, action: 'approve' | 'reject') => void;
}

export default function Substitutions({
  substitutions,
  timeSlots,
  courses,
  faculty,
  openModal,
  handleSubstitutionAction
}: SubstitutionsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-cyan-800 bg-clip-text text-transparent mb-2">Substitutions</h1>
          <p className="text-slate-600 font-medium">Manage faculty substitutions and replacements</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => openModal('substitution')}
          className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-cyan-700 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-semibold shadow-md"
        >
          <Plus className="w-5 h-5" />
          Add Substitution
        </motion.button>
      </motion.div>

      <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl shadow-lg overflow-hidden border border-slate-200">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-cyan-50 to-cyan-100 border-b border-cyan-200">
              <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-900">Date</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-900">Original Slot</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-900">Substitute</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-900">Reason</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-900">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {substitutions.map((sub, index) => {
              const slot = timeSlots.find(s => s.id === sub.originalSlotId);
              const course = slot ? courses.find(c => c.id === slot.courseId) : null;
              const originalFaculty = slot ? faculty.find(f => f.id === slot.facultyId) : null;
              const substituteFaculty = sub.substituteFacultyId ? faculty.find(f => f.id === sub.substituteFacultyId) : null;

              return (
                <tr key={sub.id} className={`border-b border-slate-200 ${index % 2 === 0 ? 'bg-white hover:bg-cyan-50' : 'bg-slate-50 hover:bg-cyan-50'} transition-colors duration-200`}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">
                    {new Date(sub.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">
                    {course?.code} - {originalFaculty?.firstName} {originalFaculty?.lastName}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">
                    {substituteFaculty ? `${substituteFaculty.firstName} ${substituteFaculty.lastName}` : 'Not assigned'}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">{sub.reason}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${
                      sub.status === 'approved' ? 'bg-green-100 text-green-800' :
                      sub.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {sub.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleSubstitutionAction(sub.id, 'approve')}
                          className="text-green-600 hover:text-green-800 mr-3"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleSubstitutionAction(sub.id, 'reject')}
                          className="text-red-600 hover:text-red-800"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
