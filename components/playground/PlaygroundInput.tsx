
import React, { useState, useRef, useEffect } from 'react';
import { Upload, Video, Camera, Link, X, FileVideo, Plus, Copy, AlertTriangle, StopCircle, RefreshCw, Check, Trash2, Image as ImageIcon, CreditCard, User, UserSquare2, ScanLine } from 'lucide-react';
import { Button, Modal } from '../UI';
import { FeatureInputMode, TRANSLATIONS } from '../../constants';
import { useTheme } from '../../App';

interface InputFile {
    file: File | null;
    preview: string | null;
    type: 'image' | 'video';
    id: string; // 'primary', 'secondary' (source/target)
}

interface PlaygroundInputProps {
    mode: FeatureInputMode;
    featureId: string; // Add featureId to identify current feature
    demos?: string[]; // Add demos prop
    onInputsChange: (inputs: Record<string, File | null>, previews: Record<string, string | null>) => void;
    onError: (error: string) => void;
}

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/bmp'];

// --- Sub-components ---

const UploadZone: React.FC<{
    input: InputFile;
    label: string;
    icon: React.ReactNode;
    visualType: 'face' | 'id_card' | 'document' | 'video' | 'default';
    dragActive: boolean;
    t: any;
    onDragOver: (e: React.DragEvent) => void;
    onDragLeave: () => void;
    onDrop: (e: React.DragEvent) => void;
    onClear: () => void;
    onBrowse: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onCamera: () => void;
}> = ({ input, label, icon, visualType, dragActive, t, onDragOver, onDragLeave, onDrop, onClear, onBrowse, onCamera }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Visual Assets Mapping
    const renderVisual = () => {
        const commonProps = {
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "5",
            strokeLinecap: "round" as "round",
            strokeLinejoin: "round" as "round",
            opacity: "0.4"
        };

        const uploadT = t.playground.upload_zones;

        switch (visualType) {
            case 'face':
                return (
                    <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 space-y-4">
                        <div className="p-4 rounded-full bg-sky-50 dark:bg-sky-900/20">
                            <User size={48} strokeWidth={1.5} className="text-sky-500/50 dark:text-sky-400/50" />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{uploadT.face.title}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{uploadT.face.subtitle}</p>
                        </div>
                    </div>
                );
            case 'id_card':
                return (
                    <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 space-y-4">
                        <div className="p-4 rounded-full bg-indigo-50 dark:bg-indigo-900/20">
                            <CreditCard size={48} strokeWidth={1.5} className="text-indigo-500/50 dark:text-indigo-400/50" />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{uploadT.id_card.title}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{uploadT.id_card.subtitle}</p>
                        </div>
                    </div>
                );
            case 'video':
                return (
                    <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 space-y-4">
                        <div className="p-4 rounded-full bg-rose-50 dark:bg-rose-900/20">
                            <FileVideo size={48} strokeWidth={1.5} className="text-rose-500/50 dark:text-rose-400/50" />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{uploadT.video.title}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{uploadT.video.subtitle}</p>
                        </div>
                    </div>
                );
            case 'document':
            default:
                return (
                    <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 space-y-4">
                        <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800">
                            <ScanLine size={48} strokeWidth={1.5} className="text-slate-400/50 dark:text-slate-500/50" />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{uploadT.document.title}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{uploadT.document.subtitle}</p>
                        </div>
                    </div>
                );
        }
    };

    const borderColor = dragActive ? 'border-primary-500' : 'border-slate-200 dark:border-slate-700';
    const bgColor = dragActive ? 'bg-primary-50/40 dark:bg-primary-900/20' : 'bg-slate-50/30 dark:bg-slate-800/20';
    // If we have a large visual background, we might want a subtler border
    const borderStyle = (visualType !== 'default') ? 'border' : 'border-2 border-dashed';

    return (
        <div className="flex flex-col h-full min-h-[320px] group/container relative">
            {/* Header Label - Outside the box */}
            <div className="flex items-center gap-2 mb-3 px-1 select-none">
                <div className={`p-1.5 rounded-lg ${
                    visualType === 'id_card' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 
                    (visualType === 'face' ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400' : 
                    'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400')
                }`}>
                    {icon}
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">
                    {label}
                </span>
            </div>

            <div 
                className={`
                    relative flex-grow w-full rounded-2xl transition-all duration-300 ease-out overflow-hidden cursor-pointer
                    flex flex-col items-center justify-center select-none
                    ${borderColor} ${bgColor} ${borderStyle}
                    ${!dragActive && 'hover:border-primary-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:shadow-md'}
                    ${dragActive && 'scale-[1.01] shadow-xl shadow-primary-500/10'}
                `}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => !input.preview && fileInputRef.current?.click()}
            >
                <input 
                    ref={fileInputRef}
                    type="file" 
                    className="hidden" 
                    accept={input.type === 'video' ? "video/*" : ALLOWED_IMAGE_TYPES.join(',')}
                    onChange={onBrowse}
                />

                {input.preview ? (
                    <div className="absolute inset-0 flex flex-col bg-slate-100 dark:bg-slate-950 animate-fade-in z-20">
                        <div className="relative flex-grow w-full h-full flex items-center justify-center p-2 overflow-hidden group/preview">
                            {input.type === 'video' ? (
                                <video src={input.preview} controls className="w-full h-full object-contain rounded-lg shadow-sm" />
                            ) : (
                                <img src={input.preview} alt="Preview" className="w-full h-full object-contain rounded-lg shadow-sm" />
                            )}
                            
                            <button 
                                onClick={(e) => { e.stopPropagation(); onClear(); }}
                                className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-black/50 text-slate-700 dark:text-white rounded-full shadow-sm hover:bg-red-50 hover:text-red-600 transition-all border border-slate-200 dark:border-slate-700 backdrop-blur-sm opacity-0 group-hover/preview:opacity-100 translate-y-2 group-hover/preview:translate-y-0 duration-200"
                                title={t.playground.actions.remove}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                        
                        <div className="h-9 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 text-xs font-mono text-slate-500">
                             <span className="truncate max-w-[200px]">{input.file?.name}</span>
                             <span>{(input.file?.size ? (input.file.size / 1024 / 1024).toFixed(2) : 0)} MB</span>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Background Visual Anchor (SVG) */}
                        <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-500 ${dragActive ? 'opacity-20 scale-105' : 'opacity-[1] group-hover/container:opacity-[0.8]'}`}>
                            {renderVisual()}
                        </div>

                        {/* Top Right Camera Action (Minimal) */}
                        <div className="absolute top-3 right-3 z-10">
                            <button 
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onCamera();
                                }}
                                className="p-2 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 bg-white/0 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-lg transition-all"
                                title={t.playground.actions.use_camera}
                            >
                                <Camera size={20} strokeWidth={2} />
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};


export const PlaygroundInput: React.FC<PlaygroundInputProps> = ({ mode, featureId, demos, onInputsChange, onError }) => {
    const { lang } = useTheme();
    const t = TRANSLATIONS[lang];
    
    const [inputs, setInputs] = useState<InputFile[]>([]);
    const [dragActive, setDragActive] = useState<string | null>(null);
    const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
    // Removed local comparisonType state as it's now determined by featureId
    
    // Camera State
    const [showCamera, setShowCamera] = useState(false);
    const [activeInputId, setActiveInputId] = useState<string | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
    const [isRecording, setIsRecording] = useState(false);
    const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
    const [flash, setFlash] = useState(false);
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    // Determine comparison type from featureId
    const comparisonType = featureId === 'face_id_match' ? 'face_id' : 'face_face';

    // Reset inputs when mode changes
    useEffect(() => {
        let initialInputs: InputFile[] = [];
        if (mode === 'single-image') {
            initialInputs = [{ id: 'primary', file: null, preview: null, type: 'image' }];
        } else if (mode === 'dual-image') {
            initialInputs = [
                { id: 'source_image', file: null, preview: null, type: 'image' },
                { id: 'target_image', file: null, preview: null, type: 'image' }
            ];
        } else if (mode === 'video') {
            initialInputs = [{ id: 'video', file: null, preview: null, type: 'video' }];
        }
        
        setInputs(initialInputs);
        
        // --- 修复点 1: 确保切换功能时，如果配置了 demos，自动加载第一张并同步给父组件 ---
        if (demos && demos.length > 0) {
            const firstDemo = demos[0];
            setSelectedDemo(firstDemo);
            
            // 异步加载图片并填充
            const loadInitialDemo = async () => {
                try {
                    const response = await fetch(firstDemo);
                    const blob = await response.blob();
                    const filename = firstDemo.split('/').pop() || 'demo.jpg';
                    const file = new File([blob], filename, { type: blob.type });
                    const previewUrl = URL.createObjectURL(file);
                    
                    // 更新内部状态
                    setInputs(prev => prev.map((item, idx) => 
                        idx === 0 ? { ...item, file, preview: previewUrl } : item
                    ));
                    
                    // 关键：通知父组件 Playground.tsx，触发 handleAnalyze
                    const id = initialInputs[0].id;
                    onInputsChange({ [id]: file }, { [id]: previewUrl });
                } catch (e) {
                    console.error("Failed to preload initial demo", e);
                }
            };
            loadInitialDemo();
        } else {
            setSelectedDemo(null);
        }

        return () => {
            inputs.forEach(i => i.preview && URL.revokeObjectURL(i.preview));
            stopCamera();
        };
    }, [mode, featureId, demos]); // 监听 featureId 和 demos

    // Propagate changes
    useEffect(() => {
        const files: Record<string, File | null> = {};
        const previews: Record<string, string | null> = {};
        inputs.forEach(i => {
            files[i.id] = i.file;
            previews[i.id] = i.preview;
        });
        onInputsChange(files, previews);
    }, [inputs]);

    // Handle Paste
    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const blob = items[i].getAsFile();
                    if (blob) {
                        const emptySlotIndex = inputs.findIndex(inp => inp.file === null && inp.type === 'image');
                        const targetId = emptySlotIndex !== -1 ? inputs[emptySlotIndex].id : (inputs[0].type === 'image' ? inputs[0].id : null);
                        if (targetId) handleFileSelection(blob, targetId);
                        break;
                    }
                }
            }
        };
        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [inputs]);

    const validateFile = (file: File, expectedType: 'image' | 'video'): boolean => {
        const errT = t.playground.errors;
        if (file.size > MAX_SIZE) {
            onError(errT.file_too_large);
            return false;
        }
        if (expectedType === 'image' && !ALLOWED_IMAGE_TYPES.includes(file.type)) {
            onError(errT.invalid_image);
            return false;
        }
        if (expectedType === 'video' && !file.type.startsWith('video/')) {
            onError(errT.invalid_video);
            return false;
        }
        return true;
    };

    const handleFileSelection = (file: File, id: string, isDemo: boolean = false) => {
        const inputConfig = inputs.find(i => i.id === id);
        if (!inputConfig) return;
        if (!validateFile(file, inputConfig.type)) return;

        const previewUrl = URL.createObjectURL(file);
        setInputs(prev => prev.map(item => 
            item.id === id ? { ...item, file, preview: previewUrl } : item
        ));
        
        // If it's a manual upload, reset selected demo
        if (!isDemo) {
            setSelectedDemo(null);
        }
        
        onError(''); 
    };

    const handleDemoSelect = async (url: string) => {
        if (selectedDemo === url) return;
        
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const filename = url.split('/').pop() || 'demo.jpg';
            const file = new File([blob], filename, { type: blob.type });
            
            setSelectedDemo(url);
            
            // For demos, we usually populate the first/primary input
            const targetId = inputs[0].id;
            handleFileSelection(file, targetId, true);
        } catch (e) {
            console.error("Failed to load demo image", e);
            onError(t.playground.errors.demo_load_failed);
        }
    };

    const handleDrop = (e: React.DragEvent, id: string) => {
        e.preventDefault();
        setDragActive(null);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelection(e.dataTransfer.files[0], id);
        }
    };

    const clearInput = (id: string) => {
        setInputs(prev => prev.map(item => 
            item.id === id ? { ...item, file: null, preview: null } : item
        ));
        setSelectedDemo(null);
    };

    // --- Camera Logic ---
    const startCamera = async (id: string) => {
        const input = inputs.find(i => i.id === id);
        if (!input) return;
        
        setActiveInputId(id);
        setShowCamera(true);
        setRecordedChunks([]);
        setIsRecording(false);
        setFlash(false);
        
        try {
            // Determine camera facing mode based on visual type or feature
            // 'user' for face/selfie, 'environment' for ID cards/documents
            const isDocument = 
                featureId === 'id_card_ocr' || 
                featureId.includes('doc') || 
                featureId === 'general_ocr' || 
                (mode === 'dual-image' && comparisonType === 'face_id' && id === 'target_image');
            
            const cameraMode: 'user' | 'environment' = isDocument ? 'environment' : 'user';
            setFacingMode(cameraMode);

            const videoConstraints: MediaTrackConstraints = { 
                facingMode: cameraMode,
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            };
            
            // If it's environment camera (back camera), add constraints to help with focus
            if (cameraMode === 'environment') {
                // @ts-ignore - focusMode is not fully typed in all TS definitions yet
                videoConstraints.advanced = [{ focusMode: "continuous" }];
            }

            const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: input.type === 'video' });
            setCameraStream(stream);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err: any) {
             console.error("Error accessing camera with audio:", err);
             if (input.type === 'video') {
                 // Fallback to no audio
                 try {
                    const isDocument = 
                        featureId === 'id_card_ocr' || 
                        featureId.includes('doc') || 
                        featureId === 'general_ocr' || 
                        (mode === 'dual-image' && comparisonType === 'face_id' && id === 'target_image');
                    
                    const cameraMode: 'user' | 'environment' = isDocument ? 'environment' : 'user';
                    setFacingMode(cameraMode);

                    const videoConstraints: MediaTrackConstraints = { 
                    facingMode: cameraMode,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                };
                
                // If it's environment camera (back camera), add constraints to help with focus
                if (cameraMode === 'environment') {
                    // @ts-ignore
                    videoConstraints.advanced = [{ focusMode: "continuous" }];
                }

                const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
                    setCameraStream(stream);
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                    }
                    return;
                 } catch (e) {
                     console.error("Error accessing camera without audio:", e);
                 }
             }
             onError(`${t.common.error}: ${err.message || 'Access Denied'}`);
             setShowCamera(false);
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        setShowCamera(false);
        setIsRecording(false);
    };

    const capturePhoto = () => {
        if (!videoRef.current || !activeInputId) return;
        setFlash(true);
        setTimeout(() => setFlash(false), 200);
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0);
            canvas.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
                    handleFileSelection(file, activeInputId);
                    stopCamera();
                }
            }, 'image/jpeg', 0.95);
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
        } else {
            if (!cameraStream) return;
            setRecordedChunks([]);
            let options = { mimeType: 'video/webm' };
            if (MediaRecorder.isTypeSupported('video/webm; codecs=vp9')) options = { mimeType: 'video/webm; codecs=vp9' };
            else if (MediaRecorder.isTypeSupported('video/mp4')) options = { mimeType: 'video/mp4' };

            try {
                const mediaRecorder = new MediaRecorder(cameraStream, options);
                mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0) setRecordedChunks((prev) => [...prev, event.data]);
                };
                mediaRecorder.start();
                setIsRecording(true);
                mediaRecorderRef.current = mediaRecorder;
            } catch (e) {
                onError(t.playground.errors.record_failed);
            }
        }
    };

    useEffect(() => {
        if (!isRecording && recordedChunks.length > 0 && activeInputId) {
            const blob = new Blob(recordedChunks, { type: "video/webm" });
            const file = new File([blob], "camera_record.webm", { type: "video/webm" });
            handleFileSelection(file, activeInputId);
            stopCamera();
        }
    }, [isRecording, recordedChunks]);

    const activeInputType = inputs.find(i => i.id === activeInputId)?.type || 'image';
    const activeInputVisualType = inputs.find(i => i.id === activeInputId)?.type === 'video' ? 'video' : 
                                 (featureId === 'id_card_ocr' ? 'id_card' : 
                                 (featureId.includes('face') || featureId.includes('liveness') ? 'face' : 'document'));

    // Face Silhouette SVG Component for guidance
    const FaceSilhouette = () => (
        <svg 
            viewBox="0 0 200 250" 
            className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[95%] h-auto opacity-90 pointer-events-none z-20"
            style={{ filter: 'drop-shadow(0 0 15px rgba(0,0,0,0.5))' }}
        >
            {/* Professional ID-Photo Style Continuous Curve - V11 (Scaled Up 15%) */}
            {/*
                Proportions: 
                - Head & Neck: EXACTLY V10 geometry but scaled 1.15x
                - Result: User can be closer to the camera to fit the frame
            */}
            <path 
                d="M-6,248 C-6,228 14,223 42,223 C60,223 65,205 65,194 C71,177 48,165 48,96 C48,27 152,27 152,96 C152,165 129,177 134,194 C134,205 140,223 158,223 C186,223 206,228 206,248" 
                fill="none" 
                stroke="white" 
                strokeWidth="1.5" 
                strokeDasharray="12 8"
                strokeLinecap="round"
                className="animate-pulse"
            />
            {/* Guidance Text - Centered and elegant */}
            <text x="100" y="20" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" className="uppercase tracking-widest opacity-90">{t.playground.guidance.align_face}</text>
        </svg>
    );

    const labelsT = t.playground.labels;

    return (
        <div className="flex flex-col gap-4 h-full">
            {/* Mode Switcher REMOVED - Handled by Top Level Navigation */}

            {/* Camera Modal */}
            <Modal
                isOpen={showCamera}
                onClose={stopCamera}
                title={activeInputType === 'video' ? t.playground.actions.record_video : t.playground.actions.take_photo}
                maxWidth={(activeInputVisualType === 'face' || featureId.includes('liveness')) && facingMode === 'user' ? "max-w-md" : "max-w-3xl"}
                zIndex="z-[60]"
            >
                <div className={`relative bg-black rounded-lg overflow-hidden flex items-center justify-center transition-all duration-300 ${
                    (activeInputVisualType === 'face' || featureId.includes('liveness')) && facingMode === 'user' 
                    ? 'aspect-[3/4] w-full' 
                    : 'min-h-[400px] w-full'
                }`}>
                    <video 
                        ref={videoRef} 
                        className={`w-full h-full object-cover ${facingMode === 'user' ? 'transform scale-x-[-1]' : ''}`} 
                        muted 
                        autoPlay 
                        playsInline 
                        style={{ display: 'block' }} 
                    />
                    {flash && <div className="absolute inset-0 bg-white z-10 animate-fade-in"></div>}

                    {/* Face Guidance Overlay (Only for face-related features) */}
                    {(activeInputVisualType === 'face' || featureId.includes('liveness')) && facingMode === 'user' && (
                        <>
                            {/* Dark Mask Overlay with Cutout */}
                            <div 
                                className="absolute inset-0 bg-black/55 pointer-events-none z-10"
                                style={{
                                    maskImage: 'radial-gradient(ellipse 55% 65% at 50% 52%, transparent 52%, black 100%)',
                                    WebkitMaskImage: 'radial-gradient(ellipse 55% 65% at 50% 52%, transparent 52%, black 100%)'
                                }}
                            />
                            {/* Head & Shoulders Silhouette */}
                            <FaceSilhouette />
                        </>
                    )}

                    <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 z-20">
                        {activeInputType === 'image' ? (
                            <button onClick={capturePhoto} className="w-16 h-16 rounded-full bg-white border-4 border-slate-300 flex items-center justify-center hover:scale-105 transition-transform shadow-lg active:scale-95">
                                <Camera className="text-slate-800" size={32} />
                            </button>
                        ) : (
                            <button onClick={toggleRecording} className={`w-16 h-16 rounded-full border-4 flex items-center justify-center hover:scale-105 transition-transform ${isRecording ? 'bg-red-600 border-red-200' : 'bg-red-500 border-white'}`}>
                                {isRecording ? <StopCircle className="text-white" size={32} /> : <div className="w-6 h-6 bg-white rounded-full"></div>}
                            </button>
                        )}
                    </div>
                </div>
            </Modal>

            <div className={`grid gap-4 flex-grow ${mode === 'dual-image' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                {inputs.map((input) => {
                    let label = mode === 'video' ? labelsT.video_file : labelsT.input_image;
                    let icon = <ImageIcon size={16} />;
                    let visualType: 'face' | 'id_card' | 'document' | 'video' | 'default' = 'default';

                    if (mode === 'video') {
                        visualType = 'video';
                        icon = <FileVideo size={16} />;
                    } else if (mode === 'dual-image') {
                        if (comparisonType === 'face_face') {
                            label = input.id === 'source_image' ? labelsT.source_face : labelsT.target_face;
                            icon = <User size={16} />;
                            visualType = 'face';
                        } else {
                            // Face vs ID
                            if (input.id === 'source_image') {
                                label = labelsT.selfie;
                                icon = <Camera size={16} />;
                                visualType = 'face';
                            } else {
                                label = labelsT.id_document;
                                icon = <CreditCard size={16} />;
                                visualType = 'id_card';
                            }
                        }
                    } else {
                         // Single Image Mode
                         if (featureId === 'id_card_ocr') {
                              label = labelsT.id_image;
                              icon = <CreditCard size={16} />;
                              visualType = 'id_card';
                         } else if (featureId.includes('face')) {
                              label = labelsT.face_image;
                              icon = <User size={16} />;
                              visualType = 'face';
                         } else if (featureId.includes('doc') || featureId === 'general_ocr') {
                              label = labelsT.doc_image;
                              icon = <ScanLine size={16} />;
                              visualType = 'document';
                         }
                    }

                    return (
                        <UploadZone 
                            key={input.id}
                            input={input}
                            label={label}
                            icon={icon}
                            visualType={visualType}
                            dragActive={dragActive === input.id}
                            t={t}
                            onDragOver={(e) => { e.preventDefault(); setDragActive(input.id); }}
                            onDragLeave={() => setDragActive(null)}
                            onDrop={(e) => handleDrop(e, input.id)}
                            onClear={() => clearInput(input.id)}
                            onBrowse={(e) => e.target.files?.[0] && handleFileSelection(e.target.files[0], input.id)}
                            onCamera={() => startCamera(input.id)}
                        />
                    );
                })}
                
                {mode === 'dual-image' && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white dark:bg-slate-800 rounded-full shadow-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center z-10 font-bold text-xs text-slate-400">
                        VS
                    </div>
                )}
            </div>

            {/* --- Example Gallery (Demos) --- */}
            {demos && demos.length > 0 && (
                <div className="mt-4 animate-fade-in">
                    <div className="flex items-center justify-between mb-2 px-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.playground.try_examples}</span>
                        <span className="text-[10px] text-slate-400">{demos.length} {t.playground.available}</span>
                    </div>
                    
                    <div className="relative group/gallery pt-2">
                        <div className="flex gap-3 overflow-x-auto pb-3 px-1 scrollbar-hide snap-x">
                            {demos.map((url, index) => {
                                const isSelected = selectedDemo === url;
                                // 只要输入框有图（不管是 Demo 还是自定义），非选中项都应该有遮罩
                                const hasAnyInput = inputs.some(i => i.file !== null);
                                
                                return (
                                    <button
                                        key={index}
                                        onClick={() => handleDemoSelect(url)}
                                        className={`
                                            relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden transition-all duration-300 snap-start
                                            ${isSelected ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-slate-900 scale-90 shadow-lg z-10' : 'hover:scale-105'}
                                        `}
                                    >
                                        <img 
                                            src={url} 
                                            alt={`Demo ${index + 1}`}
                                            className={`
                                                w-full h-full object-cover transition-all duration-500
                                                ${isSelected ? 'grayscale-0 opacity-100' : (hasAnyInput ? 'grayscale opacity-30' : 'grayscale-0 opacity-80 hover:opacity-100')}
                                            `}
                                        />
                                        
                                        {isSelected && (
                                            <div className="absolute inset-0 bg-primary-500/10 flex items-center justify-center">
                                                <div className="bg-primary-500 text-white rounded-full p-1 shadow-sm">
                                                    <Check size={12} strokeWidth={3} />
                                                </div>
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        
                        {/* Optional Gradient Fade for scroll hint */}
                        <div className="absolute right-0 top-0 bottom-2 w-12 bg-gradient-to-l from-white dark:from-slate-900 to-transparent pointer-events-none opacity-0 group-hover/gallery:opacity-100 transition-opacity" />
                    </div>
                </div>
            )}
        </div>
    );
};

