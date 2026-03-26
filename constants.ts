import { Translation, Language, Plan, ApiScope, OCRLanguageCode, CountryConfig } from './types';
import { ScanLine, Fingerprint, UserSquare2 } from 'lucide-react';
import { en } from './locales/en';
import { th } from './locales/th';
import { zh } from './locales/zh';
import { vi } from './locales/vi';
import { id } from './locales/id';
import { ms } from './locales/ms';
import { tl } from './locales/tl';
import { my } from './locales/my';
// 暂时使用英文作为其他语言的后备翻译
const km = en; 
const lo = en;
const ta = en;

export const SUPPORTED_LANGUAGES: Language[] = ['en', 'zh', 'th', 'vi', 'id', 'ms', 'tl', 'my', 'km', 'lo', 'ta'];

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  zh: '中文',
  th: 'ไทย',
  vi: 'Tiếng Việt',
  id: 'Bahasa Indonesia',
  ms: 'Bahasa Melayu',
  tl: 'Tagalog',
  my: 'မြန်မာ',
  km: 'ខ្មែរ',
  lo: 'ລາວ',
  ta: 'தமிழ்'
};

export interface OCRLanguageOption {
    code: OCRLanguageCode;
    label: string;
    flag: string; 
}

export const OCR_LANGUAGES: OCRLanguageOption[] = [
    { code: 'th', label: 'Thai', flag: '🇹🇭' },
    // { code: 'vi', label: 'Vietnamese', flag: '🇻🇳' }, // 暂时隐藏越南语入口
    { code: 'id', label: 'Indonesian', flag: '🇮🇩' },
    { code: 'ms', label: 'Malay', flag: '🇲🇾' },
    { code: 'tl', label: 'Tagalog', flag: '🇵🇭' },
    { code: 'km', label: 'Khmer', flag: '🇰🇭' },
    { code: 'lo', label: 'Lao', flag: '🇱🇦' },
    { code: 'ta', label: 'Tamil', flag: '🇸🇬' }, // 新加坡主要语言之一
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'zh', label: 'Chinese', flag: '🇨🇳' },
];

export const API_SCOPES: { id: ApiScope; label: string; desc: string }[] = [
  { id: 'ocr:read', label: 'OCR Text Recognition', desc: 'Extract text from images and documents' },
  { id: 'face:read', label: 'Face Recognition', desc: 'Compare and search faces' },
  { id: 'face:write', label: 'Face Management', desc: 'Add or remove faces from collections' },
  { id: 'liveness:read', label: 'Liveness Detection', desc: 'Verify physical presence and anti-spoofing' },
];

export const PRICING_PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    requestsLimit: 1000,
    features: ['1,000 API Calls/mo', 'Standard Support', '1 API Key', 'Community Docs']
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 299,
    requestsLimit: 50000,
    features: ['50,000 API Calls/mo', 'Priority Email Support', '5 API Keys', '99.9% SLA', 'Data Retention']
  },
  {
    id: 'scale',
    name: 'Scale',
    price: 999,
    requestsLimit: 500000,
    features: ['500,000 API Calls/mo', 'Dedicated Account Manager', 'Unlimited Keys', '99.95% SLA', 'On-Premise Option']
  }
];

// Product Hierarchy Definition (Legacy / Global View)
export const PRODUCT_STRUCTURE = [
  {
    id: 'ocr',
    icon: ScanLine,
    items: [
      'id_card_ocr',
      'driver_license_ocr',
      'vehicle_license_ocr',
      'bank_card_ocr',
      'business_license_ocr',
      'th_vat_ocr',
      'general_ocr'
    ]
  },
  {
    id: 'face',
    icon: UserSquare2,
    items: [
      'face_detection',
      'face_compare',
      'face_id_match',
      'face_search',
    ]
  },
  {
    id: 'liveness',
    icon: Fingerprint,
    items: [
      'liveness_silent',
      'action_liveness',
      // 'liveness_video',
    ]
  }
];

