import React, { useState, useEffect, useRef } from 'react';
import { AttendanceService } from '../../services/attendance/api';
import { ApiClient } from '../../lib/api';
import { CONFIG } from '../../services/config';
import { useI18n } from '../../I18nContext';
import { CameraPunchView } from './punch/views/CameraPunchView';
import { FallbackView } from './punch/views/FallbackView';
import { usePunchBootstrap } from './punch/hooks/usePunchBootstrap';
import { usePunchClock } from './punch/hooks/usePunchClock';
import { useHeadlessLiveness } from './punch/hooks/useHeadlessLiveness';
import { usePunchLocation } from './punch/hooks/usePunchLocation';
import { usePunchSubmission } from './punch/hooks/usePunchSubmission';
import { usePunchToast } from './punch/hooks/usePunchToast';
import { IdentityCheckView } from './punch/views/IdentityCheckView';
import { IdentitySelectView } from './punch/views/IdentitySelectView';
import { LivenessActiveView } from './punch/views/LivenessActiveView';
import { LivenessFailedView } from './punch/views/LivenessFailedView';
import { LoadingView } from './punch/views/LoadingView';
import { PunchScaffold } from './punch/views/PunchScaffold';
import { PunchToast } from './punch/views/PunchToast';
import { ReadyView } from './punch/views/ReadyView';
import { RecordsView } from './punch/views/RecordsView';
import { SuccessView } from './punch/views/SuccessView';

type PunchState = 'init' | 'identity_check' | 'identity_select' | 'ready' | 'fallback' | 'success' | 'loading' | 'liveness' | 'liveness_failed' | 'records';

export const AttendancePunch: React.FC = () => {
    const { lang, t } = useI18n();
    const selfServiceEnabled = false;
    const [state, setState] = useState<PunchState>('init');
    const [phoneSuffix, setPhoneSuffix] = useState('');
    const [matchedIdentities, setMatchedIdentities] = useState<any[]>([]);
    const [myRecords, setMyRecords] = useState<any[]>([]);
    const [loadingRecords, setLoadingRecords] = useState(false);
    const [punchType, setPunchType] = useState<'in' | 'out'>('in'); // Add state for punch type
    const currentTime = usePunchClock();
    const { toastState, showToast } = usePunchToast();
    const { locationState, isLocationReady, getDisplayLocationText } = usePunchLocation(t, showToast);
    const { punchConfig, cachedName, setCachedName, employeeIdNumber, setEmployeeIdNumber } = usePunchBootstrap(setState);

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

    const {
        stopCamera,
        startCamera,
        getEffectiveMode,
        handlePunch,
        executePunchInWithTask,
        captureAndSubmitLiveness,
        handleFallbackPhoto,
    } = usePunchSubmission({
        t,
        punchConfig,
        locationStatus: locationState.status,
        employeeIdNumber,
        punchType,
        videoRef,
        canvasRef,
        showToast,
        getFriendlyErrorMessage,
        setState,
        setLoadingText,
        setCapturedImage,
        setIsCameraActive,
    });

    const {
        livenessState,
        livenessActions,
        currentActionIndex,
        countdown,
        smoothProgress,
        startHeadlessLiveness,
    } = useHeadlessLiveness({
        videoRef,
        punchConfig,
        t,
        showToast,
        getFriendlyErrorMessage,
        stopCamera,
        onLivenessPunch: (taskId) => {
            setLoadingText(t.attendance.loading_submitting || 'Submitting attendance record...');
            setState('loading');
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => executePunchInWithTask(position.coords.latitude, position.coords.longitude, taskId),
                    () => executePunchInWithTask(0, 0, taskId)
                );
            } else {
                executePunchInWithTask(0, 0, taskId);
            }
        },
        onLivenessFail: () => setState('liveness_failed'),
    });

    return (
        <PunchScaffold
            state={state}
            selfServiceEnabled={selfServiceEnabled}
            employeeIdNumber={employeeIdNumber}
            currentTime={currentTime}
            lang={lang}
            locationStateStatus={locationState.status}
            displayLocationText={getDisplayLocationText()}
            onOpenRecords={() => {
                fetchMyRecords();
                setState('records');
            }}
            recordsTitle={t.attendance.title_my_records || 'My Records'}
        >
            {state === 'liveness' && getEffectiveMode() === 'liveness_active' && (
                <LivenessActiveView
                    videoRef={videoRef}
                    livenessState={livenessState}
                    countdown={countdown}
                    currentActionIndex={currentActionIndex}
                    livenessActions={livenessActions}
                    actionLabels={actionLabels}
                    smoothProgress={smoothProgress}
                    onCancel={() => {
                        stopCamera();
                        setState('ready');
                    }}
                    t={t}
                />
            )}

            {state === 'liveness_failed' && (
                <LivenessFailedView
                    onRetry={() => { void handlePunch(startHeadlessLiveness); }}
                    onFallback={() => setState('fallback')}
                    onCancel={() => setState('ready')}
                    t={t}
                />
            )}

            {state === 'records' && (
                <RecordsView
                    t={t}
                    lang={lang}
                    employeeNo={localStorage.getItem('attendance_employee_no')}
                    recordsYearMonth={recordsYearMonth}
                    recordsFilterStatus={recordsFilterStatus}
                    setRecordsYearMonth={setRecordsYearMonth}
                    setRecordsFilterStatus={setRecordsFilterStatus}
                    fetchMyRecords={fetchMyRecords}
                    loadingRecords={loadingRecords}
                    myRecords={myRecords}
                    expandedRecordIdx={expandedRecordIdx}
                    setExpandedRecordIdx={setExpandedRecordIdx}
                    onBack={() => setState('ready')}
                />
            )}

            <PunchToast text={toastState.text} isError={toastState.isError} />

            {state === 'identity_check' && (
                <IdentityCheckView
                    phoneSuffix={phoneSuffix}
                    setPhoneSuffix={setPhoneSuffix}
                    onSubmit={handleIdentify}
                    t={t}
                />
            )}

            {state === 'identity_select' && (
                <IdentitySelectView
                    matchedIdentities={matchedIdentities}
                    onSelect={handleSelectIdentity}
                    onBack={() => setState('identity_check')}
                    maskMiddle={maskMiddle}
                    t={t}
                />
            )}

            {state === 'ready' && (
                <ReadyView
                    cachedName={cachedName}
                    punchType={punchType}
                    isLocationReady={isLocationReady}
                    loadingRecords={loadingRecords}
                    onPunchTypeChange={setPunchType}
                    onPunch={() => { void handlePunch(startHeadlessLiveness); }}
                    onSwitchIdentity={handleSwitchIdentity}
                    t={t}
                />
            )}

            {state === 'liveness' && getEffectiveMode() !== 'liveness_active' && (
                <CameraPunchView
                    videoRef={videoRef}
                    canvasRef={canvasRef}
                    isCameraActive={isCameraActive}
                    onPrimary={isCameraActive ? captureAndSubmitLiveness : startCamera}
                    onCancel={() => {
                        stopCamera();
                        setState('ready');
                    }}
                    t={t}
                />
            )}

            {state === 'fallback' && <FallbackView onFileChange={handleFallbackPhoto} t={t} />}

            {state === 'loading' && <LoadingView capturedImage={capturedImage} loadingText={loadingText} t={t} />}

            {state === 'success' && (
                <SuccessView
                    selfServiceEnabled={selfServiceEnabled}
                    currentTime={currentTime}
                    onDone={() => setState('ready')}
                    onViewRecords={() => setState('records')}
                    t={t}
                />
            )}
        </PunchScaffold>
    );
};
