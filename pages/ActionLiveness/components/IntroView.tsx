import React from 'react';
import { Play, UserCheck, Smartphone, Sun, Video, Clock } from 'lucide-react';
import { Button, Card, Badge } from '../../../components/UI';
import { useI18n } from '../../../I18nContext';
import { ACTIONS } from '../types';

interface IntroViewProps {
  onStart: () => void;
  onMobileDemo?: () => void;
  isLoading?: boolean;
}

export const IntroView: React.FC<IntroViewProps & { inline?: boolean; themeColor?: string }> = ({ onStart, onMobileDemo, isLoading, inline, themeColor = 'primary' }) => {
  const { t } = useI18n();

  // Helper to get color classes based on theme
  const getIconBgClass = () => {
    // If themeColor is primary, use existing logic (or default)
    if (themeColor === 'primary') return 'bg-primary-100 dark:bg-primary-900/30';
    // For other colors, we rely on safelisted classes or just standard Tailwind colors
    return `bg-${themeColor}-100 dark:bg-${themeColor}-900/30`;
  };

  const getIconTextClass = () => {
    if (themeColor === 'primary') return 'text-primary-600';
    return `text-${themeColor}-600`;
  };
  
  const iconBgClass = getIconBgClass();
  const iconTextClass = getIconTextClass();

  const Content = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
      <div className="flex items-start gap-4">
        <div className={`${iconBgClass} p-3 rounded-xl shrink-0`}>
          <Smartphone className={iconTextClass} size={24} />
        </div>
        <div>
          <p className="font-semibold text-base mb-1">{t.liveness.instructions.position_face}</p>
          <p className="text-sm text-slate-500 leading-relaxed">{t.liveness.instructions.position_face_desc}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className={`${iconBgClass} p-3 rounded-xl shrink-0`}>
          <Sun className={iconTextClass} size={24} />
        </div>
        <div>
          <p className="font-semibold text-base mb-1">{t.liveness.instructions.good_lighting}</p>
          <p className="text-sm text-slate-500 leading-relaxed">{t.liveness.instructions.good_lighting_desc}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className={`${iconBgClass} p-3 rounded-xl shrink-0`}>
          <Video className={iconTextClass} size={24} />
        </div>
        <div>
          <p className="font-semibold text-base mb-1">{t.liveness.instructions.follow_actions}</p>
          <p className="text-sm text-slate-500 leading-relaxed">{t.liveness.instructions.follow_actions_desc}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className={`${iconBgClass} p-3 rounded-xl shrink-0`}>
          <Clock className={iconTextClass} size={24} />
        </div>
        <div>
          <p className="font-semibold text-base mb-1">{t.liveness.instructions.stay_in_frame}</p>
          <p className="text-sm text-slate-500 leading-relaxed">{t.liveness.instructions.stay_in_frame_desc}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`space-y-6 ${inline ? 'h-full flex flex-col items-center justify-center' : ''}`}>
      {inline ? (
        <div className="w-full flex flex-col items-center justify-center py-10 px-4">
          <h3 className="text-xl font-bold mb-10 flex items-center gap-3">
            <UserCheck className={iconTextClass} size={28} />
            {t.liveness.instructions.instructions}
          </h3>
          <div className="max-w-3xl w-full mb-12">
            {Content}
          </div>
          <Button 
            size="lg" 
            onClick={onStart} 
            className={`px-16 py-4 text-lg shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 ${themeColor !== 'primary' ? `bg-${themeColor}-600 hover:bg-${themeColor}-700` : ''}`}
            isLoading={isLoading}
          >
            <Play size={24} className="mr-3" />
            {t.liveness.ui.start}
          </Button>

          {onMobileDemo && (
            <button 
              onClick={onMobileDemo}
              className={`mt-6 text-sm font-medium flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${themeColor === 'primary' ? 'text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : `text-slate-500 hover:text-${themeColor}-600 hover:bg-${themeColor}-50 dark:hover:bg-${themeColor}-900/20`}`}
            >
              <Smartphone size={16} />
              {t.liveness.mobile_demo.button}
            </button>
          )}
        </div>
      ) : (
        <>
          <Card className="p-6">
            <div className="flex justify-between items-start mb-4">
               <h3 className="text-lg font-semibold flex items-center gap-2">
                 <UserCheck className="text-primary-500" />
                 {t.liveness.instructions.instructions}
               </h3>
            </div>
            {Content}
          </Card>
          
          <div className="flex flex-col items-center">
            <Button size="lg" onClick={onStart} className="px-8" isLoading={isLoading}>
              <Play size={20} className="mr-2" />
              {t.liveness.ui.start}
            </Button>
            {onMobileDemo && (
              <button 
                onClick={onMobileDemo}
                className={`mt-4 text-sm font-medium flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${themeColor === 'primary' ? 'text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : `text-slate-500 hover:text-${themeColor}-600 hover:bg-${themeColor}-50 dark:hover:bg-${themeColor}-900/20`}`}
              >
                <Smartphone size={16} />
                {t.liveness.mobile_demo.button}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
