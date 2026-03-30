import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AttendanceService } from '../../services/attendance/api';

export const AttendanceEnrollment: React.FC = () => {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const navigate = useNavigate();
    
    // UI States
    const [isLoading, setIsLoading] = useState(false);
    const [idType, setIdType] = useState('id_card');
    const [idImage, setIdImage] = useState<File | null>(null);
    const [faceImage, setFaceImage] = useState<string | null>(null);
    const [agreed, setAgreed] = useState(false);
    const [isCameraActive, setIsCameraActive] = useState(false);
    
    // Data States
    const [ocrData, setOcrData] = useState<any>({ id_number: '', name: '', phone: '' });
    const [sessionId, setSessionId] = useState('');
    const [rawOcrJson, setRawOcrJson] = useState('');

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

    // Temporary custom toast state (A real app might use a context/library like react-toastify)
    const [toastMsg, setToastMsg] = useState('');
    const showToast = (msg: string) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(''), 3000);
    };

    // Step 1: Handle ID Upload
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        
        // Basic file validation
        if (!file.type.startsWith('image/')) {
            showToast("Please select a valid image file.");
            // Reset input
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        // 10MB limit
        if (file.size > 10 * 1024 * 1024) {
            showToast("Image size must be less than 10MB.");
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        
        setIdImage(file);
        setIsLoading(true);
        
        try {
            // Real OCR Call
            const res = await AttendanceService.processOCR(file, idType) as any;
            setOcrData({ ...ocrData, ...res.fields });
            setSessionId(res.session_id);
            setRawOcrJson(res.raw_json);
            setStep(2);
        } catch (err: any) {
            showToast(err.message || 'Failed to process ID card');
            setIdImage(null); // Reset image on failure
            if (fileInputRef.current) fileInputRef.current.value = '';
        } finally {
            setIsLoading(false);
        }
    };

    // Step 3: Capture Face
    const handleCaptureFace = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context?.drawImage(videoRef.current, 0, 0);
            
            const base64Image = canvasRef.current.toDataURL('image/jpeg');
            setFaceImage(base64Image);
            stopCamera();
        }
    };

    const handleRetake = () => {
        setFaceImage(null);
        startCamera();
    };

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
            
            // Success! Save identity for quick punch-in
            localStorage.setItem('attendance_employee_name', ocrData.name);
            localStorage.setItem('attendance_employee_id_number', ocrData.id_number);
            if (enrollRes.data && enrollRes.data.employee_no) {
                localStorage.setItem('attendance_employee_no', enrollRes.data.employee_no);
            }
            navigate('/attendance/punch');
        } catch (err: any) {
            // Handle specific business errors via HTTP status code or our custom internal code
            const code = err.response?.data?.code;
            
            // 409 Conflict or custom CodeAlreadyEnrolled (2009)
            if (err.response?.status === 409 || code === 2009) {
                showToast("You are already enrolled! Redirecting to punch-in page...");
                
                // Cache their info anyway since we know who they are
                localStorage.setItem('attendance_employee_name', ocrData.name);
                localStorage.setItem('attendance_employee_id_number', ocrData.id_number);
                if (err.response?.data?.data?.employee_no) {
                    localStorage.setItem('attendance_employee_no', err.response.data.data.employee_no);
                }
                
                // Redirect after a short delay so they can read the toast
                setTimeout(() => {
                    navigate('/attendance/punch' + window.location.search);
                }, 2000);
            } else {
                showToast(err.response?.data?.message || err.response?.data?.error || err.message || 'Enrollment failed');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-white relative">
            {/* Custom Toast - Moved to bottom with better styling, updated for wrapping long messages */}
            {toastMsg && (
                <div className="absolute bottom-10 left-4 right-4 z-50 animate-fade-in">
                    <div className="bg-slate-900/95 backdrop-blur text-white px-4 py-3.5 rounded-2xl shadow-2xl text-sm flex items-start gap-3 border border-white/10 mx-auto max-w-sm w-full">
                        <svg className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span className="leading-relaxed whitespace-normal break-words">{toastMsg}</span>
                    </div>
                </div>
            )}
            {/* Header */}
            <div className="pt-8 pb-4 px-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-10">
                <h1 className="text-xl font-bold text-slate-900">Welcome Onboard</h1>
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
                        <h2 className="text-2xl font-bold mb-2">Identity Verification</h2>
                        <p className="text-slate-500 mb-8">Please scan your ID card to quickly fill in your information.</p>
                        
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <input 
                                type="file" 
                                accept="image/*" 
                                capture="environment" 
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
                                        <span className="text-blue-600 font-medium">Extracting Info...</span>
                                    </div>
                                ) : idImage ? (
                                    <div className="flex flex-col items-center text-emerald-600">
                                        <svg className="w-12 h-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="font-medium">Image Uploaded</span>
                                        <span className="text-xs mt-1 text-emerald-500 underline">Tap to retake</span>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                        <span className="font-medium text-blue-600">Tap to Scan ID Front</span>
                                    </>
                                )}
                            </div>
                            
                            <div className="mt-6 w-full relative">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Document Type</label>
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
                                if (!idImage) return showToast("Please upload an ID image first");
                                setStep(2);
                            }}
                            disabled={!idImage || isLoading}
                            className="mt-8 w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50"
                        >
                            Continue
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="flex flex-col h-full animate-fade-in">
                        <h2 className="text-2xl font-bold mb-2">Verify Information</h2>
                        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm mb-6 flex items-start">
                            <svg className="w-5 h-5 text-amber-500 mr-2 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Please verify the OCR extracted info. You can modify any incorrect fields directly.
                        </div>

                        <div className="space-y-5 flex-1">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    ID Number <span className="text-red-500">*</span>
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
                                    Full Name <span className="text-red-500">*</span>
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
                                    Phone Number (Required for Punch-in) <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input 
                                        type="tel" 
                                        value={ocrData.phone || ''}
                                        onChange={(e) => setOcrData({...ocrData, phone: e.target.value.replace(/\D/g, '')})}
                                        placeholder="e.g. 0812345678" 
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
                                    <p className="text-xs text-red-500 mt-1">Must be at least 4 digits</p>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button onClick={() => setStep(1)} className="w-1/3 py-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Back</button>
                            <button 
                                onClick={() => {
                                    if (!ocrData.id_number || !ocrData.name) return showToast("ID Number and Name are required");
                                    if (!ocrData.phone || ocrData.phone.length < 4) return showToast("A valid phone number (min 4 digits) is required");
                                    setStep(3);
                                    setTimeout(startCamera, 100);
                                }} 
                                className="w-2/3 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors"
                            >
                                Next: Face Capture
                            </button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="flex flex-col h-full animate-fade-in">
                        <h2 className="text-2xl font-bold mb-2">Face Enrollment</h2>
                        <p className="text-slate-500 mb-8">This will be used to quickly identify you during daily punch-in.</p>
                        
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <div className="w-48 h-48 rounded-full border-4 border-dashed border-blue-200 bg-blue-50 flex items-center justify-center relative overflow-hidden mb-6">
                                {!faceImage ? (
                                    <>
                                        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover scale-150" />
                                        <div className="absolute inset-0 bg-blue-900/10 pointer-events-none"></div>
                                        {/* Overlay guidelines */}
                                        <div className="absolute inset-0 border-[20px] border-white/40 rounded-full pointer-events-none"></div>
                                    </>
                                ) : (
                                    <img src={faceImage} alt="Captured face" className="w-full h-full object-cover" />
                                )}
                                <canvas ref={canvasRef} className="hidden" />
                            </div>

                            {/* Camera Controls */}
                            {!faceImage ? (
                                <button 
                                    onClick={isCameraActive ? handleCaptureFace : startCamera}
                                    className={`px-6 py-2 font-bold rounded-full transition-colors ${isCameraActive ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-slate-200 text-slate-500 hover:bg-slate-300'}`}
                                >
                                    {isCameraActive ? 'Capture Face' : 'Enable Camera'}
                                </button>
                            ) : (
                                <button 
                                    onClick={handleRetake}
                                    className="px-6 py-2 bg-slate-100 text-slate-600 font-bold rounded-full hover:bg-slate-200 transition-colors"
                                >
                                    Retake Photo
                                </button>
                            )}

                            <p className="text-sm text-slate-600 font-medium mt-4">Please look straight at the camera</p>
                            <p className="text-xs text-slate-400 mt-1">Ensure good lighting</p>
                        </div>

                        <div className="mt-8 mb-6">
                            <label className="flex items-start gap-3 cursor-pointer p-3 bg-slate-50 rounded-lg border border-slate-100">
                                <input 
                                    type="checkbox" 
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" 
                                />
                                <span className="text-sm text-slate-600 leading-tight">
                                    I have read and agree to the <a href="#" className="text-blue-600 font-medium hover:underline">Privacy & Biometric Data Processing Agreement</a>.
                                </span>
                            </label>
                        </div>

                        <button 
                            onClick={handleSubmit}
                            disabled={isLoading || !agreed || !faceImage}
                            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Enrolling...' : 'Submit & Complete'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