// Extended Country Config with Visual Themes
export interface EnhancedCountryConfig extends CountryConfig {
    themeColor: string; // Tailwind class prefix or hex
    accentColor: string;
}

export const COUNTRY_CAPABILITIES: EnhancedCountryConfig[] = [
    {
        code: 'th',
        name: 'Thailand',
        flag: '🇹🇭',
        themeColor: 'indigo', // Purple/Indigo for Thai (Royal/Official feel)
        accentColor: '#6366f1',
        features: [
            'id_card_ocr', 'driver_license_ocr', 'vehicle_license_ocr', 'bank_card_ocr', 'business_license_ocr', 'th_vat_ocr','en_passport_ocr', 'general_ocr',
            'face_detection', 'face_compare', 'face_id_match', 'face_search', 'liveness_silent',
            'action_liveness'
        ]
    },
    {
        code: 'id',
        name: 'Indonesia',
        flag: '🇮🇩',
        themeColor: 'emerald', // Emerald/Green for Indonesia
        accentColor: '#10b981',
        features: [
            'id_card_ocr', 'driver_license_ocr', 
            'vehicle_license_ocr', 'bank_card_ocr', 'business_license_ocr','id_npwp_ocr',  'general_ocr',
            'face_detection', 'face_compare', 'face_id_match', 'face_search', 'liveness_silent',
            'action_liveness'
        ]
    },
    {
        code: 'my',
        name: 'Malaysia',
        flag: '🇲🇾',
        themeColor: 'amber', // Amber/Orange for Malaysia
        accentColor: '#f59e0b',
        features: [
            'id_card_ocr', 'driver_license_ocr', 
            'vehicle_license_ocr', 'bank_card_ocr', 'business_license_ocr',  'general_ocr',
            'face_detection', 'face_compare', 'face_id_match', 'face_search', 'liveness_silent',
            'action_liveness'
        ]
    },
    {
        code: 'ph',
        name: 'Philippines',
        flag: '🇵🇭',
        themeColor: 'sky', // Sky Blue for Philippines
        accentColor: '#0ea5e9',
        features: [
            'id_card_ocr', 'driver_license_ocr', 
            'vehicle_license_ocr', 'bank_card_ocr', 'business_license_ocr',  'general_ocr',
            'face_detection', 'face_compare', 'face_search', 'liveness_silent',
            'action_liveness'
        ]
    },
    {
        code: 'sg',
        name: 'Singapore',
        flag: '🇸🇬',
        themeColor: 'rose', // Red/Rose for Singapore
        accentColor: '#e11d48',
        features: [
            'id_card_ocr', 'driver_license_ocr', 
            'vehicle_license_ocr', 'bank_card_ocr', 'business_license_ocr', 'en_passport_ocr', 'general_ocr',
            'face_detection', 'face_compare', 'face_id_match', 'face_search', 'liveness_silent',
            'action_liveness'
        ]
    },
    {
        code: 'global',
        name: 'Global / Other',
        flag: '🌏',
        themeColor: 'slate', // Neutral for Global
        accentColor: '#64748b',
        features: [
            'id_card_ocr', 'driver_license_ocr', 
            'vehicle_license_ocr', 'bank_card_ocr', 'business_license_ocr',  'general_ocr','en_passport_ocr',
            'face_detection', 'face_compare', 'face_search', 'liveness_silent',
            'action_liveness'
        ]
    }
];

export type FeatureInputMode = 'single-image' | 'dual-image' | 'video';

export interface FeatureConfig {
    mode: FeatureInputMode;
    endpoint: string;
    label: string;
    description?: string;
    category: 'ocr' | 'face' | 'liveness'; 
    demos?: string[]; // Add demos property for example images
}

