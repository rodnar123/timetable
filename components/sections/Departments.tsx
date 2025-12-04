import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Building2, Edit, Trash2, Search, Grid, List, Users, GraduationCap, Award, MapPin, Calendar, Phone, Mail, Globe, Info, ChevronDown, ChevronUp, Upload } from 'lucide-react';
import { Department, Program, Faculty, ModalType } from '@/types/database';
import BulkImportComponent from '@/components/common/BulkImportComponent';
import { departmentImportConfig } from '@/utils/importConfigs';

interface DepartmentsProps {
  departments: Department[];
  programs: Program[];
  faculty: Faculty[];
  openModal: (type: ModalType, item?: any) => void;
  handleDelete: (type: string, id: string) => void;
  handleBulkImport?: (departments: Partial<Department>[]) => void;
  selectedView: 'grid' | 'list';
  setSelectedView: React.Dispatch<React.SetStateAction<'grid' | 'list'>>;
}

export default function Departments({
  departments,
  programs,
  faculty,
  openModal,
  handleDelete,
  handleBulkImport,
  selectedView,
  setSelectedView
}: DepartmentsProps) {
  // Local state for search and expanded cards
  const [searchTerm, setSearchTerm] = React.useState('');
  const [expandedDescriptions, setExpandedDescriptions] = React.useState<Set<string>>(new Set());
  const [expandedCards, setExpandedCards] = React.useState<Set<string>>(new Set());
  const [showImportModal, setShowImportModal] = React.useState(false);

  // Toggle description expansion
  const toggleDescription = (deptId: string) => {
    setExpandedDescriptions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(deptId)) {
        newSet.delete(deptId);
      } else {
        newSet.add(deptId);
      }
      return newSet;
    });
  };

  // Toggle card expansion (for contact info)
  const toggleCardExpansion = (deptId: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(deptId)) {
        newSet.delete(deptId);
      } else {
        newSet.add(deptId);
      }
      return newSet;
    });
  };

  // Filter departments based on search
  const filteredDepartments = departments.filter(dept => {
    const matchesSearch = !searchTerm || 
      (dept.name && dept.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (dept.code && dept.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (dept.head && dept.head.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (dept.description && dept.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (dept.location && dept.location.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  // Calculate summary statistics
  const totalPrograms = programs.length;
  const totalFaculty = faculty.length;
  const avgDeptAge = departments.reduce((sum, dept) => {
    if (dept.establishedYear) {
      return sum + (new Date().getFullYear() - dept.establishedYear);
    }
    return sum;
  }, 0) / departments.filter(d => d.establishedYear).length || 0;

  const deptWithMostPrograms = departments
    .map(dept => ({
      name: dept.name,
      count: programs.filter(p => p.departmentId === dept.id).length
    }))
    .sort((a, b) => b.count - a.count)[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Header Section - Enhanced */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-2">
            Departments
          </h1>
          <p className="text-slate-600 font-medium">Manage academic departments and their information</p>
        </motion.div>
        <div className="flex flex-wrap gap-3">
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg transition-all font-semibold shadow-md"
          >
            <Upload className="w-5 h-5" />
            Bulk Import
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => openModal('department')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg transition-all font-semibold shadow-md"
          >
            <Plus className="w-5 h-5" />
            Add Department
          </motion.button>
        </div>
      </div>

      {/* Summary Stats - Enhanced */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-lg p-6 border border-blue-200"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-blue-700 uppercase tracking-wide">Total Departments</p>
              <p className="text-4xl font-bold text-blue-900 mt-2">{departments.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full" style={{width: '80%'}}></div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-lg p-6 border border-purple-200"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-purple-700 uppercase tracking-wide">Total Programs</p>
              <p className="text-4xl font-bold text-purple-900 mt-2">{totalPrograms}</p>
              <p className="text-xs text-purple-600 mt-1 font-medium">Across all depts</p>
            </div>
            <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full" style={{width: '70%'}}></div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl shadow-lg p-6 border border-amber-200"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-amber-700 uppercase tracking-wide">Total Faculty</p>
              <p className="text-4xl font-bold text-amber-900 mt-2">{totalFaculty}</p>
              <p className="text-xs text-amber-600 mt-1 font-medium">All departments</p>
            </div>
            <div className="w-12 h-12 bg-amber-600 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="w-full bg-amber-200 rounded-full h-2">
            <div className="bg-amber-600 h-2 rounded-full" style={{width: '60%'}}></div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl shadow-lg p-6 border border-emerald-200"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-emerald-700 uppercase tracking-wide">Avg Department Age</p>
              <p className="text-4xl font-bold text-emerald-900 mt-2">{Math.round(avgDeptAge)}</p>
              <p className="text-xs text-emerald-600 mt-1 font-medium">Years established</p>
            </div>
            <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
          </div>
          <div className="w-full bg-emerald-200 rounded-full h-2">
            <div className="bg-emerald-600 h-2 rounded-full" style={{width: '75%'}}></div>
          </div>
        </motion.div>
      </div>

      {/* Search and View Toggle - Enhanced */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 p-6 rounded-2xl shadow-md border border-slate-200">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="🔍 Search departments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium"
            />
          </div>
          <div className="flex gap-2 bg-white p-1 rounded-lg shadow-sm border border-slate-200">
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => setSelectedView('grid')}
              className={`p-2.5 rounded-lg transition-all font-semibold ${selectedView === 'grid' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              title="Grid view"
            >
              <Grid className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => setSelectedView('list')}
              className={`p-2.5 rounded-lg transition-all font-semibold ${selectedView === 'list' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              title="List view"
            >
              <List className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Departments Display */}
      {selectedView === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDepartments.map((dept, index) => {
            const deptPrograms = programs.filter(p => p.departmentId === dept.id);
            const deptFaculty = faculty.filter(f => f.departmentId === dept.id);
            const isExpanded = expandedCards.has(dept.id);
            const isDescExpanded = expandedDescriptions.has(dept.id);

            return (
              <motion.div
                key={dept.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-blue-200 transition-shadow duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">{dept.name}</h3>
                    <p className="text-sm text-blue-600 font-medium mt-1">Code: {dept.code}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                </div>

                {dept.description && (
                  <div className="mb-4 p-3 bg-white rounded-lg border border-blue-100">
                    <p className={`text-sm text-gray-700 font-medium ${isDescExpanded ? '' : 'line-clamp-2'}`}>
                      {dept.description}
                    </p>
                    {dept.description.length > 100 && (
                      <button
                        onClick={() => toggleDescription(dept.id)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-semibold mt-2 hover:underline"
                      >
                        {isDescExpanded ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                )}

                <div className="space-y-3 mb-4">
                  <div className="text-sm">
                    <span className="text-blue-600 font-semibold">Department Head:</span>
                    <p className="text-gray-800 font-medium mt-1">{dept.head || 'Not Assigned'}</p>
                  </div>
                  
                  {dept.location && (
                    <div className="text-sm flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-800 font-medium">{dept.location}</span>
                    </div>
                  )}

                  {dept.establishedYear && (
                    <div className="text-sm flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-800 font-medium">Est. {dept.establishedYear}</span>
                    </div>
                  )}

                  <div className="flex gap-6 text-sm pt-2 border-t border-blue-200">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-blue-600" />
                      <div>
                        <span className="text-blue-600 font-semibold">{deptPrograms.length}</span>
                        <span className="text-gray-700 font-medium ml-1">programs</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      <div>
                        <span className="text-blue-600 font-semibold">{deptFaculty.length}</span>
                        <span className="text-gray-700 font-medium ml-1">faculty</span>
                      </div>
                    </div>
                  </div>

                  {deptPrograms.length > 0 && (
                    <div className="text-sm pt-2 border-t border-blue-200">
                      <span className="text-blue-600 font-semibold">Program Types:</span>
                      <div className="flex gap-2 mt-2">
                        {deptPrograms.some(p => p.level === 'undergraduate') && (
                          <span className="px-3 py-1.5 bg-blue-200 text-blue-800 rounded-lg text-xs font-semibold">UG</span>
                        )}
                        {deptPrograms.some(p => p.level === 'postgraduate') && (
                          <span className="px-3 py-1.5 bg-purple-200 text-purple-800 rounded-lg text-xs font-semibold">PG</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Expandable Contact Info */}
                {(dept.email || dept.phone || dept.website) && (
                  <div className="mt-4 pt-4 border-t border-blue-200">
                    <button
                      onClick={() => toggleCardExpansion(dept.id)}
                      className="flex items-center justify-between w-full text-sm text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      <span>Contact Info</span>
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                    {isExpanded && (
                      <div className="mt-3 space-y-2 bg-white rounded-lg p-3">
                        {dept.phone && (
                          <div className="text-sm flex items-center gap-2">
                            <Phone className="w-4 h-4 text-blue-600 flex-shrink-0" />
                            <span className="text-gray-800 font-medium">{dept.phone}</span>
                          </div>
                        )}
                        {dept.email && (
                          <div className="text-sm flex items-center gap-2">
                            <Mail className="w-4 h-4 text-blue-600 flex-shrink-0" />
                            <span className="text-gray-800 font-medium truncate">{dept.email}</span>
                          </div>
                        )}
                        {dept.website && (
                          <div className="text-sm flex items-center gap-2">
                            <Globe className="w-4 h-4 text-blue-600 flex-shrink-0" />
                            <a href={dept.website} target="_blank" rel="noopener noreferrer" 
                               className="text-blue-600 hover:underline truncate">
                              Website
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-blue-200 flex gap-3">
                  <button
                    onClick={() => openModal('department', dept)}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2 hover:scale-105"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete('department', dept.id)}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2 hover:scale-105"
                  >
                    <Trash2 className="w-4 h-4" />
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
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Head</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Location</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Established</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Programs</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Faculty</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">
                    <Info className="w-4 h-4 inline" />
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((dept, index) => {
                  const deptPrograms = programs.filter(p => p.departmentId === dept.id);
                  const deptFaculty = faculty.filter(f => f.departmentId === dept.id);

                  return (
                    <motion.tr 
                      key={dept.id} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{dept.code}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{dept.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{dept.head || 'Not Assigned'}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{dept.location || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{dept.establishedYear || '-'}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="inline-flex items-center">
                          <GraduationCap className="w-4 h-4 mr-1 text-gray-500" />
                          {deptPrograms.length}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="inline-flex items-center">
                          <Users className="w-4 h-4 mr-1 text-gray-500" />
                          {deptFaculty.length}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-center">
                        {(dept.description || dept.email || dept.phone || dept.website) && (
                          <button
                            onClick={() => toggleDescription(dept.id)}
                            className="text-gray-400 hover:text-gray-600"
                            title={expandedDescriptions.has(dept.id) ? 'Hide details' : 'Show details'}
                          >
                            <Info className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => openModal('department', dept)}
                          className="text-blue-600 hover:text-blue-800 mr-3 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete('department', dept.id)}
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
            {filteredDepartments.map((dept) => 
              expandedDescriptions.has(dept.id) && (dept.description || dept.email || dept.phone || dept.website) ? (
                <div key={`details-${dept.id}`} className="px-6 py-3 bg-gray-50 border-t">
                  {dept.description && (
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Description:</span> {dept.description}
                    </p>
                  )}
                  {(dept.email || dept.phone || dept.website) && (
                    <div className="flex gap-4 text-sm text-gray-600">
                      {dept.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {dept.email}
                        </span>
                      )}
                      {dept.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {dept.phone}
                        </span>
                      )}
                      {dept.website && (
                        <a href={dept.website} target="_blank" rel="noopener noreferrer" 
                           className="flex items-center gap-1 text-blue-600 hover:underline">
                          <Globe className="w-3 h-3" /> Website
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ) : null
            )}
          </div>
          
          {filteredDepartments.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No departments found matching your search criteria.
            </div>
          )}
        </div>
      )}

      {deptWithMostPrograms && filteredDepartments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-700">
                <strong>{deptWithMostPrograms.name}</strong> leads with {deptWithMostPrograms.count} programs
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Bulk Import Modal */}
      {showImportModal && (
        <BulkImportComponent
          config={departmentImportConfig}
          existingData={departments}
          onImport={(importedDepartments) => {
            if (handleBulkImport) {
              handleBulkImport(importedDepartments);
            }
            setShowImportModal(false);
          }}
          onClose={() => setShowImportModal(false)}
        />
      )}
    </motion.div>
  );
}