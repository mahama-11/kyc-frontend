import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceService } from '../../services/attendance/api';
import { useI18n } from '../../I18nContext';

export const AttendanceEnrollment: React.FC = () => {
    const { t } = useI18n();
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
    const navigate = useNavigate();
    
    // UI States
    const [isLoading, setIsLoading] = useState(false);
    const [idType, setIdType] = useState('id_card');
    const [idImage, setIdImage] = useState<File | null>(null);
    const [faceImage, setFaceImage] = useState<string | null>(null);
    const [faceCheckStatus, setFaceCheckStatus] = useState<'success' | 'failed' | null>(null);
    const [agreed, setAgreed] = useState(false);
    const [isCameraActive, setIsCameraActive] = useState(false);
    
    // Data States
    const [ocrData, setOcrData] = useState<any>({ id_number: '', name: '', phone: '' });
    const [sessionId, setSessionId] = useState('');
    const [rawOcrJson, setRawOcrJson] = useState('');

    // Existing enrollment state
    const [existingEnrollment, setExistingEnrollment] = useState<{
        name: string;
        id_number: string;
        employee_no?: string;
    } | null>(null);

    // Refs
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        // Save token to session storage immediately upon landing
        const token = new URLSearchParams(window.location.search).get('token');
        if (token) {
            sessionStorage.setItem('attendance_token', token);
        }
    }, []);

    // Stop camera when unmounting or changing steps
    useEffect(() => {
        return () => stopCamera();
    }, [step]);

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

    const [toastState, setToastState] = useState({ text: '', isError: true });
    const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

    const showToast = (msg: string, isError: boolean = true) => {
        setToastState({ text: msg, isError });
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }
        // Increased duration to 5s so users can actually read it
        toastTimerRef.current = setTimeout(() => {
            setToastState({ text: '', isError: false });
        }, 5000);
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
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        let file: File | undefined;
        try {
            file = e.target.files?.[0];
        } catch (err: any) {
            console.error("File access error", err);
            showToast(t.attendance.toast_invalid_image || "Failed to access file. Please check permissions.");
            return;
        }

        if (!file) return;
        
        // Basic file validation
        if (!file.type.startsWith('image/')) {
            showToast(t.attendance.toast_invalid_image || "Please select a valid image file.");
            // Reset input
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        // 10MB limit
        if (file.size > 10 * 1024 * 1024) {
            showToast(t.attendance.toast_image_size || "Image size must be less than 10MB.");
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        
        setIdImage(file);
        setIsLoading(true);
        
        try {
            // Real OCR Call
            const res = await AttendanceService.processOCR(file, idType) as any;
            const newFields = res.fields || {};
            setOcrData({ ...ocrData, ...newFields });
            setSessionId(res.session_id);
            setRawOcrJson(res.raw_json);
            
            // We NO LONGER check enrollment status here. 
            // The user might need to correct the OCR result first.
            // Enrollment check is moved to the "Continue" button action of Step 1.
            
            // Just move to the next state, but we don't change step yet until user confirms
            // Wait, step 1 is OCR upload. Step 2 is form verification.
            // The user verifies the form in Step 2.
            setStep(2);
        } catch (err: any) {
            const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_ocr_failed || "Failed to process ID card");
            showToast(friendlyMsg);
            setIdImage(null); // Reset image on failure
            if (fileInputRef.current) fileInputRef.current.value = '';
        } finally {
            setIsLoading(false);
        }
    };

    // Step 3: Capture Face
    const handleCaptureFace = async () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context?.drawImage(videoRef.current, 0, 0);
            
            const base64Image = canvasRef.current.toDataURL('image/jpeg');
            stopCamera();
            setFaceImage(base64Image); // Show the captured image immediately
            
            // Perform Face Quality Check immediately after capture
            setIsLoading(true);
            try {
                const res = await fetch(base64Image);
                const blob = await res.blob();
                
                const qualityRes = await AttendanceService.checkFaceQuality(blob) as any;
                // Backend returns FaceDetectResponse structure.
                // We should check if detection_results indicates a valid face.
                if (qualityRes.detection_results) {
                    if (qualityRes.detection_results.is_face_exist === 0) {
                        throw new Error(t.attendance.toast_face_not_found || "No face detected. Please ensure your face is clearly visible.");
                    }
                    // Can also check blur_score or face_num if required by business logic
                    if (qualityRes.detection_results.face_num > 1) {
                        throw new Error(t.attendance.toast_multiple_faces || "Multiple faces detected. Please ensure only one face is in the frame.");
                    }
                } else if (qualityRes.code !== 0) {
                     throw new Error(qualityRes.msg || qualityRes.message || "Face check failed: Please ensure your face is clearly visible.");
                }
                
                // Set the status to success for the UI overlay
                setFaceCheckStatus('success');
            } catch (err: any) {
                console.error("Face quality check failed", err);
                const friendlyMsg = getFriendlyErrorMessage(err, "Face check failed. Please ensure good lighting and try again.");
                
                // Keep the failed overlay and image so user can see why it failed
                setFaceCheckStatus('failed');
                showToast(friendlyMsg);
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleRetake = () => {
        setFaceImage(null);
        setFaceCheckStatus(null);
        startCamera();
    };

    const [countdown, setCountdown] = useState(3);

    const handleSubmit = async () => {
        setIsLoading(true);
        try {
            // Convert base64 to Blob for standard multipart/form-data upload
            const res = await fetch(faceImage as string);
            const blob = await res.blob();
            
            const enrollRes = await AttendanceService.submitEnrollment({
                session_id: sessionId,
                id_number: ocrData.id_number,
                name: ocrData.name,
                phone: ocrData.phone,
                id_type: idType,
                face_file: blob,
                final_fields: ocrData,
                raw_ocr_json: rawOcrJson
            });
            
            // Success! Save employee_no for quick punch-in and clear legacy id cache
            localStorage.setItem('attendance_employee_name', ocrData.name);
            localStorage.removeItem('attendance_employee_id_number');
            if (enrollRes.data && enrollRes.data.employee_no) {
                localStorage.setItem('attendance_employee_no', enrollRes.data.employee_no);
            }
            
            // Enter Success Step (Step 5)
            setStep(5);
            
            // Start countdown
            let time = 3;
            setCountdown(time);
            const timer = setInterval(() => {
                time -= 1;
                setCountdown(time);
                if (time <= 0) {
                    clearInterval(timer);
                    navigate('/attendance/punch' + window.location.search);
                }
            }, 1000);
            
        } catch (err: any) {
            // Handle specific business errors via HTTP status code or our custom internal code
            const code = err.response?.data?.code;
            
            // 409 Conflict or custom CodeAlreadyEnrolled (2009)
            if (err.response?.status === 409 || code === 2009) {
                showToast(t.attendance.toast_already_enrolled || "You are already enrolled! Redirecting to punch-in page...");
                
                // Cache employee_no anyway since we know who they are
                localStorage.setItem('attendance_employee_name', ocrData.name);
                localStorage.removeItem('attendance_employee_id_number');
                if (err.response?.data?.data?.employee_no) {
                    localStorage.setItem('attendance_employee_no', err.response.data.data.employee_no);
                }
                
                // Redirect after a short delay so they can read the toast
                setTimeout(() => {
                    navigate('/attendance/punch' + window.location.search);
                }, 2000);
            } else {
                const friendlyMsg = getFriendlyErrorMessage(err, t.attendance.toast_enroll_failed || 'Enrollment failed');
                showToast(friendlyMsg);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-white relative">
            <style>{`
                @keyframes popIn {
                    0% { transform: scale(0.5); opacity: 0; }
                    70% { transform: scale(1.1); opacity: 1; }
                    100% { transform: scale(1); opacity: 1; }
                }
                .animate-pop-in {
                    animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                }
            `}</style>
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
            {/* Header */}
            <div className="pt-8 pb-4 px-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
                <h1 className="text-xl font-bold text-slate-900">{t.attendance.title_welcome || "Welcome Onboard"}</h1>
                <div className="flex gap-1">
                    {[1, 2, 3].map(s => (
                        <div key={s} className={`h-1.5 w-6 rounded-full ${step >= s ? 'bg-blue-600' : 'bg-slate-200'}`} />
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 p-6 overflow-y-auto">
                {step === 1 && (
                    <div className="flex flex-col h-full animate-fade-in">
                        <h2 className="text-2xl font-bold mb-2">{t.attendance.title_identity || "Identity Verification"}</h2>
                        <p className="text-slate-500 mb-8">{t.attendance.desc_identity || "Please scan your ID card to quickly fill in your information."}</p>
                        
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                ref={fileInputRef} 
                                onChange={handleFileChange}
                            />
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className={`w-full aspect-[1.58] border-2 border-dashed ${idImage ? 'border-emerald-200 bg-emerald-50' : 'border-blue-200 bg-blue-50/50'} rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 transition-colors relative overflow-hidden group`}
                            >
                                {isLoading ? (
                                    <div className="flex flex-col items-center">
                                        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
                                        <span className="text-blue-600 font-medium">{t.attendance.extracting_info || "Extracting Info..."}</span>
                                    </div>
                                ) : idImage ? (
                                    <div className="flex flex-col items-center text-emerald-600">
                                        <svg className="w-12 h-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="font-medium">{t.attendance.image_uploaded || "Image Uploaded"}</span>
                                        <span className="text-xs mt-1 text-emerald-500 underline">{t.attendance.tap_to_retake || "Tap to retake"}</span>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                        <span className="font-medium text-blue-600">{t.attendance.tap_to_scan || "Tap to Scan ID Front"}</span>
                                    </>
                                )}
                            </div>
                            
                            <div className="mt-6 w-full relative">
                                <label className="block text-sm font-medium text-slate-700 mb-1">{t.attendance.document_type || "Document Type"}</label>
                                <select 
                                    value={idType}
                                    onChange={(e) => setIdType(e.target.value)}
                                    className="w-full border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 py-3 px-4 appearance-none shadow-sm text-slate-700"
                                >
                                    <option value="id_card">National ID</option>
                                    <option value="passport">Passport</option>
                                    <option value="driver_license">Driving License</option>
                                    <option value="vehicle_license">Vehicle License</option>
                                    <option value="bank_card">Bank Card</option>
                                    <option value="business_license">Business License</option>
                                    <option value="vat_certificate">VAT Certificate</option>
                                    <option value="NPWP">NPWP</option>
                                    <option value="general">General Document</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 top-6 flex items-center px-4 pointer-events-none text-slate-500">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={() => {
                                if (!idImage) return showToast(t.attendance.toast_upload_first || "Please upload an ID image first");
                                setStep(2);
                            }}
                            disabled={!idImage || isLoading}
                            className="mt-8 w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50"
                        >
                            {t.attendance.btn_continue || "Continue"}
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="flex flex-col h-full animate-fade-in">
                        <h2 className="text-2xl font-bold mb-2">{t.attendance.title_verify || "Verify Information"}</h2>
                        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm mb-6 flex items-start">
                            <svg className="w-5 h-5 text-amber-500 mr-2 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {t.attendance.desc_verify || "Please verify the OCR extracted info. You can modify any incorrect fields directly."}
                        </div>

                        <div className="space-y-5 flex-1">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {t.attendance.label_id_number || "ID Number"} <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        value={ocrData.id_number || ''}
                                        onChange={(e) => setOcrData({...ocrData, id_number: e.target.value})}
                                        className={`w-full border ${!ocrData.id_number ? 'border-red-300' : 'border-slate-200'} rounded-lg pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 py-3 px-4 shadow-sm`} 
                                    />
                                    {ocrData.id_number && (
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                            <svg className="h-5 w-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {t.attendance.label_full_name || "Full Name"} <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        value={ocrData.name || ''}
                                        onChange={(e) => setOcrData({...ocrData, name: e.target.value})}
                                        className={`w-full border ${!ocrData.name ? 'border-red-300' : 'border-slate-200'} rounded-lg pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 py-3 px-4 shadow-sm`} 
                                    />
                                    {ocrData.name && (
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                            <svg className="h-5 w-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {t.attendance.label_phone || "Phone Number (Required for Punch-in)"} <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input 
                                        type="tel" 
                                        value={ocrData.phone || ''}
                                        onChange={(e) => setOcrData({...ocrData, phone: e.target.value.replace(/\D/g, '')})}
                                        placeholder={t.attendance.placeholder_phone || "e.g. 0812345678"} 
                                        className={`w-full border ${(!ocrData.phone || ocrData.phone.length < 4) ? 'border-red-300' : 'border-slate-200'} rounded-lg pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 py-3 px-4 shadow-sm`} 
                                    />
                                    {ocrData.phone && ocrData.phone.length >= 4 && (
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                            <svg className="h-5 w-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                                {(!ocrData.phone || ocrData.phone.length < 4) && (
                                    <p className="text-xs text-red-500 mt-1">{t.attendance.error_phone_length || "Must be at least 4 digits"}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button onClick={() => setStep(1)} className="w-1/3 py-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">{t.attendance.btn_back || "Back"}</button>
                            <button 
                            onClick={async () => {
                                if (!ocrData.id_number || !ocrData.name) return showToast(t.attendance.toast_id_name_required || "ID Number and Name are required");
                                if (!ocrData.phone || ocrData.phone.length < 4) return showToast(t.attendance.toast_phone_required || "A valid phone number (min 4 digits) is required");
                                
                                // Perform the enrollment check HERE, after the user has verified/corrected the OCR data
                                setIsLoading(true);
                                try {
                                    // Use checkEnrollmentStatus properly without unpacking manually if interceptor does it
                                    // Notice: same interceptor logic applies here as in punch config
                                    const checkResRaw = await AttendanceService.checkEnrollmentStatus(ocrData.id_number) as any;
                                    let checkRes = checkResRaw;
                                    if (checkResRaw && checkResRaw.data !== undefined && checkResRaw.enrolled === undefined) {
                                        checkRes = checkResRaw.data;
                                    }

                                    if (checkRes && checkRes.enrolled) {
                                        // Show confirmation step for existing enrollment
                                        setExistingEnrollment({
                                            name: ocrData.name || '',
                                            id_number: ocrData.id_number,
                                            employee_no: checkRes.employee_no
                                        });
                                        setStep(4);
                                        return;
                                    }
                                    
                                    // If not enrolled, proceed to Face Capture (Step 3)
                                    // PRE-CHECK CAMERA PERMISSION BEFORE MOVING TO STEP 3
                                    try {
                                        const stream = await navigator.mediaDevices.getUserMedia({ 
                                            video: { facingMode: 'user', frameRate: { ideal: 30, min: 24 } } 
                                        });
                                        // Immediately stop the track, we just wanted to check permission
                                        stream.getTracks().forEach(track => track.stop());
                                    } catch (err: any) {
                                        console.error("Camera access denied before step 3", err);
                                        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                                            showToast(t.attendance.toast_camera_denied || "Camera access is blocked. Please tap the lock icon in the address bar to allow camera access.");
                                        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                                            showToast(t.attendance.toast_no_camera || "No camera found. A front-facing camera is required.");
                                        } else {
                                            showToast((t.attendance.toast_camera_failed || "Failed to access camera: ") + err.message);
                                        }
                                        return; // Abort and stay on Step 2
                                    }

                                    setStep(3);
                                    setTimeout(startCamera, 100);
                                } catch (checkErr: any) {
                                    console.error("Could not check enrollment status", checkErr);
                                    // If network error/timeout/500, we should halt and notify user, not blindly proceed.
                                    const friendlyMsg = getFriendlyErrorMessage(checkErr, "Failed to check enrollment status. Please try again.");
                                    showToast(friendlyMsg);
                                } finally {
                                    setIsLoading(false);
                                }
                            }} 
                            className="w-2/3 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors"
                        >
                                {t.attendance.btn_next_face || "Next: Face Capture"}
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="flex flex-col h-full animate-fade-in">
                        <h2 className="text-2xl font-bold mb-2">{t.attendance.title_face || "Face Enrollment"}</h2>
                        
                        <div className="flex-1 flex flex-col items-center justify-center mt-2">
                            <div className="mb-4 text-center">
                                <p className="text-lg text-slate-800 font-bold">{t.attendance.instruction_look_straight || "Please look straight at the camera"}</p>
                                <p className="text-sm text-slate-500 mt-1">{t.attendance.instruction_good_lighting || "Ensure good lighting"}</p>
                            </div>
                            <div className="w-56 h-56 md:w-64 md:h-64 rounded-full border-4 border-dashed border-blue-400 bg-slate-100 flex items-center justify-center relative overflow-hidden mb-6 shadow-xl">
                                {!faceImage ? (
                                    <>
                                        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover transform -scale-x-100" />
                                        <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
                                        {/* Overlay guidelines */}
                                        <div className="absolute inset-0 border-[10px] border-white/60 rounded-full pointer-events-none"></div>
                                    </>
                                ) : (
                                    <>
                                        <img src={faceImage} alt="Captured face" className="w-full h-full object-cover transform -scale-x-100" />
                                        {faceCheckStatus === 'success' && (
                                            <div className="absolute inset-0 bg-emerald-500/20 backdrop-blur-[2px] flex items-center justify-center pointer-events-none animate-fade-in">
                                                <svg className="w-16 h-16 text-white drop-shadow-md animate-pop-in" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                        )}
                                        {faceCheckStatus === 'failed' && (
                                            <div className="absolute inset-0 bg-rose-500/20 backdrop-blur-[2px] flex items-center justify-center pointer-events-none animate-fade-in">
                                                <svg className="w-16 h-16 text-rose-600 drop-shadow-md animate-pop-in" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </div>
                                        )}
                                    </>
                                )}
                                <canvas ref={canvasRef} className="hidden" />
                            </div>

                            {/* Camera Controls */}
                            <div className="mt-2 mb-2">
                                {!faceImage ? (
                                    <button 
                                        onClick={isCameraActive ? handleCaptureFace : startCamera}
                                        className={`px-8 py-3 font-bold rounded-full transition-all shadow-md ${isCameraActive ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}
                                    >
                                        {isCameraActive ? (t.attendance.btn_capture_face || "Capture Face") : (t.attendance.btn_enable_camera || "Enable Camera")}
                                    </button>
                                ) : (
                                    <button 
                                        onClick={handleRetake}
                                        className="px-8 py-3 bg-slate-100 text-slate-600 font-bold rounded-full hover:bg-slate-200 transition-colors shadow-sm"
                                    >
                                        {t.attendance.btn_retake_photo || "Retake Photo"}
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="mt-auto mb-4">
                            <label className="flex items-start gap-3 cursor-pointer p-3 bg-slate-50 rounded-lg border border-slate-100">
                                <input 
                                    type="checkbox" 
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" 
                                />
                                <span className="text-sm text-slate-600 leading-tight">
                                    {t.attendance.privacy_agreement_prefix || "I have read and agree to the "}
                                    <a 
                                        href="/privacy" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-blue-600 font-medium hover:underline"
                                        onClick={(e) => e.stopPropagation()} // Prevent checking the box when clicking the link
                                    >
                                        {t.attendance.privacy_agreement_link || "Privacy & Biometric Data Processing Agreement"}
                                    </a>.
                                </span>
                            </label>
                        </div>

                        <button 
                            onClick={() => {
                                if (!agreed) {
                                    showToast(t.attendance.toast_agree_privacy || "Please read and agree to the Privacy Agreement before submitting");
                                    return;
                                }
                                handleSubmit();
                            }}
                            disabled={isLoading || !faceImage || faceCheckStatus === 'failed'}
                            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (t.attendance.btn_enrolling || "Enrolling...") : (t.attendance.btn_submit_complete || "Submit & Complete")}
                        </button>
                    </div>
                )}

                {/* Step 4: Already Enrolled Confirmation */}
                {step === 4 && existingEnrollment && (
                    <div className="flex flex-col h-full animate-fade-in items-center pt-8">
                        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-6">
                            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold mb-2 text-center">{t.attendance.title_already_enrolled || "Already Enrolled"}</h2>
                        <p className="text-slate-500 mb-8 text-center px-4">
                            {t.attendance.desc_already_enrolled || "We found an existing record matching this ID. Is this you?"}
                        </p>
                        
                        <div className="w-full bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8 space-y-4">
                            <div>
                                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{t.attendance.label_full_name || "Full Name"}</div>
                                <div className="font-medium text-slate-800 text-lg">{existingEnrollment.name}</div>
                            </div>
                            <div>
                                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{t.attendance.label_id_number || "ID Number"}</div>
                                <div className="font-mono text-slate-600">
                                    {existingEnrollment.id_number.substring(0, 4)}****{existingEnrollment.id_number.substring(existingEnrollment.id_number.length - 4)}
                                </div>
                            </div>
                            {existingEnrollment.employee_no && (
                                <div>
                                    <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{t.attendance.label_employee_id || "Employee ID"}</div>
                                    <div className="font-mono text-slate-600">{existingEnrollment.employee_no}</div>
                                </div>
                            )}
                        </div>

                        <div className="w-full space-y-4">
                            <button 
                                onClick={() => {
                                    // Yes, it's me -> save cache and go to punch
                                    localStorage.setItem('attendance_employee_name', existingEnrollment.name);
                                    localStorage.setItem('attendance_employee_id_number', existingEnrollment.id_number);
                                    if (existingEnrollment.employee_no) {
                                        localStorage.setItem('attendance_employee_no', existingEnrollment.employee_no);
                                    }
                                    navigate('/attendance/punch' + window.location.search);
                                }}
                                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-600/20"
                            >
                                {t.attendance.btn_yes_its_me || "Yes, this is me (Go to Punch)"}
                            </button>
                            
                            <button 
                                onClick={() => {
                                    // Not me -> Reset and let them scan another ID
                                    setIdImage(null);
                                    setOcrData({ id_number: '', name: '', phone: '' });
                                    setExistingEnrollment(null);
                                    if (fileInputRef.current) fileInputRef.current.value = '';
                                    setStep(1);
                                }}
                                className="w-full bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors border border-slate-200"
                            >
                                {t.attendance.btn_not_me || "Not me, scan another ID"}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 5: Success & Auto-redirect */}
                {step === 5 && (
                    <div className="flex flex-col h-full animate-fade-in items-center justify-center pt-10">
                        <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20 animate-[bounce_1s_ease-in-out_infinite]">
                            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-slate-800 mb-2">{t.attendance.title_enroll_success || "Enrollment Success!"}</h2>
                        <p className="text-slate-500 text-center mb-10 px-4">
                            {t.attendance.desc_enroll_success || "You are now ready to punch in."}
                        </p>
                        
                        <div className="text-slate-400 text-sm mb-8 flex flex-col items-center">
                            <span className="mb-2">{t.attendance.redirecting_in || "Redirecting to punch-in page in"}</span>
                            <div className="w-12 h-12 rounded-full border-2 border-slate-200 flex items-center justify-center text-xl font-bold text-slate-600">
                                {countdown}
                            </div>
                        </div>

                        <button 
                            onClick={() => navigate('/attendance/punch' + window.location.search)}
                            className="w-full max-w-xs bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-600/30"
                        >
                            {t.attendance.btn_go_to_punch || "Go to Punch-in Now"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
