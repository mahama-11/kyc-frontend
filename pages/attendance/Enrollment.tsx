import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const AttendanceEnrollment: React.FC = () => {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const navigate = useNavigate();

    return (
        <div className="flex flex-col min-h-screen bg-white">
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
                            <div className="w-full aspect-[1.58] border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 transition-colors relative overflow-hidden group">
                                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <span className="font-medium text-blue-600">Tap to Scan ID Front</span>
                            </div>
                            
                            <div className="mt-6 w-full">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Document Type</label>
                                <select className="w-full border-slate-200 rounded-lg bg-slate-50 focus:ring-blue-500 focus:border-blue-500 py-3">
                                    <option value="thai_id">Thai National ID</option>
                                    <option value="passport">Passport</option>
                                </select>
                            </div>
                        </div>

                        <button 
                            onClick={() => setStep(2)}
                            className="mt-8 w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all"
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
                                <label className="block text-sm font-medium text-slate-700 mb-1">ID Number</label>
                                <div className="relative">
                                    <input type="text" defaultValue="1234567890123" className="w-full border-slate-200 rounded-lg pr-10 focus:ring-blue-500 focus:border-blue-500" />
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                        <svg className="h-5 w-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <div className="relative">
                                    <input type="text" defaultValue="John Doe" className="w-full border-slate-200 rounded-lg pr-10 focus:ring-blue-500 focus:border-blue-500" />
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                        <svg className="h-5 w-5 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number (Required for Punch-in)</label>
                                <input type="tel" placeholder="e.g. 0812345678" className="w-full border-slate-200 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-8">
                            <button onClick={() => setStep(1)} className="w-1/3 py-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Back</button>
                            <button onClick={() => setStep(3)} className="w-2/3 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors">Next: Face Capture</button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="flex flex-col h-full animate-fade-in">
                        <h2 className="text-2xl font-bold mb-2">Face Enrollment</h2>
                        <p className="text-slate-500 mb-8">This will be used to quickly identify you during daily punch-in.</p>
                        
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <div className="w-48 h-48 rounded-full border-4 border-dashed border-blue-200 bg-blue-50 flex items-center justify-center relative overflow-hidden mb-6">
                                <svg className="w-16 h-16 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {/* Camera overlay would go here */}
                            </div>
                            <p className="text-sm text-slate-600 font-medium">Please look straight at the camera</p>
                            <p className="text-xs text-slate-400 mt-1">Ensure good lighting</p>
                        </div>

                        <div className="mt-8 mb-6">
                            <label className="flex items-start gap-3 cursor-pointer p-3 bg-slate-50 rounded-lg border border-slate-100">
                                <input type="checkbox" className="mt-1 w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                                <span className="text-sm text-slate-600 leading-tight">
                                    I have read and agree to the <a href="#" className="text-blue-600 font-medium hover:underline">Privacy & Biometric Data Processing Agreement</a>.
                                </span>
                            </label>
                        </div>

                        <button 
                            onClick={() => navigate('/attendance/punch')}
                            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Submit & Complete
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
