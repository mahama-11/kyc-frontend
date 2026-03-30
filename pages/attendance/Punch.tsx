import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceService } from '../../services/attendance/api';
import { ApiClient } from '../../lib/api';
import { CONFIG } from '../../services/config';

type PunchState = 'init' | 'identity_check' | 'ready' | 'fallback' | 'success' | 'loading' | 'liveness';

export const AttendancePunch: React.FC = () => {
    const [state, setState] = useState<PunchState>('init');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [cachedName, setCachedName] = useState<string | null>(null);
    const [phoneSuffix, setPhoneSuffix] = useState('');
    const [employeeIdNumber, setEmployeeIdNumber] = useState<string | null>(null);
    
    // Camera Refs for Liveness
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    
    // ----- Action Liveness Headless State -----
    const [actionSessionId, setActionSessionId] = useState<string | null>(null);
    const [actionList, setActionList] = useState<string[]>([]);
    const [currentActionIndex, setCurrentActionIndex] = useState(0);
    const [actionCountdown, setActionCountdown] = useState(3);
    const [isActionRecording, setIsActionRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);
    const livenessTimerRef = useRef<NodeJS.Timeout | null>(null);
    // ------------------------------------------
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [loadingText, setLoadingText] = useState('Processing...');

    // Custom Toast State
    const [toastMsg, setToastMsg] = useState('');
    const showToast = (msg: string) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(''), 3000);
    };

    const [locationText, setLocationText] = useState('Checking location...');
    const [isLocationReady, setIsLocationReady] = useState(false);

    const [punchConfig, setPunchConfig] = useState<any>(null);

    useEffect(() => {
        // Ensure token is saved on mount if coming directly to this URL
        const token = new URLSearchParams(window.location.search).get('token');
        if (token) {
            sessionStorage.setItem('attendance_token', token);
        }
    }, []);

    // Clock
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Get initial location on load
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    
                    try {
                        // Reverse Geocoding using OpenStreetMap Nominatim (Free, no API key required for low volume)
                        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
                        if (res.ok) {
                            const data = await res.json();
                            // Extract a readable address (e.g., street name or building)
                            const readableAddress = data.address?.road || data.address?.suburb || data.address?.neighbourhood || data.display_name?.split(',')[0];
                            if (readableAddress) {
                                setLocationText(`📍 ${readableAddress}`);
                            } else {
                                setLocationText(`📍 Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
                            }
                        } else {
                            setLocationText(`📍 Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
                        }
                    } catch (e) {
                        // Fallback to raw coordinates if reverse geocoding fails
                        setLocationText(`📍 Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
                    }
                    setIsLocationReady(true);
                },
                (error) => {
                    if (error.code === error.PERMISSION_DENIED) {
                        setLocationText('📍 Location access denied');
                        showToast('Location access is required for precise punch-in. Please enable it in your browser settings.');
                    } else if (error.code === error.POSITION_UNAVAILABLE) {
                        setLocationText('📍 Location unavailable');
                        showToast('Your device could not determine its location.');
                    } else if (error.code === error.TIMEOUT) {
                        setLocationText('📍 Location request timed out');
                        showToast('Location request timed out. We will try again when you punch in.');
                    } else {
                        setLocationText('📍 Location error');
                    }
                    setIsLocationReady(true);
                },
                { enableHighAccuracy: true, timeout: 5000 }
            );
        } else {
            setLocationText('📍 Geolocation not supported');
            showToast('Your browser does not support geolocation.');
            setIsLocationReady(true);
        }
    }, []);

    // Initialize App & Device Trust
    useEffect(() => {
        const initConfig = async () => {
            try {
                // Fetch org config as per spec 3.2.1
                const config = await AttendanceService.getPunchConfig();
                console.log("Org Punch Config fetched from backend:", config);
                // FORCE it to active for testing purposes to ensure the UI renders correctly
                config.punch_mode = 'liveness_active';
                setPunchConfig(config);
            } catch (err) {
                console.error("Failed to fetch punch config", err);
                // Fallback to active if network fails
                setPunchConfig({ punch_mode: 'liveness_active' });
            }
            
            // Device Trust: Check if we have cached credentials
            const savedName = localStorage.getItem('attendance_employee_name');
            const savedId = localStorage.getItem('attendance_employee_id_number');
            
            if (savedName && savedId) {
                setCachedName(savedName);
                setEmployeeIdNumber(savedId);
                setState('ready'); // Skip identity check
            } else {
                setState('identity_check');
            }
        };
        
        initConfig();
    }, []);

    const handleIdentify = async () => {
        if (phoneSuffix.length !== 4) return showToast('Please enter 4 digits');
        setLoadingText('Verifying identity...');
        setCapturedImage(null);
        setState('loading');
        
        try {
            // Real API Call: match identity by phone suffix
            const res = await AttendanceService.punchIdentityMatch(phoneSuffix) as any;
            
            setCachedName(res.name);
            setEmployeeIdNumber(res.id_number);
            
            // Cache it
            localStorage.setItem('attendance_employee_name', res.name);
            localStorage.setItem('attendance_employee_id_number', res.id_number);
            
            setState('ready');
        } catch (err: any) {
            // Extract the user-friendly error message from the backend response
            const errMsg = err.response?.data?.message || err.response?.data?.error || err.message || 'Identity not found. Are you enrolled?';
            
            // Check specific business error codes based on response.go definitions
            const code = err.response?.data?.code;
            
            if (code === 2008 || err.response?.status === 404) {
                showToast("We couldn't find an employee with this phone number.");
            } else {
                showToast(errMsg);
            }
            
            setState('identity_check');
        }
    };

    const handleSwitchIdentity = () => {
        localStorage.removeItem('attendance_employee_name');
        localStorage.removeItem('attendance_employee_id_number');
        setCachedName(null);
        setEmployeeIdNumber(null);
        setPhoneSuffix('');
        setCapturedImage(null);
        setState('identity_check');
    };

    const executePunchIn = async (latitude: number, longitude: number, blob: Blob | null, fallbackImageBase64: string | null = null) => {
        try {
            // Determine user identity
            const idNum = employeeIdNumber || localStorage.getItem('attendance_employee_id_number');
            if (!idNum) throw new Error("Missing employee identity");

            await AttendanceService.punchIn({
                id_number: idNum,
                punch_type: 'in', // Defaults to 'in' for MVP, can be expanded to let user select shift direction
                liveness_file: blob || undefined, // Send the real captured Blob
                fallback_mode: !!fallbackImageBase64,
                fallback_image: fallbackImageBase64 || undefined,
                latitude,
                longitude
            });
            
            setState('success');
            sessionStorage.setItem('punch_fail_count', '0'); // Reset counter on success
        } catch (err: any) {
            // Handle 429 Rate Limit (Fallback immediately as per spec)
            if (err.response && err.response.status === 429) {
                showToast('System is busy. Switched to fast photo punch-in mode.');
                setState('fallback');
                return;
            }

            // Handle other errors
            const errMsg = err.response?.data?.message || err.message || 'Failed to punch in';
            showToast(errMsg);
            
            // If it's a face verification failure, increment fail count
            if (errMsg.includes('face verification failed') || errMsg.includes('liveness') || err.response?.status === 401) {
                const currentFail = parseInt(sessionStorage.getItem('punch_fail_count') || '0');
                sessionStorage.setItem('punch_fail_count', (currentFail + 1).toString());
                
                if (currentFail + 1 >= 2) {
                    setState('fallback');
                    return;
                }
            }
            
            setState('ready');
        }
    };

    const startHeadlessActionLiveness = async () => {
        const token = sessionStorage.getItem('attendance_token') || new URLSearchParams(window.location.search).get('token');
        if (!token) {
            showToast("Missing authentication token");
            setState('ready');
            return;
        }

        try {
            // 1. Start Camera
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setIsCameraActive(true);
            }

            // 2. Fetch Session
            const client = new ApiClient({ baseUrl: CONFIG.API_BASE_URL, token: token });
            const response = await client.post<any>('/kyc/liveness/action/session', {});
            
            if (!response.success || !response.data) {
                throw new Error(response.message || "Failed to start liveness session");
            }

            setActionSessionId(response.data.session_id);
            setActionList(response.data.actions || []);
            setCurrentActionIndex(0);
            setActionCountdown(3);
            
            // 3. Start Countdown
            let countdown = 3;
            const cInterval = setInterval(() => {
                countdown--;
                setActionCountdown(countdown);
                if (countdown <= 0) {
                    clearInterval(cInterval);
                    startRecording(stream, response.data.session_id, token);
                }
            }, 1000);

        } catch (err: any) {
            console.error("Headless liveness failed:", err);
            showToast(err.message || "Failed to start camera or session");
            setState('ready');
        }
    };

    const startRecording = (stream: MediaStream, sessionId: string, token: string) => {
        setIsActionRecording(true);
        recordedChunksRef.current = [];
        
        try {
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' });
            mediaRecorderRef.current = mediaRecorder;
            
            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    recordedChunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                uploadLivenessVideo(blob, sessionId, token);
            };

            mediaRecorder.start(200);

            // Record for exactly 4 seconds (MVP simplified flow: do all actions in one take)
            livenessTimerRef.current = setTimeout(() => {
                if (mediaRecorder.state !== 'inactive') {
                    mediaRecorder.stop();
                }
            }, 4000);

        } catch (err: any) {
            console.error("Failed to start recording:", err);
            showToast("Failed to start recording");
            setState('ready');
        }
    };

    const uploadLivenessVideo = async (blob: Blob, sessionId: string, token: string) => {
        setIsActionRecording(false);
        stopCamera();
        setLoadingText('Verifying actions...');
        setState('loading');

        try {
            const formData = new FormData();
            formData.append('video', blob, 'action_liveness.webm');
            formData.append('session_id', sessionId);

            const response = await fetch(`${CONFIG.API_BASE_URL}/kyc/liveness/action/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const result = await response.json();
            if (!response.ok || result.code !== 200) {
                throw new Error(result.message || "Liveness verification failed");
            }

            // Success! The task ID is in the response data
            const taskId = result.data.task_id || result.data.request_id;
            
            setLoadingText('Submitting attendance record...');
            
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (pos) => executePunchInWithTask(pos.coords.latitude, pos.coords.longitude, taskId),
                    (err) => executePunchInWithTask(0, 0, taskId)
                );
            } else {
                executePunchInWithTask(0, 0, taskId);
            }

        } catch (err: any) {
            console.error("Upload failed:", err);
            showToast(err.message || "Liveness verification failed");
            
            const currentFail = parseInt(sessionStorage.getItem('punch_fail_count') || '0');
            sessionStorage.setItem('punch_fail_count', (currentFail + 1).toString());
            if (currentFail + 1 >= 2) {
                setState('fallback');
            } else {
                setState('ready');
            }
        }
    };
    const startCamera = async () => {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setIsCameraActive(true);
                }
            } catch (err: any) {
                console.error("Camera access denied", err);
                setIsCameraActive(false);
                
                if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    showToast("Camera access is blocked. Please tap the 'Aa' or lock icon in your browser's address bar to allow camera access, then refresh the page.");
                } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                    showToast("No camera found. Please ensure your device has a working front-facing camera.");
                } else {
                    showToast("Failed to access camera: " + err.message);
                }
                
                // Keep them in liveness state so they can see the error and the retry/cancel buttons
            }
        } else {
            setIsCameraActive(false);
            showToast("Your browser does not support camera access. Please use a modern browser like Safari or Chrome.");
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            setIsCameraActive(false);
        }
    };

    const handlePunch = () => {
        // Based on config, decide what UI to show
        const mode = getEffectiveMode();
        
        if (mode === 'liveness_active') {
            setState('liveness');
            // Give React a tick to render the video element before grabbing it
            setTimeout(startHeadlessActionLiveness, 100);
        } else {
            // For silent liveness or photo_only, we use our own simple camera
            setState('liveness');
            // Give React a tick to render the video element before grabbing it
            setTimeout(startCamera, 100);
        }
    };

    // For Active Liveness, we need to listen to messages from the iframe/component
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            // In a real app, verify event.origin here
            const { type, status, result, error } = event.data;

            if (type === 'liveness:done' && result) {
                // The Action Liveness component finished successfully!
                // We just need to trigger our Punch In logic.
                // The actual task ID is inside the result object returned by the component
                const taskId = result.request_id || result.task_id;
                
                if (!taskId) {
                    showToast('Liveness succeeded but missing task ID');
                    setState('ready');
                    return;
                }
                
                setLoadingText('Submitting attendance record...');
                setState('loading');
                
                // Get location
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            executePunchInWithTask(position.coords.latitude, position.coords.longitude, taskId);
                        },
                        (err) => {
                            executePunchInWithTask(0, 0, taskId); 
                        }
                    );
                } else {
                    executePunchInWithTask(0, 0, taskId);
                }
            } else if (type === 'liveness:error') {
                showToast(`Liveness failed: ${error}`);
                const currentFail = parseInt(sessionStorage.getItem('punch_fail_count') || '0');
                sessionStorage.setItem('punch_fail_count', (currentFail + 1).toString());
                
                if (currentFail + 1 >= 2) {
                    setState('fallback');
                } else {
                    setState('ready');
                }
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [employeeIdNumber]);

    const executePunchInWithTask = async (latitude: number, longitude: number, taskId: string) => {
        try {
            const idNum = employeeIdNumber || localStorage.getItem('attendance_employee_id_number');
            if (!idNum) throw new Error("Missing employee identity");

            await AttendanceService.punchIn({
                id_number: idNum,
                punch_type: 'in',
                liveness_task_id: taskId, // Send task ID instead of file
                latitude,
                longitude
            });
            
            setState('success');
            sessionStorage.setItem('punch_fail_count', '0');
        } catch (err: any) {
            showToast(err.message || 'Failed to punch in');
            setState('ready');
        }
    };
    const captureAndSubmitLiveness = () => {
        if (videoRef.current && canvasRef.current) {
            // Stage 1: UI feedback immediately upon capture
            setLoadingText('Verifying location...');
            setState('loading');
            
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context?.drawImage(videoRef.current, 0, 0);
            
            const base64Image = canvasRef.current.toDataURL('image/jpeg');
            setCapturedImage(base64Image);
            stopCamera();
            
            // Stage 2: Real asynchronous Geolocation fetching
            canvasRef.current.toBlob((blob) => {
                if (!blob) return;
                
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            // Stage 3: Real network request to the backend
                            setLoadingText('Analyzing facial features & submitting...');
                            executePunchIn(position.coords.latitude, position.coords.longitude, blob);
                        },
                        (error) => {
                            console.warn('Geolocation failed:', error.message);
                            setLoadingText('Analyzing facial features & submitting (No GPS)...');
                            executePunchIn(0, 0, blob); 
                        },
                        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
                    );
                } else {
                    setLoadingText('Analyzing facial features & submitting (No GPS)...');
                    executePunchIn(0, 0, blob);
                }
            }, 'image/jpeg');
        }
    };

    const handleFallbackPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        
        setLoadingText('Processing photo...');
        setCapturedImage(null);
        setState('loading');
        
        // Convert file to base64
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64Image = reader.result as string;
            setCapturedImage(base64Image);
            
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => executePunchIn(position.coords.latitude, position.coords.longitude, null, base64Image),
                    (error) => executePunchIn(0, 0, null, base64Image),
                    { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
                );
            } else {
                executePunchIn(0, 0, null, base64Image);
            }
        };
        reader.readAsDataURL(file);
    };

    // Helper to determine the effective punch mode
    const getEffectiveMode = () => punchConfig?.punch_mode || 'liveness_active';

    return (
        <div className="flex flex-col min-h-screen bg-slate-50 relative overflow-hidden">
            {state === 'liveness' && getEffectiveMode() === 'liveness_active' && (
                <div className="w-full max-w-sm flex flex-col items-center animate-fade-in z-[100] relative bg-white p-6 rounded-3xl shadow-2xl mt-10">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Liveness Verification</h2>
                    <p className="text-slate-500 mb-6 text-center text-sm">
                        {actionSessionId && !isActionRecording ? `Starting in ${actionCountdown}...` : 
                         isActionRecording ? `Please follow the instructions...` : 
                         `Connecting to liveness engine...`}
                    </p>
                    
                    <div className="w-64 h-64 rounded-full border-4 border-dashed border-blue-400 bg-slate-100 flex items-center justify-center relative overflow-hidden mb-8 shadow-xl">
                        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover scale-150 transform -scale-x-100" />
                        <div className={`absolute inset-0 bg-blue-900/10 pointer-events-none transition-colors duration-500 ${isActionRecording ? 'bg-red-900/20' : ''}`}></div>
                        
                        {/* Overlay guidelines */}
                        <div className="absolute inset-0 border-[30px] border-white/60 rounded-full pointer-events-none"></div>
                        
                        {/* Action Prompt Overlay */}
                        {isActionRecording && actionList.length > 0 && (
                            <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10">
                                <div className="bg-black/70 text-white px-4 py-2 rounded-full font-bold text-sm backdrop-blur-sm animate-pulse">
                                    {actionList.map(a => a.replace('_', ' ').toUpperCase()).join(' & ')}
                                </div>
                            </div>
                        )}
                        
                        {/* Recording Indicator */}
                        {isActionRecording && (
                            <div className="absolute top-4 right-4 w-3 h-3 bg-red-500 rounded-full animate-ping shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                        )}
                    </div>

                    <button 
                        onClick={() => {
                            stopCamera();
                            if (livenessTimerRef.current) clearTimeout(livenessTimerRef.current);
                            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                                mediaRecorderRef.current.stop();
                            }
                            setState('ready');
                        }}
                        className="text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            )}
            {/* Custom Toast - Moved to bottom with better styling, updated for wrapping long messages */}
            {toastMsg && (
                <div className="absolute bottom-10 left-4 right-4 z-50 animate-fade-in">
                    <div className="bg-rose-600/95 backdrop-blur text-white px-4 py-3.5 rounded-2xl shadow-2xl text-sm flex items-start gap-3 border border-rose-500/20 mx-auto max-w-sm w-full">
                        <svg className="w-5 h-5 text-white/90 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span className="leading-relaxed whitespace-normal break-words">{toastMsg}</span>
                    </div>
                </div>
            )}
            {/* Background Decorations */}
            <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-blue-100 to-transparent opacity-50 pointer-events-none" />

            {/* Header / Time */}
            <div className="pt-12 pb-8 px-6 text-center relative z-10">
                <div className="text-5xl font-light text-slate-800 tracking-tight tabular-nums">
                    {currentTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
                    <span className="text-2xl text-slate-400 ml-1">
                        :{currentTime.toLocaleTimeString('en-US', { hour12: false, second: '2-digit' })}
                    </span>
                </div>
                <div className="text-slate-500 mt-2 font-medium">
                    {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
                <div className={`mt-3 text-xs inline-flex items-center gap-1 px-3 py-1 rounded-full ${isLocationReady && !locationText.includes('denied') && !locationText.includes('error') && !locationText.includes('Checking') ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {locationText}
                </div>
            </div>

            {/* Main Content Area based on State Machine */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 w-full">
                
                {state === 'identity_check' && (
                    <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
                        <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-500 mb-6">
                            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">Identify Yourself</h2>
                        <p className="text-slate-500 text-sm text-center mb-8">Enter the last 4 digits of your phone number to verify your identity.</p>
                        
                        <form 
                            onSubmit={(e) => { e.preventDefault(); handleIdentify(); }}
                            className="w-full"
                        >
                            <input 
                                type="tel" 
                                maxLength={4}
                                value={phoneSuffix}
                                onChange={(e) => setPhoneSuffix(e.target.value)}
                                placeholder="e.g. 5678" 
                                className="w-full text-center text-2xl tracking-[0.5em] font-bold border-slate-200 rounded-xl py-4 focus:ring-blue-500 focus:border-blue-500 shadow-sm" 
                            />
                            <button 
                                type="submit"
                                disabled={phoneSuffix.length !== 4}
                                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-4 hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Confirm Identity
                            </button>
                        </form>
                    </div>
                )}

                {state === 'ready' && (
                    <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
                        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6 shadow-inner relative">
                            <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                                <div className="w-6 h-6 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                </div>
                            </div>
                        </div>
                        
                        <h2 className="text-xl text-slate-500 mb-1">Welcome back,</h2>
                        <p className="text-2xl font-bold text-slate-800 mb-8">{cachedName}</p>

                        <button 
                            onClick={handlePunch}
                            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-blue-600/30 hover:bg-blue-700 hover:shadow-blue-600/40 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Punch In
                        </button>

                        <button 
                            onClick={handleSwitchIdentity}
                            className="mt-6 text-sm text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            Not {cachedName}? Switch user
                        </button>
                    </div>
                )}

                {state === 'liveness' && getEffectiveMode() !== 'liveness_active' && (
                    <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
                        <h2 className="text-xl font-bold text-slate-800 mb-2">Face Verification</h2>
                        <p className="text-slate-500 mb-8 text-center text-sm">Please position your face in the circle to punch in.</p>
                        
                        <div className="w-64 h-64 rounded-full border-4 border-dashed border-blue-400 bg-slate-100 flex items-center justify-center relative overflow-hidden mb-8 shadow-xl">
                            <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover scale-150 transform -scale-x-100" />
                            <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
                            {/* Overlay guidelines */}
                            <div className="absolute inset-0 border-[30px] border-white/60 rounded-full pointer-events-none"></div>
                            <canvas ref={canvasRef} className="hidden" />
                        </div>

                        <button 
                            onClick={isCameraActive ? captureAndSubmitLiveness : startCamera}
                            className={`w-full text-white py-4 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${isCameraActive ? 'bg-blue-600 shadow-blue-600/30 hover:bg-blue-700 active:scale-95' : 'bg-slate-400 shadow-slate-400/30 hover:bg-slate-500'}`}
                        >
                            {isCameraActive ? 'Verify & Punch In' : 'Enable Camera to Punch In'}
                        </button>
                        
                        <button 
                            onClick={() => {
                                stopCamera();
                                setState('ready');
                            }}
                            className="mt-6 text-sm text-slate-500 hover:text-slate-700 transition-colors font-medium"
                        >
                            Cancel
                        </button>
                    </div>
                )}

                {state === 'fallback' && (
                    <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
                        <div className="w-24 h-24 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-6">
                            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">Poor Lighting Condition</h2>
                        <p className="text-slate-500 text-center mb-8 px-4">We couldn't recognize your face clearly. Please take a photo of your surroundings to complete the punch-in.</p>
                        
                        <div className="w-full relative">
                            {/* Hidden file input for native camera */}
                            <input 
                                type="file" 
                                accept="image/*" 
                                capture="environment" 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" 
                                onChange={handleFallbackPhoto} 
                            />
                            <div className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/30">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                </svg>
                                Take Photo to Punch
                            </div>
                        </div>
                    </div>
                )}

                {state === 'loading' && (
                    <div className="w-full flex flex-col items-center justify-center animate-fade-in">
                        {capturedImage ? (
                            <div className="relative w-48 h-48 rounded-full overflow-hidden mb-8 shadow-2xl border-4 border-blue-100">
                                <img src={capturedImage} alt="Captured" className="w-full h-full object-cover transform -scale-x-100" />
                                <div className="absolute inset-0 bg-blue-500/20"></div>
                                <div className="absolute left-0 w-full h-1 bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.8)]" style={{ animation: 'scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite' }}></div>
                                <style>{`
                                    @keyframes scan {
                                        0% { top: 0; }
                                        50% { top: 100%; }
                                        100% { top: 0; }
                                    }
                                `}</style>
                            </div>
                        ) : (
                            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-6"></div>
                        )}
                        <h2 className="text-xl font-bold text-slate-800">{loadingText}</h2>
                        <p className="text-slate-500 mt-2">Please wait a moment</p>
                    </div>
                )}

                {state === 'success' && (
                    <div className="w-full flex flex-col items-center animate-fade-in">
                        <div className="w-24 h-24 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
                            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Success!</h2>
                        <p className="text-slate-500 mb-1">Punched in at {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        
                        <div className="mt-12 w-full max-w-xs space-y-3">
                            <button 
                                onClick={() => {
                                    // Set state back to ready so the user can punch out later
                                    setState('ready');
                                }} 
                                className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
