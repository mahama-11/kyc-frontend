import React from 'react';
import { Shield, Lock, Eye, Server, RefreshCw } from 'lucide-react';

export const Privacy: React.FC = () => {
    const lastUpdated = "March 29, 2026";

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 pt-24 pb-16 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12 animate-fade-in">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Privacy Policy</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-lg">
                        How we handle, protect, and process your data.
                    </p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-4">
                        Last Updated: {lastUpdated}
                    </p>
                </div>

                <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 md:p-12 space-y-12 animate-slide-up">
                    
                    {/* Section 1 */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-3 text-primary-600 dark:text-primary-400 mb-4">
                            <Shield size={24} />
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">1. Information We Collect</h2>
                        </div>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                            We collect information to provide better services to all our users. The types of information we collect include:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-slate-600 dark:text-slate-300">
                            <li><strong>Account Information:</strong> Email address, name, and organization details when you register.</li>
                            <li><strong>Identity Data:</strong> Biometric data, document images, and identity verification results processed through our e-KYC APIs.</li>
                            <li><strong>Usage Data:</strong> API call logs, access timestamps, and IP addresses for security monitoring and billing purposes.</li>
                        </ul>
                    </section>

                    {/* Section 2 */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-3 text-primary-600 dark:text-primary-400 mb-4">
                            <Lock size={24} />
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">2. How We Use Information</h2>
                        </div>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                            The information we collect is strictly used for the following purposes:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-slate-600 dark:text-slate-300">
                            <li>Providing, maintaining, and improving our identity verification services.</li>
                            <li>Processing transactions and sending related information, including confirmations and invoices.</li>
                            <li>Detecting, preventing, and addressing fraud, security, or technical issues.</li>
                            <li>Complying with legal and regulatory obligations.</li>
                        </ul>
                    </section>

                    {/* Section 3 */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-3 text-primary-600 dark:text-primary-400 mb-4">
                            <Server size={24} />
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">3. Data Storage & Security</h2>
                        </div>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                            We implement enterprise-grade security measures to protect your data. All data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption. We utilize strict access controls, multi-factor authentication for administrative access, and regular security audits.
                        </p>
                        <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg border border-primary-100 dark:border-primary-800/30">
                            <p className="text-sm text-primary-800 dark:text-primary-200 font-medium">
                                Data Retention Policy: Biometric data and document images processed through our APIs are retained only for the duration required to complete the verification process, unless specifically configured otherwise by your organization's compliance settings.
                            </p>
                        </div>
                    </section>

                    {/* Section 4 */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-3 text-primary-600 dark:text-primary-400 mb-4">
                            <Eye size={24} />
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">4. Your Privacy Rights</h2>
                        </div>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                            Depending on your location (e.g., GDPR in Europe, CCPA in California), you may have certain rights regarding your personal information:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-slate-600 dark:text-slate-300">
                            <li>The right to access and request copies of your personal data.</li>
                            <li>The right to request correction of inaccurate data.</li>
                            <li>The right to request deletion of your data ("Right to be Forgotten").</li>
                            <li>The right to restrict or object to our processing of your data.</li>
                        </ul>
                    </section>

                    {/* Section 5 */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-3 text-primary-600 dark:text-primary-400 mb-4">
                            <RefreshCw size={24} />
                            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">5. Changes to This Policy</h2>
                        </div>
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. You are advised to review this Privacy Policy periodically for any changes.
                        </p>
                    </section>

                    <hr className="border-slate-200 dark:border-slate-800" />

                    <section className="text-center">
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">Contact Us</h3>
                        <p className="text-slate-600 dark:text-slate-400">
                            If you have any questions about this Privacy Policy, please contact our Data Protection Officer at:
                        </p>
                        <a href="mailto:privacy@verilocale.com" className="text-primary-600 dark:text-primary-400 hover:underline mt-2 inline-block font-medium">
                            privacy@verilocale.com
                        </a>
                    </section>
                </div>
            </div>
        </div>
    );
};