import React, { useState } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  UserCheck, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';
import { Button, Card, Badge } from '../../../components/UI';
import { useI18n } from '../../../I18nContext';
import { VerificationResult, ActionDetail } from '../types';

interface ResultViewProps {
  result: VerificationResult;
  onRetry: () => void;
  inline?: boolean;
  platform?: 'web' | 'h5'; // Explicit platform control
}

export const ResultView: React.FC<ResultViewProps> = ({ 
  result, 
  onRetry, 
  inline, 
  platform = 'web' 
}) => {
  const { t } = useI18n();
  const [showDetails, setShowDetails] = useState(false);

  // Helper to determine success state
  // New Logic: is_liveness 1 = pass, 0 = fail.
  // We also check status === 'succeeded' to ensure the request itself worked.
  const isSuccess = result.status === 'succeeded' && result.details?.is_liveness === 1;
  
  // Extract details safely
  const details = result.details;
  const actions = details?.action_verify?.action_details || [];
  const score = details?.liveness_confidence || 0;
  
  // Format percentage
  const toPercent = (val: number) => `${(val * 100).toFixed(1)}%`;

  // --- Components ---

  const StatusHeader = () => (
    <div className="text-center mb-6">
      <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4 shadow-lg ${
        isSuccess 
          ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' 
          : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
      }`}>
        {isSuccess ? <CheckCircle size={40} strokeWidth={2.5} /> : <XCircle size={40} strokeWidth={2.5} />}
      </div>
      
      <h2 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">
        {isSuccess ? t.liveness.status.success : t.liveness.status.failed}
      </h2>
      
      {result.message && (
        <p className="text-slate-500 dark:text-slate-400 text-base max-w-md mx-auto">
          {result.message}
        </p>
      )}
    </div>
  );

  const ScoreCard = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
      <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-1 text-xs font-medium">
          <ShieldCheck size={14} />
          <span>Liveness Score</span>
        </div>
        <div className={`text-xl font-bold ${
          score > 0.8 ? 'text-green-600 dark:text-green-400' : 'text-amber-500'
        }`}>
          {toPercent(score)}
        </div>
      </div>
      
      {details?.face_info && (
        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-1 text-xs font-medium">
            <UserCheck size={14} />
            <span>Face Quality</span>
          </div>
          <div className="text-xl font-bold text-slate-700 dark:text-slate-200">
            {toPercent(details.face_info.quality_score)}
          </div>
        </div>
      )}
    </div>
  );

  const ActionItem = ({ action }: { action: ActionDetail }) => (
    <div className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 mb-2">
      <div className="flex items-center gap-3">
        {action.passed 
          ? <CheckCircle size={16} className="text-green-500" /> 
          : <XCircle size={16} className="text-red-500" />
        }
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200 capitalize">
          {action.action.replace('_', ' ')}
        </span>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="h-1.5 w-12 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden hidden sm:block">
          <div 
            className={`h-full rounded-full ${action.passed ? 'bg-green-500' : 'bg-red-500'}`} 
            style={{ width: `${action.confidence * 100}%` }}
          />
        </div>
        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
          {toPercent(action.confidence)}
        </span>
      </div>
    </div>
  );

  const DetailedBreakdown = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <ScoreCard />
      
      {actions.length > 0 && (
        <div>
          <h3 className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Activity size={12} />
            Action Analysis
          </h3>
          <div className="space-y-1">
            {actions.map((action, idx) => (
              <ActionItem key={idx} action={action} />
            ))}
          </div>
        </div>
      )}

      {!isSuccess && result.reason_codes && result.reason_codes.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-900/30">
          <div className="flex items-start gap-2">
            <AlertCircle className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" size={14} />
            <div>
              <p className="font-semibold text-xs text-red-800 dark:text-red-300 mb-0.5">
                {t.liveness.status.reason_codes}
              </p>
              <ul className="list-disc list-inside text-[11px] text-red-700 dark:text-red-400/80">
                {result.reason_codes.map((code, idx) => (
                  <li key={idx}>{code}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // --- Layouts ---

  if (platform === 'h5') {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center px-4 py-8 animate-in fade-in zoom-in duration-300">
        <StatusHeader />
        
        {/* H5: Collapsible Details */}
        {details && (
          <div className="mb-8">
            <button 
              onClick={() => setShowDetails(!showDetails)}
              className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors py-2"
            >
              {showDetails ? (
                <>Hide Details <ChevronUp size={16} /></>
              ) : (
                <>View Details <ChevronDown size={16} /></>
              )}
            </button>
            
            {showDetails && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <DetailedBreakdown />
              </div>
            )}
          </div>
        )}

        <Button onClick={onRetry} size="lg" className="w-full shadow-lg shadow-primary-500/20">
          <RotateCcw size={20} className="mr-2" />
          {t.liveness.ui.try_again}
        </Button>
      </div>
    );
  }

  // Web Layout (Default)
  const Content = (
    <div className="max-w-2xl mx-auto">
      <StatusHeader />
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 md:p-8">
        <DetailedBreakdown />
        
        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 flex justify-center">
          <Button onClick={onRetry} size="lg" className="min-w-[200px]">
            <RotateCcw size={20} className="mr-2" />
            {t.liveness.ui.try_again}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full animate-in fade-in zoom-in duration-300 p-4">
      {inline ? Content : <div className="container mx-auto">{Content}</div>}
    </div>
  );
};
