import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Grid, List, Building2, Users, CheckCircle, Upload } from 'lucide-react';
import { Room, ModalType } from '@/types/database';
import BulkImportComponent from '@/components/common/BulkImportComponent';
import { roomImportConfig } from '@/utils/importConfigs';

interface RoomsProps {
  rooms: Room[];
  openModal: (type: ModalType, item?: any) => void;
  handleDelete: (type: string, id: string) => void;
  handleBulkImport?: (rooms: Partial<Room>[]) => void;
}

export default function Rooms({
  rooms,
  openModal,
  handleDelete,
  handleBulkImport
}: RoomsProps) {
  // Local state for search, view, and filters
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedView, setSelectedView] = React.useState<'grid' | 'list'>('grid');
  const [selectedBuilding, setSelectedBuilding] = React.useState('all');
  const [selectedType, setSelectedType] = React.useState('all');
  const [selectedAvailability, setSelectedAvailability] = React.useState('all');
  const [showImportModal, setShowImportModal] = React.useState(false);

  // Get unique buildings and types
  const buildings = Array.from(new Set(rooms.map(room => room.building).filter(Boolean)));
  const roomTypes = Array.from(new Set(rooms.map(room => room.type).filter(Boolean)));

  // Helper function to format room type
  const formatRoomType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ');
  };

  // Filter rooms based on search and filters
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = !searchTerm || 
      (room.code && room.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (room.name && room.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (room.building && room.building.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesBuilding = selectedBuilding === 'all' || room.building === selectedBuilding;
    const matchesType = selectedType === 'all' || room.type === selectedType;
    const matchesAvailability = selectedAvailability === 'all' || 
      (selectedAvailability === 'available' ? room.available : !room.available);
    return matchesSearch && matchesBuilding && matchesType && matchesAvailability;
  });

  // Calculate summary statistics
  const availableRooms = rooms.filter(r => r.available).length;
  const totalCapacity = rooms.reduce((sum, room) => sum + (room.capacity || 0), 0);
  const avgCapacity = rooms.length > 0 ? Math.round(totalCapacity / rooms.length) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 to-rose-800 bg-clip-text text-transparent mb-2">Rooms</h1>
        <p className="text-slate-600 font-medium">Manage classroom and facility rooms</p>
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
            onClick={() => openModal('room')}
            className="px-4 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-semibold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Room
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div whileHover={{ y: -6 }} className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-2xl shadow-lg p-6 border border-rose-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-rose-700 uppercase tracking-wide">Total Rooms</p>
              <p className="text-4xl font-bold text-rose-900 mt-2">{rooms.length}</p>
            </div>
            <div className="w-14 h-14 bg-rose-600 rounded-xl flex items-center justify-center">
              <Building2 className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-rose-200 rounded-full h-2">
            <div className="bg-rose-600 h-2 rounded-full" style={{width: '85%'}}></div>
          </div>
        </motion.div>
        <motion.div whileHover={{ y: -6 }} className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl shadow-lg p-6 border border-green-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-green-700 uppercase tracking-wide">Available</p>
              <p className="text-4xl font-bold text-green-900 mt-2">{availableRooms}</p>
            </div>
            <div className="w-14 h-14 bg-green-600 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-green-200 rounded-full h-2">
            <div className="bg-green-600 h-2 rounded-full" style={{width: `${rooms.length > 0 ? Math.round((availableRooms / rooms.length) * 100) : 0}%`}}></div>
          </div>
        </motion.div>
        <motion.div whileHover={{ y: -6 }} className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-lg p-6 border border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-purple-700 uppercase tracking-wide">Avg. Capacity</p>
              <p className="text-4xl font-bold text-purple-900 mt-2">{avgCapacity}</p>
            </div>
            <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center">
              <Users className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full" style={{width: '75%'}}></div>
          </div>
        </motion.div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-2xl shadow-lg border border-slate-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-rose-600 w-5 h-5" />
            <input
              type="text"
              placeholder="Search rooms by code, name, or building..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white font-medium"
            />
          </div>
          <select
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
            className="px-4 py-3 border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white font-medium"
          >
            <option value="all">All Buildings</option>
            {buildings.map(building => (
              <option key={building} value={building}>{building}</option>
            ))}
          </select>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-3 border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white font-medium"
          >
            <option value="all">All Types</option>
            {roomTypes.map(type => (
              <option key={type} value={type}>{formatRoomType(type)}</option>
            ))}
          </select>
          <select
            value={selectedAvailability}
            onChange={(e) => setSelectedAvailability(e.target.value)}
            className="px-4 py-3 border border-rose-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white font-medium"
          >
            <option value="all">All Rooms</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedView('grid')}
              className={`p-3 rounded-xl transition-all duration-200 font-semibold ${selectedView === 'grid' ? 'bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-lg' : 'bg-white text-rose-600 border border-rose-200 hover:bg-rose-50'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSelectedView('list')}
              className={`p-3 rounded-xl transition-all duration-200 font-semibold ${selectedView === 'list' ? 'bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-lg' : 'bg-white text-rose-600 border border-rose-200 hover:bg-rose-50'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Rooms Display */}
      {selectedView === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room, index) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-gradient-to-br from-rose-50 to-rose-100 p-6 rounded-2xl shadow-lg hover:shadow-2xl border border-rose-200 transition-shadow duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{room.code}</h3>
                  <p className="text-sm text-gray-600">{room.name}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${room.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {room.available ? 'Available' : 'Occupied'}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Building:</span>
                  <span className="text-gray-700">{room.building || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Floor:</span>
                  <span className="text-gray-700">{room.floor || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Capacity:</span>
                  <span className="text-gray-700">{room.capacity || 0} students</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Type:</span>
                  <span className="text-gray-700">{formatRoomType(room.type || '')}</span>
                </div>
                {room.equipment && room.equipment.length > 0 && (
                  <div className="text-sm">
                    <span className="text-gray-500">Equipment:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {room.equipment.map((item, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t flex gap-2">
                <button
                  onClick={() => openModal('room', room)}
                  className="flex-1 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete('room', room.id)}
                  className="flex-1 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Code</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Building</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Floor</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Capacity</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Type</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRooms.map((room, index) => (
                <motion.tr 
                  key={room.id} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                >
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{room.code}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{room.name || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{room.building || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{room.floor || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{room.capacity || 0}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{formatRoomType(room.type || '')}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`inline-flex px-2 py-1 text-xs rounded-full ${room.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {room.available ? 'Available' : 'Occupied'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={() => openModal('room', room)}
                      className="text-blue-600 hover:text-blue-800 mr-3 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete('room', room.id)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          
          {filteredRooms.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No rooms found matching your search criteria.
            </div>
          )}
        </div>
      )}

      {/* Bulk Import Modal */}
      {showImportModal && (
        <BulkImportComponent
          config={roomImportConfig}
          existingData={rooms}
          onImport={(importedRooms) => {
            if (handleBulkImport) {
              handleBulkImport(importedRooms);
            }
            setShowImportModal(false);
          }}
          onClose={() => setShowImportModal(false)}
        />
      )}
    </motion.div>
  );
}