export const FEATURE_CONFIG: Record<string, FeatureConfig> = {
    // OCR Features
    id_card_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'ID Card OCR', category: 'ocr' },
    driver_license_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'Driver License OCR', category: 'ocr' },
    vehicle_license_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'Vehicle License OCR', category: 'ocr' },
    bank_card_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'Bank Card OCR', category: 'ocr' },
    business_license_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'Business License OCR', category: 'ocr' },
    general_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'General OCR', category: 'ocr' },
    id_npwp_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'NPWP OCR', category: 'ocr' },
    th_vat_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'Tax documents OCR', category: 'ocr' },
    en_passport_ocr: { mode: 'single-image', endpoint: '/kyc/ocr', label: 'Passport OCR', category: 'ocr' },
    
    // Face Features
    face_detection: { mode: 'single-image', endpoint: '/kyc/face/detect', label: 'Face Detection', category: 'face' },
    face_compare: { mode: 'dual-image', endpoint: '/kyc/face/compare', label: 'Face Compare', category: 'face' },
    face_id_match: { mode: 'dual-image', endpoint: '/kyc/face/id-match', label: 'Face vs ID Card', category: 'face' },
    face_search: { 
        mode: 'single-image', 
        endpoint: '/kyc/face/search', 
        label: 'Face Search (1:N)', 
        category: 'face',
        demos: [
            '/res/example/face_search/20056_1627085782_1627085782.jpg',
            '/res/example/face_search/20590_1627463245.jpg',
            '/res/example/face_search/46933_1627212762_1627212762.jpg',
            '/res/example/face_search/生成女生不同场景照 (1)_cropped.png',
            '/res/example/face_search/生成女生不同场景照 (2)_cropped.png'
        ]
    },
    
    // Liveness Features
    liveness_silent: { mode: 'single-image', endpoint: '/kyc/liveness/silent', label: 'Silent Liveness', category: 'liveness' },
    liveness_video: { mode: 'video', endpoint: '/kyc/liveness/video', label: 'Video Liveness', category: 'liveness' },
    action_liveness: { mode: 'video', endpoint: '/kyc/liveness/action/session', label: 'Action Liveness', category: 'liveness' },

};

export const OCR_TYPE_MAPPING: Record<string, string> = {
  id_card_ocr: 'id_card',
  driver_license_ocr: 'driver_license',
  vehicle_license_ocr: 'vehicle_license',
  bank_card_ocr: 'bank_card',
  business_license_ocr: 'business_license',
  general_ocr: 'general',
  id_npwp_ocr: 'NPWP',
  th_vat_ocr: 'vat_certificate',
  en_passport_ocr: 'passport',
};

export const TRANSLATIONS: Record<Language, Translation> = {
  en,
  th,
  zh,
  vi,
  id,
  ms,
  tl,
  my,
  km,
  lo,
  ta
};

export interface FeatureToggle {
    id: string;
    enabled: boolean;
    label?: string;
    description?: string;
}

// 灰度功能开关配置
// true = 开放, false = 灰度/隐藏
export const FEATURE_FLAGS: Record<string, boolean> = {
    INTEGRATION_PAGE: false, // 暂不开放 Integration 页面
    LOGS_PAGE: false, // API Logs 暂时隐藏
    WEBHOOKS_PAGE: true,
    AUDIT_LOGS: true,
    BILLING_PAGE: true,
    OAUTH_APPS: true,
};

export const MOCK_OCR_RESULT = {
  success: true,
  data: {
    id_number: "1 1005 01234 56 7",
    name_th: "นาย สมมติ นามสกุล",
    name_en: "Mr. Sommut Namsakul",
    date_of_birth: "2535-05-20",
    date_of_issue: "2564-01-15",
    date_of_expiry: "2572-05-19",
    religion: "พุทธ",
    address: "99/99 หมู่ 1 ต.คลองหนึ่ง อ.คลองหลวง จ.ปทุมธานี"
  },
  meta: {
    latency_ms: 145,
    request_id: "req_mock_123456789"
  }
};