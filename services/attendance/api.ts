import axios from 'axios';
import { CONFIG } from '../config';

// Create a dedicated axios instance for the Attendance App
// This ensures it uses the Magic Link token and doesn't conflict with the main Console auth
export const attendanceApi = axios.create({
    baseURL: CONFIG.API_BASE_URL,
    timeout: 15000,
});

// Request Interceptor: Attach the Magic Link Token
attendanceApi.interceptors.request.use(
    (config) => {
        // Retrieve the token saved by the AttendanceLayout
        let token = sessionStorage.getItem('attendance_token');
        if (token) {
            // Remove any whitespace or quotes that might have accidentally been saved
            token = token.trim().replace(/^["']|["']$/g, '');
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Standardize error handling
attendanceApi.interceptors.response.use(
    (response) => {
        const res = response.data;
        // Standard response format: { code: number, data: any, message: string }
        if (res.code !== 0 && res.code !== 200) {
            return Promise.reject(new Error(res.message || 'API Error'));
        }
        return res.data;
    },
    (error) => {
        // Handle 401 Unauthorized (Invalid Magic Link)
        if (error.response && error.response.status === 401) {
            sessionStorage.removeItem('attendance_token');
            window.location.reload(); // The layout will show the invalid access screen
        }
        return Promise.reject(error);
    }
);

// ============================================================================
// API Calls
// ============================================================================

export const AttendanceService = {
    // 1. Enrollment
    checkEnrollmentStatus: async (idNumber: string) => {
        return attendanceApi.get(`/attendance/enroll/check?id_number=${encodeURIComponent(idNumber)}`);
    },

    processOCR: async (file: File, idType: string) => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('id_type', idType);
        
        return attendanceApi.post('/attendance/enroll/ocr', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000 // OCR can be slow, increase timeout to 60s
        });
    },

    submitEnrollment: async (data: { session_id: string, id_number: string, name: string, phone: string, face_file: File | Blob, id_type?: string, final_fields?: any, raw_ocr_json?: string }) => {
        const formData = new FormData();
        formData.append('session_id', data.session_id);
        formData.append('id_number', data.id_number);
        formData.append('name', data.name);
        formData.append('phone', data.phone);
        formData.append('face_image', data.face_file, 'enroll_face.jpg');
        
        if (data.id_type) formData.append('id_type', data.id_type);
        if (data.final_fields) formData.append('final_fields', JSON.stringify(data.final_fields));
        if (data.raw_ocr_json) formData.append('raw_ocr_json', data.raw_ocr_json);

        return attendanceApi.post('/attendance/enroll/submit', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 30000
        });
    },

    // Face Quality Check before submission (BFF routing)
    checkFaceQuality: async (face_file: File | Blob) => {
        const formData = new FormData();
        // Matching backend API: c.FormFile("picture")
        formData.append('picture', face_file, 'face_check.jpg');
        
        // Calls the BFF attendance endpoint for face detection instead of direct KYC
        return attendanceApi.post('/attendance/enroll/detect', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 15000
        });
    },

    // 2. Punch-in
    getConfig: async () => {
        return attendanceApi.get('/attendance/punch/config');
    },

    punchIdentityMatch: async (query: string) => {
        return attendanceApi.post('/attendance/punch/identity', { query });
    },

    // Get Organization Punch Config
    getPunchConfig: async () => {
        // Since attendanceApi interceptor already extracts res.data (the inner payload),
        // we can just return the promise. The caller will receive the inner config object directly.
        return attendanceApi.get('/attendance/punch/config');
    },

    createActionLivenessSession: async (): Promise<any> => {
        return attendanceApi.post('/attendance/punch/liveness/session', {}).then((res: any) => res);
    },

    uploadActionLivenessVideo: async (sessionId: string, blob: Blob): Promise<any> => {
        const formData = new FormData();
        formData.append('session_id', sessionId);
        formData.append('video', blob, 'liveness.webm');
        return attendanceApi.post('/attendance/punch/liveness/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 30000
        }).then((res: any) => res);
    },

    verifyActionLiveness: async (sessionId: string): Promise<any> => {
        return attendanceApi.post('/attendance/punch/liveness/verify', { session_id: sessionId }).then((res: any) => res);
    },

    punchIn: async (data: { employee_no?: string, id_number?: string, punch_type: string, fallback_mode?: boolean, fallback_image?: string, latitude?: number, longitude?: number, liveness_file?: File | Blob, liveness_task_id?: string }) => {
        const formData = new FormData();
        if (data.employee_no) formData.append('employee_no', data.employee_no);
        if (data.id_number) formData.append('id_number', data.id_number);
        formData.append('punch_type', data.punch_type);
        if (data.fallback_mode !== undefined) formData.append('fallback_mode', String(data.fallback_mode));
        if (data.latitude !== undefined) formData.append('latitude', String(data.latitude));
        if (data.longitude !== undefined) formData.append('longitude', String(data.longitude));
        if (data.liveness_task_id) formData.append('liveness_task_id', data.liveness_task_id);
        
        // Append the file directly as binary
        if (data.liveness_file) {
            formData.append('liveness_image', data.liveness_file, 'punch_face.jpg');
        } else if (data.fallback_image) {
            // If we have a fallback image in base64, we should ideally convert it to blob too
            // But for now, if the API expects it, we can send it or convert it
            // Assuming fallback_image is base64, we can convert it here:
            try {
                const res = await fetch(data.fallback_image);
                const blob = await res.blob();
                formData.append('liveness_image', blob, 'fallback_face.jpg');
            } catch (e) {
                console.error("Failed to convert fallback image to blob", e);
            }
        }

        return attendanceApi.post('/attendance/punch', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 30000
        });
    },

    getSelfRecords: async (id_number: string, year_month?: string) => {
        let url = `/attendance/self/records?id_number=${encodeURIComponent(id_number)}`;
        if (year_month) {
            url += `&year_month=${encodeURIComponent(year_month)}`;
        }
        return attendanceApi.get(url);
    }
};
