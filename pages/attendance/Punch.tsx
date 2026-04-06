import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceService } from '../../services/attendance/api';
import { ApiClient } from '../../lib/api';
import { CONFIG } from '../../services/config';
import { Camera, CheckCircle, Clock, MapPin, MapPinOff, ShieldCheck, UserCheck, Smartphone, Check, User, AlertCircle, ScanFace } from 'lucide-react';
import { useI18n } from '../../I18nContext';

type PunchState = 'init' | 'identity_check' | 'identity_select' | 'ready' | 'fallback' | 'success' | 'loading' | 'liveness' | 'liveness_failed' | 'records';
type LivenessInnerState = 'idle' | 'starting' | 'recording' | 'uploading' | 'verifying' | 'success' | 'error';

export const AttendancePunch: React.FC = () => {
    const { lang, t } = useI18n();
    const selfServiceEnabled = false;
    const [state, setState] = useState<PunchState>('init');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [cachedName, setCachedName] = useState<string | null>(null);
    const [phoneSuffix, setPhoneSuffix] = useState('');
    const [matchedIdentities, setMatchedIdentities] = useState<any[]>([]);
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

    // View Records State
    const [recordsYearMonth, setRecordsYearMonth] = useState<string>(() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    });
    const [recordsFilterStatus, setRecordsFilterStatus] = useState<string>('all');
    const [recordsFilterType, setRecordsFilterType] = useState<string>('all');
    const [expandedRecordIdx, setExpandedRecordIdx] = useState<number | null>(null);

    const fetchMyRecords = async (month?: string) => {
        if (!selfServiceEnabled) {
            setMyRecords([]);
            setLoadingRecords(false);
            return;
        }
        setLoadingRecords(true);
        try {
            const tokenValue = sessionStorage.getItem('attendance_token') || new URLSearchParams(window.location.search).get('token');
            const client = new ApiClient({ baseUrl: CONFIG.API_BASE_URL, token: tokenValue || '' });
            
            // Prefer employee_no if available, fallback to id_number for backward compatibility
            const employeeNo = localStorage.getItem('attendance_employee_no');
            const identParam = employeeNo ? `employee_no=${encodeURIComponent(employeeNo)}` : `id_number=${encodeURIComponent(employeeIdNumber || '')}`;
            const ym = month || recordsYearMonth;
            
            const url = `/attendance/self/records?${identParam}&year_month=${encodeURIComponent(ym)}`;
            const res = await client.get<any>(url);
            if (res.success && res.data) {
                // The backend returns an array, we store it and group it in the UI rendering layer
                setMyRecords(res.data);
            }
        } catch (e) {
            console.error("Failed to fetch records", e);
            showToast(t.attendance.toast_failed_records || "Failed to load records");
        } finally {
            setLoadingRecords(false);
        }
    };
    
    // Camera Refs for Liveness
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [loadingText, setLoadingText] = useState(t.attendance.loading_processing || 'Processing...');
    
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
    const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

    // Helper to format error messages
    const getFriendlyErrorMessage = (err: any, fallbackMsg: string) => {
        if (!err.response) return err.message || fallbackMsg;
        
        const data = err.response.data;
        if (!data) return fallbackMsg;

        // If it's a 500 error or generic server error, show a friendly message
        if (err.response.status >= 500 || data.code === 5000 || data.code === 500) {
            return t.attendance.toast_system_busy || "System is busy, please try again later.";
        }

        // Try to extract the most descriptive error message
        return data.message || data.msg || data.error || fallbackMsg;
    };

    const showToast = (msg: string, isError: boolean = true) => {
        setToastState({ text: msg, isError });
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = setTimeout(() => {
            setToastState({ text: '', isError: false });
        }, 5000);
    };

    const [toastState, setToastState] = useState({ text: '', isError: true });

    type LocationStatus = 'checking' | 'ready' | 'denied' | 'unavailable' | 'timeout' | 'error' | 'unsupported' | 'not_required';
    const [locationState, setLocationState] = useState<{
        status: LocationStatus;
        address?: string;
        lat?: number;
        lng?: number;
    }>({ status: 'checking' });
    const isLocationReady = locationState.status !== 'checking';

    const getDisplayLocationText = () => {
        switch (locationState.status) {
            case 'checking': return t.attendance.status_checking_location || 'Checking location...';
            case 'ready': 
                if (locationState.address) return locationState.address;
                return `Lat: ${locationState.lat?.toFixed(4)}, Lng: ${locationState.lng?.toFixed(4)}`;
            case 'denied': return t.attendance.status_location_denied || 'Location access denied';
            case 'unavailable': return t.attendance.status_location_unavailable || 'Location unavailable';
            case 'timeout': return t.attendance.status_location_timeout || 'Location request timed out';
            case 'error': return t.attendance.status_location_error || 'Location error';
            case 'unsupported': return t.attendance.status_geolocation_unsupported || 'Geolocation not supported';
            default: return 'Unknown location status';
        }
    };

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
        // If camera is successful, we now proceed to change state and call backend
        setLivenessState('starting');
        setState('liveness'); // Move to liveness screen
        setLivenessActions([]);
        setCurrentActionIndex(0);
        setSessionId(null);
        setCountdown(3);
        recordedChunksRef.current = [];
        
        let stream: MediaStream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'user',
                    frameRate: { ideal: 30, min: 24 } 
                } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setIsCameraActive(true);
        } catch (err: any) {
             // Fallback error handling if somehow permission was revoked between check and here
             console.error("Camera access failed to initialize", err);
             setState('ready');
             showToast(t.attendance.toast_camera_denied || "Camera access is blocked.");
             return;
        }

        try {
            const response = await AttendanceService.createActionLivenessSession();
            if (!response?.session_id) throw new Error('Failed to start session');
            
            setSessionId(response.session_id);
            setLivenessActions(response.actions || []);
            
            // 2. Start Countdown
            setLivenessState('recording');
            let currentCount = 3;
            countdownTimerRef.current = setInterval(() => {
                currentCount -= 1;
                setCountdown(currentCount);
                if (currentCount <= 0) {
                    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
                    startRecording(stream, response.session_id, response.actions?.length || 0);
                }
            }, 1000);

        } catch (err: any) {
            console.error(err);
            const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_liveness_error || 'Liveness error');
            showToast(`${t.attendance.toast_liveness_error || 'Liveness error: '}${friendlyMsg}`);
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
            // But we dynamically check if the backend specifies a duration per action in the config
            // Fallback to 2 seconds if not specified
            // Note: If config doesn't exist, try reading from localStorage or fallback
            let durationSec = 2;
            if (punchConfig && punchConfig.liveness_action_duration) {
                durationSec = punchConfig.liveness_action_duration;
            } else {
                try {
                    const savedConfig = localStorage.getItem('attendance_punch_config');
                    if (savedConfig) {
                        const parsed = JSON.parse(savedConfig);
                        if (parsed.liveness_action_duration) durationSec = parsed.liveness_action_duration;
                    }
                } catch (e) {
                    // ignore
                }
            }
            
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
                        // Ensure progress reaches 100%
                        setSmoothProgress(100);
                        mediaRecorderRef.current.stop();
                    }
                }
            }, 100);

        } catch (e) {
            console.error(e);
            showToast(t.attendance.toast_start_recording_failed || "Failed to start recording");
            handleLivenessFail();
        }
    };

    const uploadLivenessVideo = async (blob: Blob, sid: string) => {
        setLivenessState('uploading');
        try {
            await AttendanceService.uploadActionLivenessVideo(sid, blob);

            setLivenessState('verifying');
            
            // Poll for verification result
            let attempts = 0;
            const maxAttempts = 30; // 30 attempts, 1s interval

            const poll = async (): Promise<boolean> => {
                try {
                    const res = await AttendanceService.verifyActionLiveness(sid);
                    if (res) {
                        if (res.status === 'succeeded' || res.status === 'failed') {
                            const passed = res.details?.action_verify?.passed;
                            return passed === true;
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
                throw new Error(t.attendance.toast_liveness_failed || "Liveness check failed");
            }

        } catch (err: any) {
            console.error(err);
            const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_upload_failed || 'Upload failed');
            showToast(`${t.attendance.toast_upload_failed || 'Upload failed: '}${friendlyMsg}`);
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
        setLoadingText(t.attendance.loading_submitting || 'Submitting attendance record...');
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
                                setLocationState({ status: 'ready', address: readableAddress, lat, lng });
                            } else {
                                setLocationState({ status: 'ready', lat, lng });
                            }
                        } else {
                            setLocationState({ status: 'ready', lat, lng });
                        }
                    } catch (e) {
                        // Fallback to raw coordinates if reverse geocoding fails
                        setLocationState({ status: 'ready', lat, lng });
                    }
                },
                (error) => {
                    if (error.code === error.PERMISSION_DENIED) {
                        setLocationState({ status: 'denied' });
                        showToast(t.attendance.toast_location_denied || 'Location access is required for precise punch-in. Please tap the lock icon in your browser address bar to enable it, then refresh.');
                    } else if (error.code === error.POSITION_UNAVAILABLE) {
                        setLocationState({ status: 'unavailable' });
                        showToast(t.attendance.toast_location_unavailable || 'Your device could not determine its location.');
                    } else if (error.code === error.TIMEOUT) {
                        setLocationState({ status: 'timeout' });
                        showToast(t.attendance.toast_location_timeout || 'Location request timed out. We will try again when you punch in.');
                    } else {
                        setLocationState({ status: 'error' });
                    }
                },
                { enableHighAccuracy: true, timeout: 5000 }
            );
        } else {
            setLocationState({ status: 'unsupported' });
            showToast(t.attendance.toast_geolocation_unsupported || 'Your browser does not support geolocation.');
        }
    }, []);

    // Initialize App & Device Trust
    useEffect(() => {
        const initConfig = async () => {
            try {
                // Fetch org config as per spec 3.2.1
                const config = await AttendanceService.getPunchConfig() as any;
                
                console.log("Org Punch Config fetched from backend:", config);
                // Save config to state and local storage for fallback use
                setPunchConfig(config);
                localStorage.setItem('attendance_punch_config', JSON.stringify(config));
            } catch (err) {
                console.error("Failed to fetch punch config", err);
                // Fallback to active if network fails
                setPunchConfig({ punch_mode: 'liveness_active' });
            }
            
            // Device Trust: Check if we have cached credentials
            const savedName = localStorage.getItem('attendance_employee_name');
            const savedId = localStorage.getItem('attendance_employee_id_number');
            const savedNo = localStorage.getItem('attendance_employee_no');

            if (savedName && savedNo) {
                setCachedName(savedName);
                setEmployeeIdNumber(savedId);
                setState('ready');
            } else {
                if (savedId && !savedNo) {
                    localStorage.removeItem('attendance_employee_id_number');
                }
                setState('identity_check');
            }
        };
        
        initConfig();
    }, []);

    const maskMiddle = (str: string | undefined | null, head: number = 3, tail: number = 3) => {
        if (!str) return '';
        const s = String(str);
        if (s.length <= head + tail) {
            if (s.length <= 2) return s.charAt(0) + '*';
            return s.charAt(0) + '***' + s.charAt(s.length - 1);
        }
        return s.substring(0, head) + '****' + s.substring(s.length - tail);
    };

    const handleIdentify = async () => {
        if (phoneSuffix.length !== 4) return showToast(t.attendance.toast_enter_4_digits || 'Please enter 4 digits');
        setLoadingText(t.attendance.loading_verifying || 'Verifying identity...');
        setCapturedImage(null);
        setState('loading');
        
        try {
            // Real API Call: match identity by employee ID suffix
            const res = await AttendanceService.punchIdentityMatch(phoneSuffix) as unknown as any[];
            
            if (res && res.length > 1) {
                // Multiple matches
                setMatchedIdentities(res);
                setState('identity_select');
            } else if (res && res.length === 1) {
                // Exact match
                const match = res[0];
                setCachedName(match.name);
                setEmployeeIdNumber(match.id_number);
                
                // Cache it
                localStorage.setItem('attendance_employee_name', match.name);
                if (match.employee_no) {
                    localStorage.setItem('attendance_employee_no', match.employee_no);
                    localStorage.removeItem('attendance_employee_id_number');
                }
                
                setState('ready');
            } else {
                throw new Error("No employee found");
            }
        } catch (err: any) {
            // Check specific business error codes based on response.go definitions
            const code = err.response?.data?.code;
            
            if (code === 2008 || err.response?.status === 404) {
                showToast(t.attendance.toast_employee_not_found || "We couldn't find an employee with this ID number.");
            } else {
                const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_identity_not_found || 'Identity not found. Are you enrolled?');
                showToast(friendlyMsg);
            }
            
            setState('identity_check');
        }
    };

    const handleSelectIdentity = (match: any) => {
        setCachedName(match.name);
        setEmployeeIdNumber(match.id_number);
        
        // Cache it
        localStorage.setItem('attendance_employee_name', match.name);
        if (match.employee_no) {
            localStorage.setItem('attendance_employee_no', match.employee_no);
            localStorage.removeItem('attendance_employee_id_number');
        }
        
        setState('ready');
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
            const employeeNo = localStorage.getItem('attendance_employee_no') || '';
            const idNum = employeeIdNumber || localStorage.getItem('attendance_employee_id_number');
            if (!employeeNo && !idNum) throw new Error("Missing employee identity");

            await AttendanceService.punchIn({
                employee_no: employeeNo || undefined,
                id_number: idNum,
                punch_type: punchType, // Uses the state selected by user ('in' or 'out')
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
                showToast(t.attendance.toast_system_busy || 'System is busy. Switched to fast photo punch-in mode.');
                setState('fallback');
                return;
            }

            // Handle other errors
            const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_punch_failed || 'Failed to punch in');
            showToast(friendlyMsg);
            
            // If it's a face verification failure, increment fail count
            if (friendlyMsg.includes('face verification failed') || friendlyMsg.includes('liveness') || err.response?.status === 401) {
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
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { 
                        facingMode: 'user',
                        frameRate: { ideal: 30, min: 24 } 
                    } 
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setIsCameraActive(true);
                }
            } catch (err: any) {
                console.error("Camera access denied", err);
                setIsCameraActive(false);
                
                if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    showToast(t.attendance.toast_camera_denied || "Camera access is blocked. Please tap the lock icon in the address bar to allow camera access.");
                } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                    showToast(t.attendance.toast_no_camera || "No camera found. A front-facing camera is required.");
                } else {
                    showToast((t.attendance.toast_camera_failed || "Failed to access camera: ") + err.message);
                }
                
                // Keep them in liveness state so they can see the error and the retry/cancel buttons
            }
        } else {
            setIsCameraActive(false);
            showToast(t.attendance.toast_camera_unsupported || "Your browser does not support camera access. Please use a modern browser like Safari or Chrome.");
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            setIsCameraActive(false);
        }
    };

    const handlePunch = async () => {
        // Based on config, decide what UI to show
        const mode = getEffectiveMode();
        
        // 1. Check Location Permission if required
        // We already checked location on mount, but let's see if it was denied and we strictly need it
        if (punchConfig?.require_location && locationState.status === 'denied') {
            showToast(t.attendance.toast_location_denied || 'Location access is required. Please enable it in your browser settings.');
            return; // Abort and stay in ready state
        }

        // 2. CHECK CAMERA PERMISSION FIRST before deciding UI (if mode requires camera)
        if (mode === 'liveness_active' || mode === 'photo') {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { 
                        facingMode: 'user',
                        frameRate: { ideal: 30, min: 24 } 
                    } 
                });
                // Immediately stop the track, we just wanted to check permission
                stream.getTracks().forEach(track => track.stop());
            } catch (err: any) {
                console.error("Camera access denied before starting punch", err);
                
                if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    showToast(t.attendance.toast_camera_denied || "Camera access is blocked. Please tap the lock icon in the address bar to allow camera access.");
                } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                    showToast(t.attendance.toast_no_camera || "No camera found. A front-facing camera is required.");
                } else {
                    showToast((t.attendance.toast_camera_failed || "Failed to access camera: ") + err.message);
                }
                
                // Abort and stay in ready state so user can fix permission and try again
                return; 
            }
        }
        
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
            const employeeNo = localStorage.getItem('attendance_employee_no') || '';
            const idNum = employeeIdNumber || localStorage.getItem('attendance_employee_id_number');
            if (!employeeNo && !idNum) throw new Error("Missing employee identity");

            await AttendanceService.punchIn({
                employee_no: employeeNo || undefined,
                id_number: idNum || undefined,
                punch_type: punchType,
                liveness_task_id: taskId, // Send task ID instead of file
                latitude,
                longitude
            });
            
            setState('success');
            sessionStorage.setItem('punch_fail_count', '0');
        } catch (err: any) {
            const friendlyMsg = getFriendlyErrorMessage(err, 'Failed to punch in');
            showToast(friendlyMsg);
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
        reader.onloadend = async () => {
            const base64Image = reader.result as string;
            setCapturedImage(base64Image);
            
            // 4. Perform Face Quality Check before submitting (same as Enrollment)
            try {
                const res = await fetch(base64Image);
                const blob = await res.blob();
                
                setLoadingText('Analyzing facial features...');
                const detectRes = await AttendanceService.checkFaceQuality(blob) as any;
                
                if (!detectRes || !detectRes.has_face) {
                    throw new Error(t.attendance.toast_face_not_found || "No face detected. Please ensure your face is clearly visible.");
                }
                if (detectRes.face_count > 1) {
                    throw new Error(t.attendance.toast_multiple_faces || "Multiple faces detected. Please ensure only one face is in the frame.");
                }
                
                // If face check passed, proceed to punch
                setLoadingText('Submitting punch record...');
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => executePunchIn(position.coords.latitude, position.coords.longitude, null, base64Image),
                        (error) => executePunchIn(0, 0, null, base64Image),
                        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
                    );
                } else {
                    executePunchIn(0, 0, null, base64Image);
                }

            } catch (err: any) {
                console.error("Face quality check failed", err);
                const friendlyMsg = getFriendlyErrorMessage(err, "Face check failed. Please ensure good lighting and try again.");
                showToast(friendlyMsg);
                setState('fallback'); // Return to fallback screen to retake
            }
        };
        reader.readAsDataURL(file);
    };

    // Helper to determine the effective punch mode
    const getEffectiveMode = () => {
        if (!punchConfig) return 'photo'; // default fallback
        
        // Spec 3.2.1: Always fallback to photo mode if location check failed (when required)
        if (punchConfig.require_location && locationState.status === 'denied') {
            return 'photo';
        }
        
        return punchConfig.punch_mode || 'photo';
    };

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
                        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover transform -scale-x-100" />
                        <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
                        {/* Overlay guidelines */}
                        <div className="absolute inset-0 border-[10px] border-white/60 rounded-full pointer-events-none"></div>
                        
                        {/* Circular Progress Overlay */}
                        {livenessState === 'recording' && countdown === 0 && (
                            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: 'rotate(-90deg)' }} viewBox="0 0 256 256">
                                <circle 
                                    cx="128" 
                                    cy="128" 
                                    r="124" 
                                    fill="none" 
                                    stroke="rgba(59, 130, 246, 0.8)" 
                                    strokeWidth="8"
                                    strokeDasharray="779.11" /* 2 * Math.PI * 124 approx 779.11 */
                                    strokeDashoffset={779.11 - (779.11 * smoothProgress) / 100}
                                    className="transition-all duration-100 ease-linear"
                                />
                            </svg>
                        )}
                        
                        {/* Loading / Uploading Overlay */}
                        {(livenessState === 'uploading' || livenessState === 'verifying') && (
                            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-fade-in">
                                <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mb-3"></div>
                                <div className="text-white font-bold tracking-wider">
                                    {livenessState === 'uploading' ? (t.attendance.loading_processing || 'Uploading...') : (t.attendance.title_verifying || 'Verifying...')}
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <button 
                        onClick={() => { stopCamera(); setState('ready'); }}
                        className="text-slate-500 underline mt-4"
                    >
                        {t.attendance.btn_cancel || 'Cancel'}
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
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">{t.attendance.toast_liveness_failed || 'Verification Failed'}</h2>
                    <p className="text-slate-500 text-center mb-8 px-4">
                        {t.attendance.liveness_failed_desc || "We couldn't verify your live actions. Please ensure good lighting and follow the instructions carefully."}
                    </p>
                    
                    <div className="w-full space-y-4 px-4">
                        <button 
                            onClick={handlePunch}
                            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
                        >
                            {t.attendance.btn_retry || 'Retry'}
                        </button>
                        
                        <button 
                            onClick={() => setState('fallback')}
                            className="w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors border border-slate-300"
                        >
                            {t.attendance.btn_use_fallback || 'Use Manual Fallback (Photo)'}
                        </button>
                        
                        <button 
                            onClick={() => setState('ready')}
                            className="w-full text-slate-500 py-2 font-medium hover:text-slate-700 transition-colors"
                        >
                            {t.attendance.btn_cancel || 'Cancel'}
                        </button>
                    </div>
                </div>
            )}
            {/* My Records State */}
            {state === 'records' && (
                <div className="w-full max-w-md mx-auto flex flex-col items-center animate-fade-in pt-2">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">{t.attendance.title_my_records || 'My Records'}</h2>
                    {localStorage.getItem('attendance_employee_no') && (
                        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium mb-4 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            {t.attendance.label_employee_id || 'Employee ID'}: {localStorage.getItem('attendance_employee_no')}
                        </div>
                    )}
                    
                    {/* Filters */}
                    <div className="w-full flex gap-2 mb-4 px-1">
                        <input 
                            type="month" 
                            value={recordsYearMonth}
                            onChange={(e) => {
                                setRecordsYearMonth(e.target.value);
                                fetchMyRecords(e.target.value);
                            }}
                            className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                        />
                        <select 
                            value={recordsFilterStatus}
                            onChange={(e) => setRecordsFilterStatus(e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                        >
                            <option value="all">{t.attendance.filter_all_status || 'All Status'}</option>
                            <option value="success">{t.attendance.status_normal || 'Normal'}</option>
                            <option value="failed">{t.attendance.status_exception || 'Exception'}</option>
                            <option value="requires_review">{t.attendance.filter_requires_review || 'Requires Review'}</option>
                        </select>
                    </div>
                    
                    <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
                        {loadingRecords ? (
                            <div className="p-8 flex justify-center">
                                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : myRecords.length === 0 ? (
                            <div className="p-8 text-center text-slate-500">{t.attendance.no_records || 'No punch records found.'}</div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {/* Group and render records */}
                                {(() => {
                                    // 1. Filter
                                    const filtered = myRecords.filter(r => {
                                        if (recordsFilterStatus !== 'all') {
                                            if (recordsFilterStatus === 'success' && r.status !== 'success') return false;
                                            if (recordsFilterStatus === 'failed' && r.status !== 'failed') return false;
                                            if (recordsFilterStatus === 'requires_review' && r.status !== 'requires_review') return false;
                                        }
                                        return true;
                                    });

                                    if (filtered.length === 0) return <div className="p-8 text-center text-slate-500">{t.attendance.no_records || 'No records found.'}</div>;

                                    // 2. Group by Date
                                    const grouped: Record<string, any[]> = {};
                                    filtered.forEach(r => {
                                        const dateObj = new Date(r.punch_time);
                                        const dateKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth()+1).padStart(2,'0')}-${String(dateObj.getDate()).padStart(2,'0')}`;
                                        if (!grouped[dateKey]) grouped[dateKey] = [];
                                        grouped[dateKey].push(r);
                                    });

                                    // 3. Render
                                    let globalIndex = 0;
                                    return Object.entries(grouped).map(([dateKey, dayRecords]) => (
                                        <div key={dateKey} className="w-full">
                                            {/* Date Header */}
                                            <div className="bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500 sticky top-0 z-10 border-b border-slate-100">
                                                {new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang === 'zh' ? 'zh-CN' : lang === 'th' ? 'th-TH' : lang === 'id' ? 'id-ID' : 'ms-MY', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(dateKey))}
                                            </div>
                                            {/* Day Records */}
                                            <div className="divide-y divide-slate-50">
                                                {dayRecords.map((r) => {
                                                    const currentIndex = globalIndex++;
                                                    const isExpanded = expandedRecordIdx === currentIndex;
                                                    
                                                    return (
                                                        <div key={r.id || currentIndex} className="flex flex-col transition-colors">
                                                            {/* Summary Row (Clickable) */}
                                                            <div 
                                                                onClick={() => setExpandedRecordIdx(isExpanded ? null : currentIndex)}
                                                                className="p-4 flex justify-between items-center hover:bg-slate-50 cursor-pointer active:bg-slate-100 transition-colors"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className={`w-2 h-2 rounded-full ${r.status === 'success' ? 'bg-emerald-500' : r.status === 'requires_review' ? 'bg-amber-500' : 'bg-rose-500'}`}></div>
                                                                    <div className="flex flex-col">
                                                                        <span className="font-bold text-slate-800 text-lg tracking-tight">
                                                                            {new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang === 'zh' ? 'zh-CN' : lang === 'th' ? 'th-TH' : lang === 'id' ? 'id-ID' : 'ms-MY', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(r.punch_time))}
                                                                        </span>
                                                                        <span className="text-xs font-medium text-slate-500">
                                                                            {r.punch_type === 'in' ? (t.attendance.filter_punch_in || 'Punch In') : (t.attendance.filter_punch_out || 'Punch Out')}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3 text-slate-400">
                                                                    {r.status !== 'success' && (
                                                                        <span className={`text-xs font-bold px-2 py-1 rounded-md ${r.status === 'requires_review' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                                                                            {r.status === 'requires_review' ? 'Reviewing' : 'Exception'}
                                                                        </span>
                                                                    )}
                                                                    <svg className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                                    </svg>
                                                                </div>
                                                            </div>
                                                            
                                                            {/* Expanded Details */}
                                                            {isExpanded && (
                                                                <div className="bg-slate-50/80 px-4 pb-4 pt-1 animate-fade-in text-sm border-t border-slate-100">
                                                                    <div className="space-y-3 mt-2">
                                                                        {r.location_address && (
                                                                            <div className="flex items-start gap-2">
                                                                                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                                                                                <span className="text-slate-600">{r.location_address}</span>
                                                                            </div>
                                                                        )}
                                                                        <div className="flex items-center gap-2">
                                                                            <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                                                                            <span className="text-slate-600">
                                                                                {t.attendance.label_device || 'Device'}: {r.punch_method === 'fallback_photo' ? 'Photo Fallback' : 'Liveness AI'}
                                                                            </span>
                                                                        </div>
                                                                        {r.photo_url && (
                                                                            <div className="mt-3">
                                                                                <div className="text-xs text-slate-400 mb-1">{t.attendance.label_photo || 'Photo'}:</div>
                                                                                <img src={r.photo_url} alt="Punch capture" className="w-24 h-24 object-cover rounded-lg border border-slate-200 shadow-sm" />
                                                                            </div>
                                                                        )}
                                                                        {r.status === 'failed' && (
                                                                            <button className="mt-3 w-full py-2 bg-white border border-rose-200 text-rose-600 font-bold rounded-lg hover:bg-rose-50 transition-colors flex items-center justify-center gap-2">
                                                                                <AlertCircle className="w-4 h-4" />
                                                                                {t.attendance.label_appeal || 'Appeal'}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ));
                                })()}
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={() => setState('ready')}
                        className="w-full max-w-xs bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30 mb-8"
                    >
                        Back to Punch
                    </button>
                </div>
            )}

            {/* Custom Toast - Moved to bottom with better styling, updated for wrapping long messages */}
            {toastState.text && (
                <div className="absolute bottom-10 left-4 right-4 z-50 animate-fade-in">
                    <div className={`${toastState.isError ? 'bg-rose-600/95 border-rose-500/20 text-white' : 'bg-slate-900/95 border-white/10 text-white'} backdrop-blur px-4 py-3.5 rounded-2xl shadow-2xl text-sm flex items-start gap-3 border mx-auto max-w-sm w-full`}>
                        {toastState.isError ? (
                            <svg className="w-5 h-5 text-white/90 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        )}
                        <span className="leading-relaxed whitespace-normal break-words">{toastState.text}</span>
                    </div>
                </div>
            )}
            {/* Background Decorations */}
            <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-blue-100 to-transparent opacity-50 pointer-events-none" />

            {/* Header / Time */}
            <div className="pt-12 pb-8 px-6 text-center relative z-10 mt-6">
                {/* View Records Button - Visible when user is identified */}
                {selfServiceEnabled && employeeIdNumber && state !== 'records' && state !== 'identity_check' && state !== 'identity_select' && (
                    <button 
                        onClick={() => {
                            fetchMyRecords();
                            setState('records');
                        }}
                        className="absolute top-6 left-6 p-2 bg-white/80 backdrop-blur-md border border-slate-200 text-slate-600 rounded-full shadow-sm hover:bg-slate-50 transition-all z-20 group flex items-center justify-center"
                        title={t.attendance.title_my_records || 'My Records'}
                    >
                        <svg className="w-5 h-5 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                    </button>
                )}

                <div className="text-5xl font-light text-slate-800 tracking-tight tabular-nums flex justify-center items-baseline">
                    <span>{currentTime.getHours().toString().padStart(2, '0')}:{currentTime.getMinutes().toString().padStart(2, '0')}</span>
                    <span className="text-2xl text-slate-400 ml-1">
                        :{currentTime.getSeconds().toString().padStart(2, '0')}
                    </span>
                </div>
                <div className="text-slate-500 mt-2 font-medium">
                    {new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang === 'zh' ? 'zh-CN' : lang === 'th' ? 'th-TH' : lang === 'id' ? 'id-ID' : 'ms-MY', { weekday: 'long', month: 'long', day: 'numeric' }).format(currentTime)}
                </div>
                <div className={`mt-3 text-xs inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${locationState.status === 'ready' || locationState.status === 'not_required' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {locationState.status === 'ready' || locationState.status === 'not_required' ? (
                        <MapPin className="w-3.5 h-3.5" />
                    ) : (
                        <MapPinOff className="w-3.5 h-3.5" />
                    )}
                    {getDisplayLocationText()}
                </div>
            </div>

            {/* Main Content Area based on State Machine */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 w-full">
                
                {state === 'identity_check' && (
                    <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
                        <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-500 mb-6 border border-slate-100">
                            <UserCheck className="w-10 h-10" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">{t.attendance.title_identify || 'Identify Yourself'}</h2>
                        <p className="text-slate-500 text-sm text-center mb-8">{t.attendance.desc_identify || 'Enter the last 4 digits of your Employee ID to verify your identity.'}</p>
                        
                        <form 
                            onSubmit={(e) => { e.preventDefault(); handleIdentify(); }}
                            className="w-full"
                        >
                            <input 
                                type="tel" 
                                maxLength={4}
                                value={phoneSuffix}
                                onChange={(e) => setPhoneSuffix(e.target.value)}
                                placeholder={t.attendance.placeholder_4_digits || "e.g. 5678"} 
                                className="w-full text-center text-2xl tracking-[0.5em] font-bold border-slate-200 rounded-xl py-4 focus:ring-blue-500 focus:border-blue-500 shadow-sm" 
                            />
                            <button 
                                type="submit"
                                disabled={phoneSuffix.length !== 4}
                                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-4 hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {t.attendance.btn_confirm_identity || 'Confirm Identity'}
                            </button>
                        </form>
                    </div>
                )}

                {state === 'identity_select' && (
                    <div className="w-full max-w-sm animate-fade-in flex flex-col items-center">
                        <h2 className="text-xl font-bold text-slate-900 mb-2">{t.attendance.title_multiple_matches || 'Multiple Matches Found'}</h2>
                        <p className="text-slate-500 text-sm text-center mb-6">{t.attendance.desc_multiple_matches || 'Please select your identity from the list below.'}</p>
                        
                        <div className="w-full space-y-3 max-h-[26rem] overflow-y-auto pr-2">
                            {matchedIdentities.map((match, idx) => (
                                <button 
                                    key={idx}
                                    onClick={() => handleSelectIdentity(match)}
                                    className="w-full text-left bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex items-center justify-between"
                                >
                                    <div className="flex-1">
                                        <div className="font-bold text-slate-800 text-base">{maskMiddle(match.name, 2, 2)}</div>
                                        <div className="text-xs text-slate-500 mt-2 space-y-1">
                                            {match.employee_no && (
                                                <div className="flex"><span className="inline-block w-16 text-slate-400 font-medium">Emp No:</span> <span className="font-mono">{maskMiddle(match.employee_no, 2, 2)}</span></div>
                                            )}
                                            {match.phone && (
                                                <div className="flex"><span className="inline-block w-16 text-slate-400 font-medium">Phone:</span> <span className="font-mono">{maskMiddle(match.phone, 3, 3)}</span></div>
                                            )}
                                            {match.id_number && (
                                                <div className="flex"><span className="inline-block w-16 text-slate-400 font-medium">ID No:</span> <span className="font-mono">{maskMiddle(match.id_number, 4, 4)}</span></div>
                                            )}
                                        </div>
                                    </div>
                                    <UserCheck className="w-6 h-6 text-blue-500 opacity-50 shrink-0 ml-2" />
                                </button>
                            ))}
                        </div>
                        
                        <button 
                            onClick={() => setState('identity_check')}
                            className="text-slate-500 underline mt-6 text-sm"
                        >
                            {t.attendance.btn_back || 'Back'}
                        </button>
                    </div>
                )}

                {state === 'ready' && (
                    <div className="w-full max-w-sm flex flex-col items-center animate-fade-in">
                        <h2 className="text-xl text-slate-500 mb-1">{t.attendance.welcome_back || 'Welcome back,'}</h2>
                        <p className="text-2xl font-bold text-slate-800 mb-8">{cachedName}</p>

                        <div className="flex bg-slate-200/50 p-1 rounded-full mb-8 shadow-inner">
                            <button
                                onClick={() => setPunchType('in')}
                                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${punchType === 'in' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                {t.attendance.filter_punch_in || 'Punch In'}
                            </button>
                            <button
                                onClick={() => setPunchType('out')}
                                className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${punchType === 'out' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                {t.attendance.filter_punch_out || 'Punch Out'}
                            </button>
                        </div>

                        <button 
                            onClick={handlePunch}
                            disabled={!isLocationReady || loadingRecords}
                            className={`group relative w-48 h-48 rounded-full text-white font-bold text-2xl flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed border-4 border-white ${
                                punchType === 'in' 
                                ? 'bg-gradient-to-b from-blue-500 to-blue-600 shadow-[0_10px_40px_-10px_rgba(37,99,235,0.5)]' 
                                : 'bg-gradient-to-b from-orange-400 to-orange-500 shadow-[0_10px_40px_-10px_rgba(249,115,22,0.5)]'
                            }`}
                        >
                            <ScanFace className="w-10 h-10 mb-2 opacity-90 group-hover:scale-110 transition-transform" />
                            <span className="relative z-10">{punchType === 'in' ? (t.attendance.filter_punch_in || 'Punch In') : (t.attendance.filter_punch_out || 'Punch Out')}</span>
                            <div className={`absolute inset-0 rounded-full border-[12px] animate-pulse pointer-events-none ${
                                punchType === 'in' ? 'border-blue-500/20' : 'border-orange-500/20'
                            }`}></div>
                        </button>

                        <button 
                            onClick={handleSwitchIdentity}
                            className="mt-6 text-sm text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            {t.attendance.switch_user || 'Not'} {cachedName}? {t.attendance.switch_user_action || 'Switch user'}
                        </button>
                    </div>
                )}

                {state === 'liveness' && getEffectiveMode() !== 'liveness_active' && (
                    <div className="w-full max-w-sm flex flex-col items-center mx-auto animate-fade-in">
                        <h2 className="text-xl font-bold text-slate-800 mb-2">{t.attendance.title_face_verification || 'Face Verification'}</h2>
                        <p className="text-slate-500 mb-8 text-center text-sm">{t.attendance.desc_face_verification || 'Please position your face in the circle to punch in.'}</p>
                        
                        <div className="w-64 h-64 rounded-full border-4 border-dashed border-blue-400 bg-slate-100 flex items-center justify-center relative overflow-hidden mb-8 shadow-xl">
                            <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover transform -scale-x-100" />
                            <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
                            {/* Overlay guidelines */}
                            <div className="absolute inset-0 border-[10px] border-white/60 rounded-full pointer-events-none"></div>
                            <canvas ref={canvasRef} className="hidden" />
                        </div>

                        <button 
                            onClick={isCameraActive ? captureAndSubmitLiveness : startCamera}
                            className={`w-full text-white py-4 rounded-2xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${isCameraActive ? 'bg-blue-600 shadow-blue-600/30 hover:bg-blue-700 active:scale-95' : 'bg-slate-400 shadow-slate-400/30 hover:bg-slate-500'}`}
                        >
                            {isCameraActive ? (t.attendance.btn_verify_punch_in || 'Verify & Punch In') : (t.attendance.btn_enable_camera_punch_in || 'Enable Camera to Punch In')}
                        </button>
                        
                        <button 
                            onClick={() => {
                                stopCamera();
                                setState('ready');
                            }}
                            className="mt-6 text-sm text-slate-500 hover:text-slate-700 transition-colors font-medium"
                        >
                            {t.attendance.btn_cancel || 'Cancel'}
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
                        <h2 className="text-xl font-bold text-slate-900 mb-2">{t.attendance.title_poor_lighting || 'Poor Lighting Condition'}</h2>
                        <p className="text-slate-500 text-center mb-8 px-4">{t.attendance.desc_poor_lighting || "We couldn't recognize your face clearly. Please take a photo of your surroundings to complete the punch-in."}</p>
                        
                        <div className="w-full relative">
                            {/* Hidden file input for native camera */}
                            <input 
                                type="file" 
                                accept="image/*" 
                                capture="environment" 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" 
                                onChange={handleFallbackPhoto} 
                            />
                            <div className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30">
                                <Camera className="w-6 h-6" />
                                {t.attendance.btn_take_photo || 'Take Photo to Punch'}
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
                        <p className="text-slate-500 mt-2">{t.attendance.msg_wait_moment || 'Please wait a moment'}</p>
                    </div>
                )}

                {state === 'success' && (
                    <div className="w-full flex flex-col items-center animate-fade-in">
                        <div className="w-24 h-24 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/30">
                            <CheckCircle className="w-12 h-12" />
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">{t.attendance.title_success || 'Success!'}</h2>
                        <p className="text-slate-500 mb-8">{t.attendance.desc_punched_in_at || 'Punched in at '} {currentTime.getHours().toString().padStart(2, '0')}:{currentTime.getMinutes().toString().padStart(2, '0')}</p>
                        
                        <div className="w-full space-y-4 px-4">
                            <button 
                                onClick={() => setState('ready')}
                                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
                            >
                                {t.attendance.btn_done || 'Done'}
                            </button>
                            {selfServiceEnabled && (
                                <button 
                                    onClick={() => setState('records')}
                                    className="w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors border border-slate-300"
                                >
                                    {t.attendance.btn_view_records || 'View My Records'}
                                </button>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
