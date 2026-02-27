'use client';

import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

export function ToastContainer() {
  const { toastQueue, removeToast } = useStore();

  // Auto-dismiss toasts
  useEffect(() => {
    toastQueue.forEach((toast) => {
      if (toast.type !== 'error') {
        const timer = setTimeout(() => {
          removeToast(toast.id);
        }, toast.duration || 3000);
        return () => clearTimeout(timer);
      }
    });
  }, [toastQueue, removeToast]);

  if (toastQueue.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={18} className="text-green-500" />;
      case 'error':
        return <AlertCircle size={18} className="text-red-500" />;
      case 'warning':
        return <AlertTriangle size={18} className="text-yellow-500" />;
      default:
        return <Info size={18} className="text-blue-500" />;
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toastQueue.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[300px] max-w-[400px]',
            'bg-gray-800 border border-gray-700 animate-slide-in'
          )}
        >
          {getIcon(toast.type)}
          <span className="flex-1 text-sm text-white">{toast.message}</span>
          <button
            className="text-gray-400 hover:text-white transition-colors"
            onClick={() => removeToast(toast.id)}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
