import React from 'react';
import { CheckCircle } from 'lucide-react';
import { useI18n } from '../../../I18nContext';
import { ACTIONS } from '../types';

interface StepIndicatorProps {
  actionIds: string[];
  currentIndex: number;
  isRecording: boolean;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ 
  actionIds, 
  currentIndex,
  isRecording 
}) => {
  const { t } = useI18n();

  if (!actionIds || actionIds.length === 0) return null;

  return (
    <div className="mt-8">
      <h4 className="text-sm font-medium text-slate-500 mb-3">
        {t.liveness.ui.action_sequence}
      </h4>
      <div className="flex flex-wrap gap-2">
        {actionIds.map((actionId, idx) => {
          const action = ACTIONS.find(a => a.id === actionId);
          if (!action) return null;
          
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          
          return (
            <div 
              key={idx}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                isCompleted
                  ? 'bg-green-100 border-green-300 dark:bg-green-900/30 dark:border-green-700' 
                  : isCurrent && isRecording
                  ? 'bg-primary-100 border-primary-300 dark:bg-primary-900/30 dark:border-primary-700 ring-2 ring-primary-500'
                  : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700'
              }`}
            >
              <span>{action.icon}</span>
              <span className="text-sm">
                {t.liveness.actions[action.id] || action.label}
              </span>
              {isCompleted && <CheckCircle size={14} className="text-green-600" />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
