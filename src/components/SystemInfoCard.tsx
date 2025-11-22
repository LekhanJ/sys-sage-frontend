import React from 'react';

interface SystemInfoCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
}

const SystemInfoCard: React.FC<SystemInfoCardProps> = ({ title, value, subtitle, icon, color }) => {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 p-6 hover:bg-white/15 transition-all duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className="p-2 rounded-lg bg-white/10">
          <div className={color}>{icon}</div>
        </div>
      </div>
      
      <div>
        <p className="text-sm text-slate-300 mb-1">{title}</p>
        <p className={`text-2xl font-bold ${color} mb-1`}>{value}</p>
        {subtitle && (
          <p className="text-xs text-slate-400">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

export default SystemInfoCard;