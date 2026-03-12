import React, { RefObject } from 'react';
import { Video, StopCircle } from 'lucide-react';
import { Button, Card } from '../../../components/UI';
import { Action, ActionChallenge, SessionState } from '../types';
import { useTheme } from '../../../App';

interface RecordingViewProps {
  videoRef: RefObject<HTMLVideoElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  sessionState: SessionState;
  countdown: number;
  recordingTime: number;
  currentAction: Action | null;
  progress: number;
  challenge: ActionChallenge | null;
  onStop: () => void;
  inline?: boolean;
}

export const RecordingView: React.FC<RecordingViewProps> = ({
  videoRef,
  canvasRef,
  sessionState,
  countdown,
  recordingTime,
  currentAction,
  progress,
  challenge,
  onStop,
  inline
}) => {
  const { t, lang } = useTheme();
  const isRecording = sessionState === 'recording';

  const [videoAspectRatio, setVideoAspectRatio] = React.useState<number>(4/3);
  
  // Update aspect ratio when video metadata loads
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const { videoWidth, videoHeight } = videoRef.current;
      if (videoWidth && videoHeight) {
        setVideoAspectRatio(videoWidth / videoHeight);
      }
    }
  };

  // Calculate mask style based on aspect ratio
  // Use a fixed aspect ratio for the mask that matches the border
  const maskStyle = {
    maskImage: 'radial-gradient(ellipse 60% 70% at center, transparent 38%, black 100%)',
    WebkitMaskImage: 'radial-gradient(ellipse 60% 70% at center, transparent 38%, black 100%)'
  };

  const VideoContent = (
        <div className="relative w-full h-0 pb-[133.33%] md:pb-[75%] bg-slate-900">
          {/* Video Element - Cover mode for mobile portrait */}
          <div className="absolute inset-0">
             <video
               ref={videoRef}
               autoPlay
               playsInline
               muted
               onLoadedMetadata={handleLoadedMetadata}
               className={`w-full h-full object-cover transform scale-x-[-1] ${isRecording ? 'opacity-100' : 'opacity-80'}`}
             />
          </div>
          
          {/* Canvas for overlay effects */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none transform scale-x-[-1]"
          />
          
          {/* Face frame guide (Always show during start and recording) */}
          {(sessionState === 'starting' || isRecording) && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              {/* Dark overlay with cutout */}
              <div className="absolute inset-0 bg-black/40" style={maskStyle} />
              
              {/* Dashed border - Responsive size with proper aspect ratio */}
              {/* 
                  Using a container that maintains 3:4 aspect ratio regardless of parent.
                  - Mobile: Width 60% of screen width
                  - Desktop: Height 70% of container height (to fit in 4:3 box)
              */}
              <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] ${inline ? 'md:w-auto md:h-[65%]' : 'md:w-auto md:h-[70%]'} aspect-[3/4] border-4 border-dashed border-white/70 rounded-[50%] shadow-[0_0_20px_rgba(0,0,0,0.5)] z-10 box-border`}>
                {/* Arrow Indicators based on action */}
                {isRecording && currentAction && (
                  <>
                    {/* Nod: Up/Down arrows */}
                    {currentAction.id === 'nod' && (
                      <>
                        <div className="absolute -top-12 left-0 right-0 flex justify-center animate-bounce">
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
                        </div>
                        <div className="absolute -bottom-12 left-0 right-0 flex justify-center animate-bounce">
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>
                        </div>
                      </>
                    )}

                    {/* Nod Up: Up arrow only */}
                    {currentAction.id === 'nod_up' && (
                      <div className="absolute -top-12 left-0 right-0 flex justify-center animate-bounce">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
                      </div>
                    )}

                    {/* Nod Down: Down arrow only */}
                    {currentAction.id === 'nod_down' && (
                      <div className="absolute -bottom-12 left-0 right-0 flex justify-center animate-bounce">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>
                      </div>
                    )}
                    
                    {/* Shake: Left/Right arrows */}
                    {(currentAction.id === 'shake_head' || currentAction.id === 'turn_left' || currentAction.id === 'turn_right') && (
                      <>
                        {(currentAction.id === 'shake_head' || currentAction.id === 'turn_left') && (
                          <div className="absolute top-1/2 -left-10 -translate-y-1/2 animate-pulse">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
                          </div>
                        )}
                        {(currentAction.id === 'shake_head' || currentAction.id === 'turn_right') && (
                          <div className="absolute top-1/2 -right-10 -translate-y-1/2 animate-pulse">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
                          </div>
                        )}
                      </>
                    )}
                {/* Blink: Eye icon pulse - Dual Eyes */}
                    {currentAction.id === 'blink' && (
                      <div className="absolute top-[30%] left-0 right-0 flex justify-center gap-8 animate-pulse">
                         <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                         <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                      </div>
                    )}

                    {/* Mouth: Circle icon */}
                    {currentAction.id === 'mouth_open' && (
                      <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse">
                         <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/></svg>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
          
          {/* Countdown Overlay (Countdown phase only) */}
          {sessionState === 'counting-down' && countdown > 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-30">
              {/* Scaled countdown based on frame size */}
              <div 
                key={countdown}
                className={`font-black text-white animate-ping drop-shadow-2xl ${inline ? 'text-7xl' : 'text-9xl'}`}
              >
                {countdown}
              </div>
            </div>
          )}

          {/* Permission Request Overlay */}
          {sessionState === 'permission-request' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-40 p-6 text-center">
              <div className="animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary-500/50">
                  <Video className="text-primary-500 animate-pulse" size={32} />
                </div>
                <h3 className="text-white text-xl font-bold mb-2">Requesting Camera</h3>
                <p className="text-slate-300 max-w-xs mx-auto">
                  Please click "Allow" in your browser's permission prompt to start.
                </p>
                {/* Arrow hint for browser prompt location */}
                <div className="absolute top-4 left-4 md:top-8 md:left-8 animate-bounce hidden md:block">
                   <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
                </div>
              </div>
            </div>
          )}

          {/* Camera Ready / Prep Overlay */}
          {sessionState === 'camera-ready' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-30">
              <div className="bg-slate-900/80 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 shadow-2xl animate-pulse">
                <span className="text-white font-bold text-lg flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                  Preparing... Get Ready
                </span>
              </div>
            </div>
          )}
          
          {/* Current Action Display (Top Guidance Overlay) */}
          {isRecording && currentAction && (
            <div className="absolute inset-x-0 top-8 md:top-8 top-16 flex flex-col items-center justify-start pointer-events-none z-50">
              <div className="bg-slate-900/70 backdrop-blur-sm px-6 py-3 md:px-8 md:py-4 rounded-full flex flex-col items-center border border-white/10 shadow-lg max-w-[90%]">
                <span className="text-xl md:text-2xl font-bold text-white tracking-wide text-shadow-lg text-center whitespace-nowrap">
                  {currentAction.id === 'face_camera' 
                    ? (t.liveness.ui.face_camera || 'Please face the camera')
                    : `${t.liveness.ui.please_prefix || 'Please '}${t.liveness.actions[currentAction.id] || currentAction.label}`
                  }
                </span>
              </div>
            </div>
          )}
          
          {/* Progress Bar (Bottom) */}
          {isRecording && challenge && (
            <div className="absolute bottom-0 left-0 right-0 h-2 bg-slate-800">
              {/* Total Progress */}
              <div 
                className="h-full bg-primary-500 transition-all duration-300 ease-linear"
                style={{ width: `${progress}%` }}
              />
              
              {/* Action Segments Indicators */}
              <div className="absolute top-0 left-0 right-0 h-full flex pointer-events-none">
                {/* Use a key that includes length to force re-render when actions change */}
                {challenge.actions.map((_, idx) => (
                  <div 
                    key={`segment-${challenge.actions.length}-${idx}`}
                    className="h-full border-r border-slate-900/50"
                    style={{ width: `${100 / challenge.actions.length}%` }}
                  />
                ))}
              </div>
            </div>
          )}
          
          {/* Uploading/Verifying States */}
          {(sessionState === 'uploading' || sessionState === 'verifying') && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-white text-lg">
                  {sessionState === 'uploading' 
                    ? t.liveness.status.uploading 
                    : t.liveness.status.verifying}
                </p>
              </div>
            </div>
          )}
        </div>
  );

  return (
    <div className="space-y-6">
      {/* Container: On mobile, this should take full height or adapt better */}
      {/* Max width constrained for larger screens, but full width on mobile */}
      {inline ? (
        <div className="relative overflow-hidden mb-6 w-full mx-auto border-4 border-white shadow-xl bg-slate-900 rounded-xl max-w-xl">
          {VideoContent}
        </div>
      ) : (
        <Card className="relative overflow-hidden mb-6 w-full mx-auto border-4 border-white shadow-xl">
          {VideoContent}
        </Card>
      )}

      {/* Action Buttons (Removed Stop button for auto-flow) */}
      <div className="flex flex-col items-center gap-2 text-sm text-slate-500">
        {isRecording && (
          <p>{t.liveness.status.keep_face}</p>
        )}
      </div>
    </div>
  );
};
