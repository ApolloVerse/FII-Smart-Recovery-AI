import React from 'react';
import { Bell, Info, AlertTriangle, CheckCircle, X } from 'lucide-react';
import type { Alert } from '../services/AlertService';
import { cn } from '../utils/cn';

interface AlertCenterProps {
  alerts: Alert[];
}

export const AlertCenter: React.FC<AlertCenterProps> = ({ alerts }) => {
  if (alerts.length === 0) return null;

  return (
    <div className="mb-6 space-y-2">
      {alerts.map((alert) => (
        <div 
          key={alert.id}
          className={cn(
            "flex items-center justify-between p-4 rounded-xl border animate-in fade-in slide-in-from-top-2",
            alert.type === 'success' && "bg-green-50 border-green-100 text-green-800",
            alert.type === 'warning' && "bg-yellow-50 border-yellow-100 text-yellow-800",
            alert.type === 'info' && "bg-blue-50 border-blue-100 text-blue-800"
          )}
        >
          <div className="flex items-center gap-3">
            {alert.type === 'success' && <CheckCircle size={20} />}
            {alert.type === 'warning' && <AlertTriangle size={20} />}
            {alert.type === 'info' && <Bell size={20} />}
            <span className="text-sm font-medium">{alert.message}</span>
          </div>
          <button className="text-current opacity-50 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};
