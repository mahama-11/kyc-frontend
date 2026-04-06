import React, { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { X, Smartphone, Copy, Check, Wifi } from 'lucide-react';
import { Button } from '../../../components/UI';
import { useI18n } from '../../../I18nContext';
import { CONFIG } from '../../../services/config';

interface MobileDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  token?: string;
  featureId?: string; // Optional feature ID to point to (defaults to action-liveness)
  countryCode?: string;
}

export const MobileDemoModal: React.FC<MobileDemoModalProps> = ({ isOpen, onClose, token, featureId = 'action_liveness', countryCode = 'global' }) => {
  const { t } = useI18n();
  const [demoUrl, setDemoUrl] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Animation states
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      const timer = setTimeout(() => setShouldRender(false), 200); // match transition duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      // Construct the demo URL
      const hostname = window.location.hostname;
      const port = window.location.port;
      const protocol = window.location.protocol;
      
      const baseUrl = `${protocol}//${hostname}${port ? `:${port}` : ''}`;
      
      // Construct URL with embed params
      let url = '';
      if (featureId === 'action_liveness') {
        url = `${baseUrl}/#/action-liveness?embed=true`;
      } else {
        url = `${baseUrl}/#/playground/${featureId}?embed=true&country=${countryCode}`;
      }
      
      // If a custom token is provided (like STS token from Playground), append it
      if (token) {
        url += `&embed_token=${encodeURIComponent(token)}`;
      }
      
      setDemoUrl(url);
    }
  }, [isOpen, featureId, token, countryCode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(demoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!shouldRender) return null;

  // Resolve feature name safely
  let featureName = featureId;
  try {
    // If t.products.items is defined and has the key
    if (t.products?.items?.[featureId]) {
      featureName = t.products.items[featureId];
    }
  } catch (e) {
    // ignore
  }

  // Handle fallback replacement for non-English/Chinese if needed
  const descText = t.liveness.mobile_demo.description.replace('{feature}', featureName).replace('H5 action liveness', featureName).replace('H5 动作活体', featureName);

  return (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <div className={`bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden relative transition-all duration-200 transform ${visible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}>
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Smartphone size={32} />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            {t.liveness.mobile_demo.title}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            {descText}
          </p>

          <div className="bg-white p-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 inline-block mb-8 shadow-sm">
            <QRCode 
              value={demoUrl} 
              size={200}
              level="M"
              className="dark:opacity-90"
            />
          </div>

          {/* Network Warning */}
          {window.location.hostname === 'localhost' && (
            <div className="flex items-start gap-3 text-left bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg mb-6 text-sm text-amber-700 dark:text-amber-400">
              <Wifi size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold mb-1">{t.liveness.mobile_demo.localhost_title}</p>
                <p>{t.liveness.mobile_demo.localhost_desc}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex-1 text-xs font-mono text-slate-500 dark:text-slate-400 truncate text-left">
              {demoUrl}
            </div>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={handleCopy}
              className={copied ? 'text-green-600' : ''}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </Button>
          </div>
        </div>
        
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 text-center border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {t.liveness.mobile_demo.network_hint}
          </p>
        </div>
      </div>
    </div>
  );
};
