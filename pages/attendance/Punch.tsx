import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceService } from '../../services/attendance/api';
import { ApiClient } from '../../lib/api';
import { CONFIG } from '../../services/config';
import { Camera, CheckCircle, Clock, MapPin, MapPinOff, ShieldCheck, UserCheck, Smartphone, Check, User, AlertCircle, ScanFace } from 'lucide-react';

type PunchState = 'init' | 'identity_check' | 'ready' | 'fallback' | 'success' | 'loading' | 'liveness' | 'liveness_failed' | 'records';
type LivenessInnerState = 'idle' | 'starting' | 'recording' | 'uploading' | 'verifying' | 'success' | 'error';

export const AttendancePunch: React.FC = () => {
    const [state, setState] = useState<PunchState>('init');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [cachedName, setCachedName] = useState<string | null>(null);
    const [phoneSuffix, setPhoneSuffix] = useState('');
    const [employeeIdNumber, setEmployeeIdNumber] = useState<string | null>(null);
    const [myRecords, setMyRecords] = useState<any[]>([]);
    const [loadingRecords, setLoadingRecords] = useState(false);
    const [punchType, setPunchType] = useState<'in' | 'out'>('in'); // Add state for punch type

    // Fetch personal records when entering 'records' state
    useEffect(() => {
        if (state === 'records' && employeeIdNumber) {
            fetchMyRecords();
        }
    }, [state, employeeIdNumber]);

    const fetchMyRecords = async () => {
        setLoadingRecords(true);
        try {
            const t = sessionStorage.getItem('attendance_token') || new URLSearchParams(window.location.search).get('token');
            const client = new ApiClient({ baseUrl: CONFIG.API_BASE_URL, token: t || '' });
            
            // Prefer employee_no if available, fallback to id_number for backward compatibility
            const employeeNo = localStorage.getItem('attendance_employee_no');
            const identParam = employeeNo ? `employee_no=${encodeURIComponent(employeeNo)}` : `id_number=${encodeURIComponent(employeeIdNumber || '')}`;
            
            const url = `/attendance/self/records?${identParam}`;
            const res = await client.get<any>(url);
            if (res.success && res.data) {
                setMyRecords(res.data);
            }
        } catch (e) {
            console.error("Failed to fetch records", e);
            showToast("Failed to load records");
        } finally {
            setLoadingRecords(false);
        }
    };
    
    // Camera Refs for Liveness
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [loadingText, setLoadingText] = useState('Processing...');
    
    // --- Headless Action Liveness State ---
    const [livenessState, setLivenessState] = useState<LivenessInnerState>('idle');
    const [livenessActions, setLivenessActions] = useState<string[]>([]);
    const [currentActionIndex, setCurrentActionIndex] = useState(0);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [countdown, setCountdown] = useState(3);
    const [recordingTime, setRecordingTime] = useState(0);
    const [smoothProgress, setSmoothProgress] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);
    const actionTimerRef = useRef<NodeJS.Timeout | null>(null);
    const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

    // Action Map for friendly display
    const actionLabels: Record<string, string> = {
        'blink': 'Blink',
        'mouth_open': 'Open Mouth',
        'nod': 'Nod',
        'nod_down': 'Nod Down',
        'nod_up': 'Nod Up',
        'shake_head': 'Shake Head',
        'turn_left': 'Turn Left',
        'turn_right': 'Turn Right'
    };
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

    // --- Headless Action Liveness Logic ---
    const startHeadlessLiveness = async () => {
        setLivenessState('starting');
        setLivenessActions([]);
        setCurrentActionIndex(0);
        setSessionId(null);
        setCountdown(3);
        recordedChunksRef.current = [];

        try {
            const t = sessionStorage.getItem('attendance_token') || new URLSearchParams(window.location.search).get('token');
            const client = new ApiClient({ baseUrl: CONFIG.API_BASE_URL, token: t || '' });
            
            // 1. Get Session
            const response = await client.post<any>('/kyc/liveness/action/session', {});
            if (!response.success || !response.data) throw new Error(response.message || 'Failed to start session');
            
            setSessionId(response.data.session_id);
            setLivenessActions(response.data.actions || []);
            
            // 2. Start Camera
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setIsCameraActive(true);
            
            // 3. Start Countdown
            setLivenessState('recording');
            let currentCount = 3;
            countdownTimerRef.current = setInterval(() => {
                currentCount -= 1;
                setCountdown(currentCount);
                if (currentCount <= 0) {
                    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
                    startRecording(stream, response.data.session_id, response.data.actions.length);
                }
            }, 1000);

        } catch (err: any) {
            console.error(err);
            showToast(`Liveness error: ${err.message}`);
            setLivenessState('error');
            handleLivenessFail();
        }
    };

    const startRecording = (stream: MediaStream, sid: string, actionsCount: number) => {
        try {
            const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
            const recorder = new MediaRecorder(stream, { mimeType });
            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) recordedChunksRef.current.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, { type: mimeType });
                uploadLivenessVideo(blob, sid);
            };

            recorder.start(200);

            // Action sequence logic aligned with Playground (2 seconds per action)
            const durationSec = 2;
            const durationMs = durationSec * 1000;
            const totalDuration = actionsCount * durationMs;
            let elapsedTime = 0;
            
            setSmoothProgress(0);
            setCurrentActionIndex(0);

            actionTimerRef.current = setInterval(() => {
                elapsedTime += 100; // update every 100ms for smooth progress
                
                // Calculate smooth progress
                const progressPercent = Math.min((elapsedTime / totalDuration) * 100, 100);
                setSmoothProgress(progressPercent);
                
                // Update action index
                const newIdx = Math.floor(elapsedTime / durationMs);
                if (newIdx < actionsCount) {
                    setCurrentActionIndex(newIdx);
                }

                if (elapsedTime >= totalDuration) {
                    if (actionTimerRef.current) clearInterval(actionTimerRef.current);
                    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                        mediaRecorderRef.current.stop();
                    }
                }
            }, 100);

        } catch (e) {
            console.error(e);
            showToast("Failed to start recording");
            handleLivenessFail();
        }
    };

    const uploadLivenessVideo = async (blob: Blob, sid: string) => {
        setLivenessState('uploading');
        try {
            const formData = new FormData();
            formData.append('session_id', sid);
            formData.append('video', blob, 'liveness.webm');

            const t = sessionStorage.getItem('attendance_token') || new URLSearchParams(window.location.search).get('token');
            const client = new ApiClient({ baseUrl: CONFIG.API_BASE_URL, token: t || '' });

            const response = await client.postFormData<any>('/kyc/liveness/action/upload', formData);

            if (!response.success) {
                // If it's a quota issue, it will throw, handled in catch
                throw new Error(response.message || 'Upload failed');
            }

            setLivenessState('verifying');
            
            // Poll for verification result
            let attempts = 0;
            const maxAttempts = 30; // 30 attempts, 1s interval

            const poll = async (): Promise<boolean> => {
                try {
                    const verifyRes = await client.post<any>('/kyc/liveness/action/verify', { session_id: sid });
                    if (verifyRes.success && verifyRes.data) {
                        const res = verifyRes.data;
                        
                        // Check terminal states matching original ActionLiveness logic
                        if (res.status === 'succeeded' || res.status === 'failed') {
                            // res.passed is the boolean flag that actually indicates if the user passed the liveness check
                            return res.passed === true; 
                        }
                    }
                } catch (e) {
                    console.warn("Polling error (will retry):", e);
                }

                attempts++;
                if (attempts >= maxAttempts) {
                    throw new Error('Verification timeout');
                }

                await new Promise(r => setTimeout(r, 1000));
                return poll();
            };

            const isSuccess = await poll();
            stopCamera();

            if (isSuccess) {
                setLivenessState('success');
                executePunch(sid);
            } else {
                throw new Error("Liveness check failed");
            }

        } catch (err: any) {
            console.error(err);
            showToast(`Upload failed: ${err.message}`);
            handleLivenessFail();
        }
    };

    const handleLivenessFail = () => {
        stopCamera();
        const currentFail = parseInt(sessionStorage.getItem('punch_fail_count') || '0');
        sessionStorage.setItem('punch_fail_count', (currentFail + 1).toString());
        setState('liveness_failed');
    };

    const executePunch = (taskId?: string) => {
        setLoadingText('Submitting attendance record...');
        setState('loading');
        
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => executePunchInWithTask(position.coords.latitude, position.coords.longitude, taskId || ''),
                (err) => executePunchInWithTask(0, 0, taskId || '')
            );
        } else {
            executePunchInWithTask(0, 0, taskId || '');
        }
    };

    // Cleanup timers
    useEffect(() => {
        return () => {
            if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
            if (actionTimerRef.current) clearInterval(actionTimerRef.current);
        };
    }, []);
    // ------------------------------------------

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
            const savedNo = localStorage.getItem('attendance_employee_no');
            
            if (savedName && (savedId || savedNo)) {
                setCachedName(savedName);
                setEmployeeIdNumber(savedId); // Keep this for backward compatibility in state if needed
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
            if (res.employee_no) {
                localStorage.setItem('attendance_employee_no', res.employee_no);
            }
            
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
        localStorage.removeItem('attendance_employee_no');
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
            // Check if we have the token
            const t = sessionStorage.getItem('attendance_token') || new URLSearchParams(window.location.search).get('token');
            if (!t) {
                showToast("Missing authentication token");
                return;
            }
            
            // For active liveness, we use the custom headless liveness wrapped in the circular UI
            setState('liveness');
            startHeadlessLiveness();
        } else {
            // For silent liveness or photo_only, we use our own simple camera
            setState('liveness');
            // Give React a tick to render the video element before grabbing it
            setTimeout(startCamera, 100);
        }
    };

    // Legacy iframe listener removed because we are using headless liveness now

    const executePunchInWithTask = async (latitude: number, longitude: number, taskId: string) => {
        try {
            const idNum = localStorage.getItem('attendance_employee_no') || employeeIdNumber || localStorage.getItem('attendance_employee_id_number');
            if (!idNum) throw new Error("Missing employee identity");

            await AttendanceService.punchIn({
                id_number: idNum,
                punch_type: punchType,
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
                <div className="w-full max-w-sm flex flex-col items-center mx-auto animate-fade-in z-[100] mt-10">
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Liveness Check</h2>
                    <p className="text-slate-500 mb-8 text-center text-sm">
                        {livenessState === 'starting' && "Initializing camera..."}
                        {livenessState === 'recording' && countdown > 0 && `Starting in ${countdown}...`}
                        {livenessState === 'recording' && countdown === 0 && (
                            <span className="text-blue-600 font-bold text-lg animate-pulse">
                                {actionLabels[livenessActions[currentActionIndex]] || livenessActions[currentActionIndex]}
                            </span>
                        )}
                        {livenessState === 'uploading' && "Uploading video..."}
                        {livenessState === 'verifying' && "Verifying liveness..."}
                        {livenessState === 'success' && "Liveness verified!"}
                    </p>
                    
                    {/* Action Step Indicators */}
                    {livenessState === 'recording' && countdown === 0 && livenessActions.length > 0 && (
                        <div className="flex gap-2 mb-6">
                            {livenessActions.map((action, idx) => {
                                const isCompleted = idx < currentActionIndex;
                                const isCurrent = idx === currentActionIndex;
                                return (
                                    <div 
                                        key={idx} 
                                        className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all ${
                                            isCompleted 
                                                ? 'bg-green-100 border-green-500 text-green-600' 
                                                : isCurrent 
                                                ? 'bg-blue-100 border-blue-500 text-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.5)]' 
                                                : 'bg-slate-100 border-slate-300 text-slate-400'
                                        }`}
                                    >
                                        {isCompleted ? (
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        ) : (
                                            <span className="text-xs font-bold">{idx + 1}</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="w-64 h-64 rounded-full border-4 border-dashed border-blue-400 bg-slate-100 flex items-center justify-center relative overflow-hidden mb-8 shadow-xl">
                        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover scale-150 transform -scale-x-100" />
                        <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
                        {/* Overlay guidelines */}
                        <div className="absolute inset-0 border-[30px] border-white/60 rounded-full pointer-events-none"></div>
                        
                        {/* Circular Progress Overlay */}
                        {livenessState === 'recording' && countdown === 0 && (
                            <svg className="absolute inset-0 w-full h-full transform -rotate-90 pointer-events-none">
                                <circle 
                                    cx="128" 
                                    cy="128" 
                                    r="124" 
                                    fill="none" 
                                    stroke="rgba(59, 130, 246, 0.5)" 
                                    strokeWidth="8"
                                    strokeDasharray="780" /* 2 * PI * 124 approx 779 */
                                    strokeDashoffset={780 - (780 * smoothProgress) / 100}
                                    className="transition-all duration-100"
                                />
                            </svg>
                        )}
                    </div>
                    
                    <button 
                        onClick={() => { stopCamera(); setState('ready'); }}
                        className="text-slate-500 underline"
                    >
                        Cancel
                    </button>
                </div>
            )}

            {/* Liveness Failed State */}
            {state === 'liveness_failed' && (
                <div className="w-full max-w-sm flex flex-col items-center mx-auto animate-fade-in mt-10">
                    <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-rose-500/20">
                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Verification Failed</h2>
                    <p className="text-slate-500 text-center mb-8 px-4">
                        We couldn't verify your live actions. Please ensure good lighting and follow the instructions carefully.
                    </p>
                    
                    <div className="w-full space-y-4 px-4">
                        <button 
                            onClick={handlePunch}
                            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
                        >
                            Retry
                        </button>
                        
                        <button 
                            onClick={() => setState('fallback')}
                            className="w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors border border-slate-300"
                        >
                            Use Manual Fallback (Photo)
                        </button>
                        
                        <button 
                            onClick={() => setState('ready')}
                            className="w-full text-slate-500 py-2 font-medium hover:text-slate-700 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
            {/* My Records State */}
            {state === 'records' && (
                <div className="w-full max-w-md mx-auto flex flex-col items-center animate-fade-in pt-6">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">My Records</h2>
                    {localStorage.getItem('attendance_employee_no') && (
                        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium mb-6 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Employee ID: {localStorage.getItem('attendance_employee_no')}
                        </div>
                    )}
                    
                    <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
                        {loadingRecords ? (
                            <div className="p-8 flex justify-center">
                                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : myRecords.length === 0 ? (
                            <div className="p-8 text-center text-slate-500">No punch records found.</div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {myRecords.map((r, i) => (
                                    <div key={i} className="p-4 flex justify-between items-center hover:bg-slate-50">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-800">
                                                {new Date(r.punch_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {new Date(r.punch_time).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${r.punch_type === 'in' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                                                {r.punch_type.toUpperCase()}
                                            </span>
                                            <span className={`text-xs ${r.status === 'success' ? 'text-emerald-600' : 'text-rose-500'}`}>
                                                {r.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={() => setState('ready')}
                        className="w-full max-w-xs bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors"
                    >
                        Back to Punch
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
                <div className="text-5xl font-light text-slate-800 tracking-tight tabular-nums flex justify-center items-baseline">
                    <span>{currentTime.getHours().toString().padStart(2, '0')}:{currentTime.getMinutes().toString().padStart(2, '0')}</span>
                    <span className="text-2xl text-slate-400 ml-1">
                        :{currentTime.getSeconds().toString().padStart(2, '0')}
                    </span>
                </div>
                <div className="text-slate-500 mt-2 font-medium">
                    {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </div>
                <div className={`mt-3 text-xs inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${isLocationReady && !locationText.includes('denied') && !locationText.includes('error') && !locationText.includes('Checking') ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {isLocationReady && !locationText.includes('denied') && !locationText.includes('error') && !locationText.includes('Checking') ? (
                        <MapPin className="w-3.5 h-3.5" />
                    ) : (
                        <MapPinOff className="w-3.5 h-3.5" />
                    )}
                    {locationText}
                </div>
            </div>

            {/* Main Content Area based on State Machine */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 w-full">
                
                {state === 'identity_check' && (
                    <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
                        <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-500 mb-6 border border-slate-100">
                            <UserCheck className="w-10 h-10" />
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
                        <h2 className="text-xl text-slate-500 mb-1">Welcome back,</h2>
                        <p className="text-2xl font-bold text-slate-800 mb-8">{cachedName}</p>

                        <div className="flex bg-slate-200/50 p-1 rounded-full mb-8 shadow-inner">
                            <button
                                onClick={() => setPunchType('in')}
                                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${punchType === 'in' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                Punch In
                            </button>
                            <button
                                onClick={() => setPunchType('out')}
                                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${punchType === 'out' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                Punch Out
                            </button>
                        </div>

                        <button 
                            onClick={handlePunch}
                            disabled={!isLocationReady || loadingText !== 'Processing...'}
                            className={`group relative w-48 h-48 rounded-full text-white font-bold text-2xl flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed border-4 border-white ${
                                punchType === 'in' 
                                ? 'bg-gradient-to-b from-blue-500 to-blue-600 shadow-[0_10px_40px_-10px_rgba(37,99,235,0.5)]' 
                                : 'bg-gradient-to-b from-orange-400 to-orange-500 shadow-[0_10px_40px_-10px_rgba(249,115,22,0.5)]'
                            }`}
                        >
                            <ScanFace className="w-10 h-10 mb-2 opacity-90 group-hover:scale-110 transition-transform" />
                            <span>{punchType === 'in' ? 'Punch In' : 'Punch Out'}</span>
                            <div className={`absolute inset-0 rounded-full border-[12px] animate-pulse pointer-events-none ${
                                punchType === 'in' ? 'border-blue-500/20' : 'border-orange-500/20'
                            }`}></div>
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
                    <div className="w-full max-w-sm flex flex-col items-center mx-auto animate-fade-in">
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
                                <Camera className="w-6 h-6" />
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
                            <CheckCircle className="w-12 h-12" />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Success!</h2>
                        <p className="text-slate-500 mb-8">Punched in at {currentTime.getHours().toString().padStart(2, '0')}:{currentTime.getMinutes().toString().padStart(2, '0')}</p>
                        
                        <div className="w-full space-y-4 px-4">
                            <button 
                                onClick={() => setState('ready')}
                                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
                            >
                                Done
                            </button>
                            <button 
                                onClick={() => setState('records')}
                                className="w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors border border-slate-300"
                            >
                                View My Records
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
