import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, AlertCircle } from 'lucide-react';
import { Button } from '../../components/UI';
import { useTheme } from '../../App';
import { ApiClient } from '../../lib/api';
import { CONFIG } from '../../services/config';
import { authService } from '../../services/auth';
import { useAuth } from '../../AuthContext';
import { keyService } from '../../services/keys';
import { 
  ActionChallenge, 
  VerificationResult, 
  SessionState, 
  ACTIONS, 
  PREP_DURATION_SEC,
  DEFAULT_ACTION_CONFIG
} from './types';
import { StepIndicator } from './components/StepIndicator';
import { IntroView } from './components/IntroView';
import { RecordingView } from './components/RecordingView';
import { ResultView } from './components/ResultView';
import { MobileDemoModal } from './components/MobileDemoModal';

export interface ActionLivenessProps {
  inline?: boolean;
  authToken?: string;
  themeColor?: string;
  autoStart?: boolean; // New prop to skip IntroView and start immediately
}

export const ActionLiveness: React.FC<ActionLivenessProps> = ({ inline = false, authToken, themeColor = 'primary', autoStart = false }) => {
  const { t, lang } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  
  // Unified mode detection: H5/Embed mode triggers streamlined UI
  // Only use 'embed' parameter for simplicity as requested
  const isH5Mode = searchParams.get('embed') === 'true';
  const [showMobileDemo, setShowMobileDemo] = useState(false);

  const sendMessage = (type: string, payload: any = {}) => {
    if (window.parent) {
      window.parent.postMessage({ type, ...payload }, CONFIG.EMBED_TARGET_ORIGIN);
    }
  };
  
  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const wakeLockRef = useRef<any>(null); // Screen Wake Lock
  
  // State
  const [sessionState, setSessionState] = useState<SessionState>('idle');
  const [challenge, setChallenge] = useState<ActionChallenge | null>(null);
  
  // Ref to hold the latest challenge data to avoid closure staleness or render lag
  const challengeRef = useRef<ActionChallenge | null>(null);
  
  const [currentActionIndex, setCurrentActionIndex] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [recordingTime, setRecordingTime] = useState(0);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string>(authToken || '');
  
  const [smoothProgress, setSmoothProgress] = useState(0);
  
  const isRecording = sessionState === 'recording';
  const isCompleted = sessionState === 'completed';
  
  // Update token when prop changes
  useEffect(() => {
    if (authToken) {
      setToken(authToken);
    }
  }, [authToken]);

  // Get API token
  useEffect(() => {
    // If token provided via props, don't fetch
    if (authToken) return;

    const fetchToken = async () => {
      // 1. Try to get token from URL params (Embedded mode)
      const embedToken = searchParams.get('embed_token') || searchParams.get('token');
      if (embedToken) {
        setToken(embedToken);
        return;
      }

      // 2. Fallback to user session (Playground mode via STS)
      if (!user) return;
      try {
        const tokenRes = await authService.getSandboxToken('action_liveness');
        if (tokenRes.success && tokenRes.data) {
          setToken(tokenRes.data.token);
        } else {
          console.error('Failed to fetch STS token for ActionLiveness');
        }
      } catch (e) {
        console.error('Failed to fetch STS token:', e);
      }
    };
    fetchToken();
  }, [user, searchParams]);
  
  // Auto-start logic
  useEffect(() => {
    // To prevent infinite loop if session creation fails and resets to idle:
    // Only auto-start once per mount/token change.
    if (autoStart && sessionState === 'idle' && token && !isStartingRef.current && !error) {
      startSession();
    }
  }, [autoStart, sessionState, token, error]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMedia();
      if (timerRef.current) clearInterval(timerRef.current);
      // Release wake lock
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, []);
  
  const stopMedia = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
  };
  
  const isStartingRef = useRef(false);

  const startSession = async () => {
    if (isStartingRef.current || sessionState !== 'idle') return;
    isStartingRef.current = true;
    
    setError(null);
    setResult(null);
    setSessionState('starting');
    
    try {
      // 1. Get challenge from backend FIRST to ensure session is valid
      const client = new ApiClient({ 
        baseUrl: CONFIG.API_BASE_URL, 
        token: token 
      });
      
      const response = await client.post<ActionChallenge>('/kyc/liveness/action/session', {});
      
      if (!response.success || !response.data) {
        throw new Error(response.message || t.liveness.status.session_failed);
      }
      
      const challengeData = response.data;
      setChallenge(challengeData);
      challengeRef.current = challengeData;
      
      // 2. Ask for camera permission explicitly
      setSessionState('permission-request'); // UI: Show "Requesting Permission"
      
      // Request Wake Lock
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        }
      } catch (err) {
        console.warn('Wake Lock not supported or failed:', err);
      }
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: 'user',
              width: { ideal: 640 }, // 640x480 is usually enough for liveness
              height: { ideal: 480 },
              frameRate: { ideal: 30, min: 15 } // Force higher FPS for motion analysis
            },
            audio: false
          });
        streamRef.current = stream;
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
        }
      } catch (e: any) {
          console.error('Camera access failed:', e);
          if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError') {
             throw new Error(t.liveness.ui.camera_permission_denied || 'Camera permission denied. Please enable access in settings.');
          }
          throw e;
      }
      
      // 3. Camera is ready, wait for video element to play before starting countdown
      setSessionState('camera-ready'); // UI: Show video preview, preparing to start
      
      // Give 1s to let user adjust face before starting countdown
      setTimeout(() => {
        setSessionState('counting-down'); // UI: Show 3-2-1
        setCountdown(3);
        sendMessage('liveness:start', { session_id: challengeData.session_id });
        let count = 3;
        timerRef.current = setInterval(() => {
          count--;
          if (count > 0) {
              setCountdown(count);
          } else {
              if (timerRef.current) clearInterval(timerRef.current);
              setCountdown(0);
              
              // Insert 'face_camera' as the first action
              const fullActions = ['face_camera', ...challengeData.actions];
              const updatedChallenge = {
                ...challengeData,
                actions: fullActions
              };
              
              setChallenge(updatedChallenge);
              challengeRef.current = updatedChallenge;
              
              startRecording(updatedChallenge);
          }
        }, 1000);
      }, 1000);
      
    } catch (err: any) {
      console.error(err);
      isStartingRef.current = false;
      
      let errorMessage = err.message || t.liveness.status.session_failed;
      let errorType = 'unknown';

      // Enhance error message for permission denied
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = t.liveness.ui.camera_permission_denied || 'Camera access denied. Please enable camera permissions in your browser settings and refresh.';
        errorType = 'permission';
      } else if (err.name === 'NotFoundError') {
        errorMessage = 'No camera found. Please connect a camera.';
        errorType = 'device';
      }

      setError(errorMessage);
      setSessionState('idle');
      stopMedia();
      sendMessage('liveness:error', { error: errorMessage, type: errorType });
    }
  };
  
  const startRecording = (challengeData: ActionChallenge) => {
    if (!streamRef.current) return;
    
    // Feature Detection for MimeType (Robustness for Safari/iOS vs Chrome)
    const getSupportedMimeType = () => {
      const types = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
        'video/mp4' // Safari 14.1+ supports this
      ];
      for (const type of types) {
        if (MediaRecorder.isTypeSupported(type)) {
          return type;
        }
      }
      return undefined; // Let browser use default
    };

    const mimeType = getSupportedMimeType();
    console.log("Using mimeType:", mimeType);

    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: mimeType,
      videoBitsPerSecond: 2500000 // Limit bitrate to ~2.5Mbps to control file size
    });
    mediaRecorderRef.current = mediaRecorder;
    
    const chunks: Blob[] = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    
    mediaRecorder.onstop = () => {
      // Determine blob type from recorder or fallback
      const blobType = mimeType || 'video/webm';
      const videoBlob = new Blob(chunks, { type: blobType });
      handleUpload(videoBlob, challengeData);
    };
    
    mediaRecorder.start(1000); // Slice every 1s (safer for memory)
    setSessionState('recording');
    isStartingRef.current = false;
    setRecordingTime(0);
    setSmoothProgress(0); 
    setCurrentActionIndex(0); // Ensure we start at index 0 (face_camera)
    
    // Recording timer
    // Update progress every 100ms for smooth animation
    const updateInterval = 100; // ms
    
    // Calculate total duration based on specific action durations
    // Use passed challengeData to ensure we use the fresh list with 'face_camera'
    let totalDuration = 0;
    // Map to store cumulative start time for each action
    const actionTimelines: {id: string, start: number, end: number, index: number}[] = [];
    
    challengeData.actions.forEach((actionId, idx) => {
      const durationSec = DEFAULT_ACTION_CONFIG[actionId] || 2;
      const durationMs = durationSec * 1000;
      actionTimelines.push({
        id: actionId,
        start: totalDuration,
        end: totalDuration + durationMs,
        index: idx
      });
      totalDuration += durationMs;
    });
    
    let elapsedTime = 0;
    
    // Explicitly update UI for t=0 immediately
    setRecordingTime(0);
    setSmoothProgress(0);
    setCurrentActionIndex(0);
    
    timerRef.current = setInterval(() => {
      elapsedTime += updateInterval;
      
      // Update recording time for display (seconds)
      const currentSeconds = Math.floor(elapsedTime / 1000);
      setRecordingTime(currentSeconds);
      
      // Calculate smooth progress
      const progressPercent = Math.min((elapsedTime / totalDuration) * 100, 100);
      setSmoothProgress(progressPercent);
      
      // Update action index based on precise timeline
      // Find the action that covers the current elapsedTime
      const activeAction = actionTimelines.find(t => elapsedTime >= t.start && elapsedTime < t.end);
      
      if (activeAction) {
        // Only update state if changed to avoid re-renders
        setCurrentActionIndex(prev => prev !== activeAction.index ? activeAction.index : prev);
      } else if (elapsedTime >= totalDuration) {
        // If finished, stick to last
        setCurrentActionIndex(challengeData.actions.length - 1);
      }
      
      if (elapsedTime >= totalDuration) {
        stopRecording();
      }
    }, updateInterval);
  };
  
  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleUpload = async (videoBlob: Blob, challengeData: ActionChallenge) => {
    setSessionState('uploading');
    
    try {
      const client = new ApiClient({ 
        baseUrl: CONFIG.API_BASE_URL, 
        token: token 
      });
      
      const formData = new FormData();
      // Detect extension based on blob type (Robustness for Safari upload)
      let ext = 'webm';
      if (videoBlob.type.includes('mp4')) {
        ext = 'mp4';
      } else if (videoBlob.type.includes('webm')) {
        ext = 'webm';
      }
      
      formData.append('video', videoBlob, `action-liveness.${ext}`);
      formData.append('session_id', challengeData.session_id);
      formData.append('upload_id', challengeData.upload_id);
      formData.append('trace_id', challengeData.trace_id);
      formData.append('actions', JSON.stringify(challengeData.actions));
      
      // Use ApiClient to handle auth and errors consistently
      // ApiClient postFormData handles response parsing and standard error structure
      const uploadRes = await client.postFormData<{ success: boolean }>(
        '/kyc/liveness/action/upload', 
        formData
      );
      
      if (!uploadRes.success) {
        // Handle specific error codes if needed, e.g. 401/403 are handled by ApiClient interceptors
        // But for business logic errors, we throw here
        throw new Error(uploadRes.error || uploadRes.message || t.liveness.status.upload_failed);
      }
      
      // Start verification polling
      sendMessage('liveness:uploaded', { 
        session_id: challengeData.session_id, 
        upload_id: challengeData.upload_id 
      });
      startVerification(challengeData);
      
    } catch (err: any) {
      const errorMessage = err.message || t.liveness.status.upload_failed;
      setError(errorMessage);
      setSessionState('idle');
      stopMedia();
      sendMessage('liveness:error', { error: errorMessage });
      
      // Auto-retry hint could be added here
    }
  };
  
  const startVerification = async (challengeData: ActionChallenge) => {
    setSessionState('verifying');
    sendMessage('liveness:status', { status: 'verifying', session_id: challengeData.session_id });
    
    try {
      const client = new ApiClient({ 
        baseUrl: CONFIG.API_BASE_URL, 
        token: token 
      });
      
      // Poll for result
      let attempts = 0;
      // Since backend uses long polling (up to 10s wait), we can reduce frontend polling frequency and increase timeout
      // Frontend timeout: 30 attempts * 1s delay + backend wait time per call
      const maxAttempts = 30; 
      
      const poll = async (): Promise<VerificationResult> => {
        try {
            const response = await client.post<VerificationResult>(
              '/kyc/liveness/action/verify',
              { session_id: challengeData.session_id }
            );
            
            if (response.success && response.data) {
              const res = response.data;
              // Check for terminal status
              if (res.status === 'succeeded' || res.status === 'failed') {
                return res;
              }
            }
        } catch (e) {
            // Ignore network errors during polling (e.g. timeout) and retry
            console.warn("Polling error (will retry):", e);
        }
        
        attempts++;
        if (attempts >= maxAttempts) {
          throw new Error('Verification timeout');
        }
        
        // Wait a bit before next poll to avoid tight loop if backend returns immediately without waiting
        // With long polling, backend holds connection. If it returns fast (e.g. redis not ready?), we wait 1s.
        await new Promise(r => setTimeout(r, 1000));
        return poll();
      };
      
      const result = await poll();
      setResult(result);
      setSessionState('completed');
      sendMessage('liveness:done', { result });
      
    } catch (err: any) {
      const errorMessage = err.message || 'Verification failed';
      setError(errorMessage);
      setSessionState('idle');
      sendMessage('liveness:error', { error: errorMessage });
    } finally {
      stopMedia();
    }
  };
  
  const reset = () => {
    setSessionState('idle');
    setChallenge(null);
    setCurrentActionIndex(0);
    setCountdown(3);
    setRecordingTime(0);
    setResult(null);
    setError(null);
    isStartingRef.current = false;
  };
  
  const getCurrentAction = () => {
    // Prefer using ref for latest data during rapid updates
    const activeChallenge = challengeRef.current || challenge;
    if (!activeChallenge || !activeChallenge.actions || currentActionIndex >= activeChallenge.actions.length) return null;
    const actionId = activeChallenge.actions[currentActionIndex];
    return ACTIONS.find(a => a.id === actionId) || ACTIONS[0];
  };
  
  const currentAction = getCurrentAction();
  // Use smoothProgress state instead of step-based calculation
  const progress = smoothProgress;
  
  return (
    <div className={`${inline ? 'w-full h-full bg-transparent flex flex-col' : 'min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col justify-center'} ${inline ? '' : 'py-8'}`}>
      <div className={`${inline ? 'w-full flex-grow flex flex-col justify-center' : 'max-w-4xl mx-auto px-4 w-full'}`}>
        {/* Header - Hidden in embed/h5 mode */}
        {!isH5Mode && !inline && (
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" onClick={() => navigate('/playground')}>
            <ChevronLeft size={16} className="mr-1" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t.liveness.title}
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              {t.liveness.subtitle}
            </p>
          </div>
        </div>
        )}
        
        <MobileDemoModal 
          isOpen={showMobileDemo} 
          onClose={() => setShowMobileDemo(false)} 
          token={token} 
        />
        
        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3 text-red-600 dark:text-red-400 animate-in slide-in-from-top-2">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">{t.liveness.status.error}</p>
              <p className="text-sm mt-1">{error}</p>
              {sessionState === 'idle' && (
                <button 
                  onClick={reset}
                  className="mt-2 text-sm font-semibold underline hover:text-red-700"
                >
                  {t.liveness.status.retry}
                </button>
              )}
            </div>
          </div>
        )}
        
        {/* Main Content */}
        {sessionState === 'idle' && !autoStart && (
          <IntroView 
            onStart={startSession} 
            inline={inline} 
            themeColor={themeColor} 
            onMobileDemo={() => setShowMobileDemo(true)}
          />
        )}
        
        {(sessionState === 'starting' || sessionState === 'permission-request' || sessionState === 'camera-ready' || sessionState === 'counting-down' || sessionState === 'recording' || sessionState === 'uploading' || sessionState === 'verifying') && (
          <RecordingView
            videoRef={videoRef}
            canvasRef={canvasRef}
            sessionState={sessionState}
            countdown={countdown}
            recordingTime={recordingTime}
            currentAction={currentAction}
            progress={progress}
            // Pass ref current to ensure child gets latest data even if state lag
            challenge={challengeRef.current || challenge}
            onStop={stopRecording}
            inline={inline}
          />
        )}
        
        {sessionState === 'completed' && result && (
          <ResultView 
            result={result} 
            onRetry={reset} 
            inline={inline} 
            platform={isH5Mode ? 'h5' : 'web'}
          />
        )}
      </div>
    </div>
  );
};


