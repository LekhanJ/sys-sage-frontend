import React, { useState } from 'react';
import { X, Server, Plus } from 'lucide-react';
import { apiService } from '../api/api';
import type { AddSystemFormData } from '../api/types';

interface AddSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AddSystemModal: React.FC<AddSystemModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<AddSystemFormData>({
    machineName: '',
    displayName: '',
    description: '',
    operatingSystem: 'linux'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.machineName.trim() || !formData.displayName.trim()) {
      setError('Machine name and display name are required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.addSystem({
        machineName: formData.machineName.trim(),
        displayName: formData.displayName.trim(),
        description: formData.description.trim(),
        operatingSystem: formData.operatingSystem
      });

      if (response.success) {
        // Reset form
        setFormData({
          machineName: '',
          displayName: '',
          description: '',
          operatingSystem: 'linux'
        });
        onSuccess();
      } else {
        setError(response.message || 'Failed to add system');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add system');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setFormData({
        machineName: '',
        displayName: '',
        description: '',
        operatingSystem: 'linux'
      });
      setError(null);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-xl border border-white/20 w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Server className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Add New System</h2>
              <p className="text-sm text-slate-400">Register a new system for monitoring</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="text-slate-400 hover:text-white transition-colors duration-200 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {/* Machine Name */}
            <div>
              <label htmlFor="machineName" className="block text-sm font-medium text-slate-300 mb-2">
                Machine Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                id="machineName"
                name="machineName"
                value={formData.machineName}
                onChange={handleChange}
                placeholder="e.g., server-01, laptop-dev"
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={loading}
                required
              />
              <p className="text-xs text-slate-400 mt-1">Unique identifier for the machine</p>
            </div>

            {/* Display Name */}
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-slate-300 mb-2">
                Display Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                id="displayName"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="e.g., Production Server, Development Laptop"
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={loading}
                required
              />
              <p className="text-xs text-slate-400 mt-1">Friendly name displayed in the dashboard</p>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Optional description of this system..."
                rows={3}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                disabled={loading}
              />
              <p className="text-xs text-slate-400 mt-1">Optional details about this system</p>
            </div>

            {/* Operating System */}
            <div>
              <label htmlFor="operatingSystem" className="block text-sm font-medium text-slate-300 mb-2">
                Operating System
              </label>
              <select
                id="operatingSystem"
                name="operatingSystem"
                value={formData.operatingSystem}
                onChange={handleChange}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={loading}
              >
                <option value="linux">Linux</option>
                <option value="windows">Windows</option>
                <option value="macos">macOS</option>
                <option value="freebsd">FreeBSD</option>
                <option value="other">Other</option>
              </select>
              <p className="text-xs text-slate-400 mt-1">Select the operating system type</p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.machineName.trim() || !formData.displayName.trim()}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors duration-200 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add System</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSystemModal;