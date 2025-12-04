import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Grid, List, GraduationCap, Award, Clock, Users, CreditCard, BookOpen, Globe, Info, ChevronDown, ChevronUp, Upload } from 'lucide-react';
import { Program, Department, ModalType } from '@/types/database';
import BulkImportComponent from '@/components/common/BulkImportComponent';
import { programImportConfig } from '@/utils/importConfigs';

interface ProgramsProps {
  programs: Program[];
  departments: Department[];
  selectedDepartment: string;
  setSelectedDepartment: (dept: string) => void;
  openModal: (type: ModalType, item?: any) => void;
  handleDelete: (type: string, id: string) => void;
  handleBulkImport?: (programs: Partial<Program>[]) => void;
  selectedView: 'grid' | 'list';
  setSelectedView: React.Dispatch<React.SetStateAction<'grid' | 'list'>>;
}

export default function Programs({
  programs,
  departments,
  selectedDepartment,
  setSelectedDepartment,
  openModal,
  handleDelete,
  handleBulkImport,
  selectedView,
  setSelectedView
}: ProgramsProps) {
  // Local state
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedLevel, setSelectedLevel] = React.useState<string>('all');
  const [selectedMode, setSelectedMode] = React.useState<string>('all');
  const [expandedDescriptions, setExpandedDescriptions] = React.useState<Set<string>>(new Set());
  const [expandedCards, setExpandedCards] = React.useState<Set<string>>(new Set());
  const [showImportModal, setShowImportModal] = React.useState(false);

  // Toggle functions
  const toggleDescription = (programId: string) => {
    setExpandedDescriptions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(programId)) {
        newSet.delete(programId);
      } else {
        newSet.add(programId);
      }
      return newSet;
    });
  };

  const toggleCardExpansion = (programId: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(programId)) {
        newSet.delete(programId);
      } else {
        newSet.add(programId);
      }
      return newSet;
    });
  };

  // Helper functions
  const formatLevel = (level: string | undefined) => {
    if (!level) return 'Not Set';
    
    switch (level) {
      case 'undergraduate':
        return 'Undergraduate';
      case 'postgraduate':
        return 'Postgraduate';
      default:
        return level.charAt(0).toUpperCase() + level.slice(1);
    }
  };

  const getLevelBadgeClass = (level: string | undefined) => {
    if (!level) return 'bg-gray-100 text-gray-600';
    
    switch (level) {
      case 'undergraduate':
        return 'bg-blue-100 text-blue-800';
      case 'postgraduate':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatMode = (mode: string | undefined) => {
    if (!mode) return 'Not Set';
    return mode.charAt(0).toUpperCase() + mode.slice(1).replace('-', ' ');
  };

  const getModeBadgeClass = (mode: string | undefined) => {
    if (!mode) return 'bg-gray-100 text-gray-600';
    
    switch (mode) {
      case 'full-time':
        return 'bg-green-100 text-green-800';
      case 'part-time':
        return 'bg-yellow-100 text-yellow-800';
      case 'online':
        return 'bg-blue-100 text-blue-800';
      case 'hybrid':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Filter programs
  const filteredPrograms = programs.filter(program => {
    const matchesSearch = !searchTerm || 
      (program.name && program.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (program.code && program.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (program.description && program.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (program.coordinator && program.coordinator.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDept = selectedDepartment === 'all' || program.departmentId === selectedDepartment;
    const matchesLevel = selectedLevel === 'all' || program.level === selectedLevel;
    const matchesMode = selectedMode === 'all' || program.mode === selectedMode;
    return matchesSearch && matchesDept && matchesLevel && matchesMode;
  });

  // Calculate statistics
  const totalCredits = programs.reduce((sum, p) => sum + (p.totalCredits || 0), 0);
  const avgCredits = programs.filter(p => p.totalCredits).length > 0 
    ? Math.round(totalCredits / programs.filter(p => p.totalCredits).length)
    : 0;
  const programsWithCoordinator = programs.filter(p => p.coordinator).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent mb-2">Programs</h1>
        <p className="text-slate-600 font-medium">Manage academic programs and degrees</p>
      </motion.div>
      <div className="flex justify-between items-center">
        <div className="flex gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Bulk Import
          </button>
          <button
            onClick={() => openModal('program')}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Program
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div whileHover={{ y: -6 }} className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-lg p-6 border border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-purple-700 uppercase tracking-wide">Total Programs</p>
              <p className="text-4xl font-bold text-purple-900 mt-2">{programs.length}</p>
            </div>
            <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full" style={{width: '85%'}}></div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -6 }} className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-lg p-6 border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-blue-700 uppercase tracking-wide">Undergraduate</p>
              <p className="text-4xl font-bold text-blue-900 mt-2">
                {programs.filter(p => p.level === 'undergraduate').length}
              </p>
            </div>
            <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">UG</span>
            </div>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full" style={{width: '70%'}}></div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -6 }} className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl shadow-lg p-6 border border-indigo-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-indigo-700 uppercase tracking-wide">Postgraduate</p>
              <p className="text-4xl font-bold text-indigo-900 mt-2">
                {programs.filter(p => p.level === 'postgraduate').length}
              </p>
            </div>
            <div className="w-14 h-14 bg-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">PG</span>
            </div>
          </div>
          <div className="w-full bg-indigo-200 rounded-full h-2">
            <div className="bg-indigo-600 h-2 rounded-full" style={{width: '65%'}}></div>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -6 }} className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl shadow-lg p-6 border border-emerald-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">Avg Credits</p>
              <p className="text-4xl font-bold text-emerald-900 mt-2">{avgCredits}</p>
            </div>
            <div className="w-14 h-14 bg-emerald-600 rounded-xl flex items-center justify-center">
              <CreditCard className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-emerald-200 rounded-full h-2">
            <div className="bg-emerald-600 h-2 rounded-full" style={{width: '80%'}}></div>
          </div>
        </motion.div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-2xl shadow-lg border border-slate-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-purple-600 w-5 h-5" />
            <input
              type="text"
              placeholder="Search programs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white font-medium"
            />
          </div>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-4 py-3 border border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white font-medium"
          >
            <option value="all">All Departments</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-4 py-3 border border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white font-medium"
          >
            <option value="all">All Levels</option>
            <option value="undergraduate">Undergraduate</option>
            <option value="postgraduate">Postgraduate</option>
          </select>
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            className="px-4 py-3 border border-purple-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white font-medium"
          >
            <option value="all">All Modes</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedView('grid')}
              className={`p-3 rounded-xl transition-all duration-200 font-semibold ${selectedView === 'grid' ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg' : 'bg-white text-purple-600 border border-purple-200 hover:bg-purple-50'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedView('list')}
              className={`p-3 rounded-xl transition-all duration-200 font-semibold ${selectedView === 'list' ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg' : 'bg-white text-purple-600 border border-purple-200 hover:bg-purple-50'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Programs Display */}
      {selectedView === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPrograms.map((program, index) => {
            const dept = departments.find(d => d.id === program.departmentId);
            const isExpanded = expandedCards.has(program.id);
            const isDescExpanded = expandedDescriptions.has(program.id);

            return (
              <motion.div
                key={program.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-purple-200 transition-shadow duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">{program.code}</h3>
                    <p className="text-sm text-purple-600 font-medium mt-1">{program.name}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center shadow-md">
                    <GraduationCap className="w-6 h-6 text-white" />
                  </div>
                </div>

                <div className="flex gap-2 mb-4">
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getLevelBadgeClass(program.level)}`}>
                    {program.level === 'postgraduate' && <Award className="w-3 h-3 mr-1" />}
                    {program.level === 'undergraduate' && <GraduationCap className="w-3 h-3 mr-1" />}
                    {formatLevel(program.level)}
                  </span>
                  {program.mode && (
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getModeBadgeClass(program.mode)}`}>
                      {formatMode(program.mode)}
                    </span>
                  )}
                </div>

                {program.description && (
                  <div className="mb-4 p-3 bg-white rounded-lg border border-purple-100">
                    <p className={`text-sm text-gray-700 font-medium ${isDescExpanded ? '' : 'line-clamp-2'}`}>
                      {program.description}
                    </p>
                    {program.description.length > 100 && (
                      <button
                        onClick={() => toggleDescription(program.id)}
                        className="text-xs text-purple-600 hover:text-purple-700 font-semibold mt-2 hover:underline"
                      >
                        {isDescExpanded ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-600 font-semibold">Department:</span>
                    <span className="text-gray-800 font-medium">{dept?.name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-600 font-semibold">Duration:</span>
                    <span className="text-gray-800 font-medium flex items-center gap-1">
                      <Clock className="w-4 h-4 text-purple-600" />
                      {program.duration} year{program.duration !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {program.totalCredits && (
                    <div className="flex justify-between text-sm">
                      <span className="text-purple-600 font-semibold">Total Credits:</span>
                      <span className="text-gray-800 font-medium flex items-center gap-1">
                        <CreditCard className="w-4 h-4 text-purple-600" />
                        {program.totalCredits}
                      </span>
                    </div>
                  )}
                  {program.coordinator && (
                    <div className="flex justify-between text-sm">
                      <span className="text-purple-600 font-semibold">Coordinator:</span>
                      <span className="text-gray-800 font-medium">{program.coordinator}</span>
                    </div>
                  )}
                  {program.accreditation && (
                    <div className="flex items-start gap-2 text-sm mt-2 pt-2 border-t border-purple-200">
                      <Globe className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-800 font-medium">{program.accreditation}</span>
                    </div>
                  )}
                </div>

                {/* Expandable Additional Info */}
                {(program.prerequisites || program.maxEnrollment) && (
                  <div className="mt-3 pt-3 border-t">
                    <button
                      onClick={() => toggleCardExpansion(program.id)}
                      className="flex items-center justify-between w-full text-sm text-gray-600 hover:text-gray-800"
                    >
                      <span>Additional Info</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    {isExpanded && (
                      <div className="mt-2 space-y-2">
                        {program.prerequisites && (
                          <div className="text-sm">
                            <span className="text-gray-500">Prerequisites:</span>
                            <p className="text-gray-600 text-xs mt-1">{program.prerequisites}</p>
                          </div>
                        )}
                        {program.maxEnrollment && (
                          <div className="text-sm flex items-center gap-1">
                            <Users className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-600">Max Enrollment: {program.maxEnrollment}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-purple-200 flex gap-3">
                  <button
                    onClick={() => openModal('program', program)}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2 hover:scale-105"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete('program', program.id)}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2 hover:scale-105"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Code</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Department</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Level</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Mode</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Duration</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Credits</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">
                    <Info className="w-4 h-4 inline" />
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrograms.map((program, index) => {
                  const dept = departments.find(d => d.id === program.departmentId);
                  return (
                    <motion.tr 
                      key={program.id} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{program.code}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{program.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{dept?.name || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getLevelBadgeClass(program.level)}`}>
                          {program.level === 'postgraduate' && <Award className="w-3 h-3 mr-1" />}
                          {program.level === 'undergraduate' && <GraduationCap className="w-3 h-3 mr-1" />}
                          {formatLevel(program.level)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {program.mode && (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getModeBadgeClass(program.mode)}`}>
                            {formatMode(program.mode)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <span className="inline-flex items-center">
                          {program.duration} year{program.duration !== 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{program.totalCredits || '-'}</td>
                      <td className="px-6 py-4 text-sm text-center">
                        {(program.description || program.coordinator || program.prerequisites) && (
                          <button
                            onClick={() => toggleDescription(program.id)}
                            className="text-gray-400 hover:text-gray-600"
                            title={expandedDescriptions.has(program.id) ? 'Hide details' : 'Show details'}
                          >
                            <Info className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => openModal('program', program)}
                          className="text-blue-600 hover:text-blue-800 mr-3 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete('program', program.id)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>

            {/* Expanded details rows */}
            {filteredPrograms.map((program) => 
              expandedDescriptions.has(program.id) && (program.description || program.coordinator || program.prerequisites || program.accreditation) ? (
                <div key={`details-${program.id}`} className="px-6 py-3 bg-gray-50 border-t">
                  {program.description && (
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Description:</span> {program.description}
                    </p>
                  )}
                  {program.coordinator && (
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Coordinator:</span> {program.coordinator}
                    </p>
                  )}
                  {program.prerequisites && (
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Prerequisites:</span> {program.prerequisites}
                    </p>
                  )}
                  {program.accreditation && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Accreditation:</span> {program.accreditation}
                    </p>
                  )}
                  {program.maxEnrollment && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Max Enrollment:</span> {program.maxEnrollment} students
                    </p>
                  )}
                </div>
              ) : null
            )}
          </div>
          
          {filteredPrograms.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No programs found matching your search criteria.
            </div>
          )}
        </div>
      )}

      {/* Additional Stats */}
      {filteredPrograms.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-700">
                <strong>{programsWithCoordinator}</strong> programs have assigned coordinators 
                ({Math.round((programsWithCoordinator / programs.length) * 100)}%)
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Bulk Import Modal */}
      {showImportModal && (
        <BulkImportComponent
          config={programImportConfig}
          existingData={{ programs, departments }}
          onImport={(importedPrograms) => {
            if (handleBulkImport) {
              handleBulkImport(importedPrograms);
            }
            setShowImportModal(false);
          }}
          onClose={() => setShowImportModal(false)}
        />
      )}
    </motion.div>
  );
}