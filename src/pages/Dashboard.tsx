import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../api/api';
import { Plus, Server, Activity, AlertCircle, Power, PowerOff } from 'lucide-react';
import type { DashboardOverview, MachineResponse } from '../api/types';
import LoadingSpinner from '../components/LoadingSpinner';
import AddSystemModal from '../components/AddSystemModal';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [machines, setMachines] = useState<MachineResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [overviewResponse, systemsResponse] = await Promise.all([
        apiService.getDashboardOverview(),
        apiService.listSystems()
      ]);

      if (overviewResponse.success) {
        setOverview(overviewResponse.data);
      }
      
      if (systemsResponse.success) {
        setMachines(systemsResponse.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleSystemClick = (machine: MachineResponse) => {
    navigate(`/system/${machine.id}`);
  };

  const handleAddSystem = () => {
    setShowAddModal(true);
  };

  const handleSystemAdded = () => {
    setShowAddModal(false);
    fetchDashboardData();
  };

  const handleLogout = () => {
    apiService.logout();
    navigate('/login');
  };

  const formatLastSeen = (lastSeen: string | null) => {
    if (!lastSeen) return 'Never';
    const date = new Date(lastSeen);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-white">System Monitor</h1>
              <p className="text-slate-300 mt-1">Manage and monitor your systems</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleAddSystem}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-200 transform hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                <span>Add System</span>
              </button>
              <button
                onClick={handleLogout}
                className="text-slate-300 hover:text-white transition-colors duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-red-200">{error}</p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm">Total Systems</p>
                <p className="text-3xl font-bold text-white">{overview?.totalMachines || machines.length}</p>
              </div>
              <Server className="w-8 h-8 text-purple-400" />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm">Active Systems</p>
                <p className="text-3xl font-bold text-green-400">{overview?.activeMachines || machines.filter(m => m.isActive).length}</p>
              </div>
              <Activity className="w-8 h-8 text-green-400" />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-300 text-sm">Inactive Systems</p>
                <p className="text-3xl font-bold text-red-400">{overview?.inactiveMachines || machines.filter(m => !m.isActive).length}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
          </div>
        </div>

        {/* Systems Grid */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden">
          <div className="p-6 border-b border-white/10">
            <h2 className="text-xl font-semibold text-white">Your Systems</h2>
            <p className="text-slate-300 mt-1">Click on a system to view detailed metrics</p>
          </div>

          <div className="p-6">
            {machines.length === 0 ? (
              <div className="text-center py-12">
                <Server className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-300 mb-2">No systems found</h3>
                <p className="text-slate-400 mb-6">Get started by adding your first system</p>
                <button
                  onClick={handleAddSystem}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 mx-auto transition-all duration-200 transform hover:scale-105"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Your First System</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {machines.map((machine) => (
                  <div
                    key={machine.id}
                    onClick={() => handleSystemClick(machine)}
                    className="bg-white/5 rounded-lg p-6 border border-white/10 hover:border-purple-500/50 cursor-pointer transition-all duration-200 transform hover:scale-105 hover:bg-white/10"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${machine.isActive ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                          {machine.isActive ? (
                            <Power className="w-5 h-5 text-green-400" />
                          ) : (
                            <PowerOff className="w-5 h-5 text-red-400" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white">{machine.displayName}</h3>
                          <p className="text-sm text-slate-400">{machine.machineName}</p>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        machine.isActive 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {machine.isActive ? 'Online' : 'Offline'}
                      </div>
                    </div>

                    <p className="text-sm text-slate-300 mb-3 line-clamp-2">{machine.description}</p>

                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>Last seen: {formatLastSeen(machine.lastSeen)}</span>
                      <span>ID: {machine.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add System Modal */}
      <AddSystemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={handleSystemAdded}
      />
    </div>
  );
};

export default Dashboard;