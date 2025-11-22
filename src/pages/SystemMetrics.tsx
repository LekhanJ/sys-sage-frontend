import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '../api/api';
import { ArrowLeft, Server, Cpu, HardDrive, Activity, Network, Clock, Zap } from 'lucide-react';
import type { MachineMetrics } from '../api/types';
import LoadingSpinner from '../components/LoadingSpinner';
import SystemInfoCard from '../components/SystemInfoCard';
import MetricsChart from '../components/MetricsChart';

const SystemMetrics: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [machineMetrics, setMachineMetrics] = useState<MachineMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState(24);

  useEffect(() => {
    if (id) {
      fetchMachineMetrics(parseInt(id));
    }
  }, [id, timeRange]);

  const fetchMachineMetrics = async (machineId: number) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.getMachineMetrics(machineId, timeRange);
      
      if (response.success) {
        setMachineMetrics(response.data);
      } else {
        setError(response.message || 'Failed to fetch machine metrics');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch machine metrics');
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'text-green-400' : 'text-red-400';
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-400';
    if (percentage >= 70) return 'text-yellow-400';
    return 'text-green-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !machineMetrics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Server className="w-16 h-16 text-slate-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">System Not Found</h2>
          <p className="text-slate-400 mb-6">{error || 'The requested system could not be found.'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-lg transition-all duration-200"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const latestMetric = machineMetrics.metrics[machineMetrics.metrics.length - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-slate-300 hover:text-white transition-colors duration-200"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-white">{machineMetrics.machine.displayName}</h1>
                <p className="text-slate-300 mt-1">{machineMetrics.machine.machineName}</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                machineMetrics.machine.isActive 
                  ? 'bg-green-500/20 text-green-400' 
                  : 'bg-red-500/20 text-red-400'
              }`}>
                {machineMetrics.machine.isActive ? 'Online' : 'Offline'}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(parseInt(e.target.value))}
                className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value={1}>Last 1 Hour</option>
                <option value={6}>Last 6 Hours</option>
                <option value={24}>Last 24 Hours</option>
                <option value={168}>Last 7 Days</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* System Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <SystemInfoCard
            title="CPU Usage"
            value={`${latestMetric?.cpuUsage.toFixed(1) || 0}%`}
            icon={<Cpu className="w-6 h-6" />}
            color={getUsageColor(latestMetric?.cpuUsage || 0)}
            subtitle="Current load"
          />
          
          <SystemInfoCard
            title="Memory Usage"
            value={`${((latestMetric?.memoryUsage / latestMetric?.memoryTotal) * 100).toFixed(1) || 0}%`}
            icon={<Activity className="w-6 h-6" />}
            color={getUsageColor(((latestMetric?.memoryUsage / latestMetric?.memoryTotal) * 100) || 0)}
            subtitle={`${formatBytes(latestMetric?.memoryUsage || 0)} / ${formatBytes(latestMetric?.memoryTotal || 0)}`}
          />
          
          <SystemInfoCard
            title="Disk Usage"
            value={`${((latestMetric?.diskUsage / latestMetric?.diskTotal) * 100).toFixed(1) || 0}%`}
            icon={<HardDrive className="w-6 h-6" />}
            color={getUsageColor(((latestMetric?.diskUsage / latestMetric?.diskTotal) * 100) || 0)}
            subtitle={`${formatBytes(latestMetric?.diskUsage || 0)} / ${formatBytes(latestMetric?.diskTotal || 0)}`}
          />
          
          <SystemInfoCard
            title="Uptime"
            value={formatUptime(latestMetric?.uptime || 0)}
            icon={<Clock className="w-6 h-6" />}
            color="text-blue-400"
            subtitle="System running"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <MetricsChart
            title="CPU Usage"
            data={machineMetrics.metrics.map(m => ({
              timestamp: m.timestamp,
              value: m.cpuUsage
            }))}
            color="rgb(168, 85, 247)"
            unit="%"
            icon={<Cpu className="w-5 h-5" />}
          />
          
          <MetricsChart
            title="Memory Usage"
            data={machineMetrics.metrics.map(m => ({
              timestamp: m.timestamp,
              value: (m.memoryUsage / m.memoryTotal) * 100
            }))}
            color="rgb(34, 197, 94)"
            unit="%"
            icon={<Activity className="w-5 h-5" />}
          />
          
          <MetricsChart
            title="Disk Usage"
            data={machineMetrics.metrics.map(m => ({
              timestamp: m.timestamp,
              value: (m.diskUsage / m.diskTotal) * 100
            }))}
            color="rgb(249, 115, 22)"
            unit="%"
            icon={<HardDrive className="w-5 h-5" />}
          />
          
          <MetricsChart
            title="Load Average"
            data={machineMetrics.metrics.map(m => ({
              timestamp: m.timestamp,
              value: m.loadAverage
            }))}
            color="rgb(239, 68, 68)"
            unit=""
            icon={<Zap className="w-5 h-5" />}
          />
        </div>

        {/* Network Traffic Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MetricsChart
            title="Network In"
            data={machineMetrics.metrics.map(m => ({
              timestamp: m.timestamp,
              value: m.networkIn / (1024 * 1024) // Convert to MB
            }))}
            color="rgb(59, 130, 246)"
            unit="MB"
            icon={<Network className="w-5 h-5" />}
          />
          
          <MetricsChart
            title="Network Out"
            data={machineMetrics.metrics.map(m => ({
              timestamp: m.timestamp,
              value: m.networkOut / (1024 * 1024) // Convert to MB
            }))}
            color="rgb(139, 92, 246)"
            unit="MB"
            icon={<Network className="w-5 h-5" />}
          />
        </div>

        {/* Summary Statistics */}
        <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 p-6">
          <h3 className="text-xl font-semibold text-white mb-4">Summary Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-400">{machineMetrics.summary.avgCpuUsage.toFixed(1)}%</p>
              <p className="text-sm text-slate-300">Avg CPU Usage</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-400">{machineMetrics.summary.avgMemoryUsage.toFixed(1)}%</p>
              <p className="text-sm text-slate-300">Avg Memory Usage</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-400">{machineMetrics.summary.avgDiskUsage.toFixed(1)}%</p>
              <p className="text-sm text-slate-300">Avg Disk Usage</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-400">{machineMetrics.summary.maxLoadAverage.toFixed(2)}</p>
              <p className="text-sm text-slate-300">Max Load Average</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-400">{formatUptime(machineMetrics.summary.totalUptime)}</p>
              <p className="text-sm text-slate-300">Total Uptime</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemMetrics;