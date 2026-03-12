export interface Action {
  id: string;
  label: string;
  labelZh: string;
  icon: string;
}

export const ACTIONS: Action[] = [
  { id: 'face_camera', label: 'Please face the camera', labelZh: '请正视摄像头', icon: '' }, // Prep action
  { id: 'nod', label: 'Nod', labelZh: '点头', icon: '↕️' },
  { id: 'nod_down', label: 'Nod Down', labelZh: '向下点头', icon: '⬇️' },
  { id: 'nod_up', label: 'Nod Up', labelZh: '向上抬头', icon: '⬆️' },
  { id: 'shake_head', label: 'Shake Head', labelZh: '摇头', icon: '↔️' },
  { id: 'blink', label: 'Blink', labelZh: '眨眼', icon: '👁️' },
  { id: 'mouth_open', label: 'Open Mouth', labelZh: '张嘴', icon: '👄' },
  { id: 'turn_left', label: 'Turn Left', labelZh: '向左转头', icon: '⬅️' },
  { id: 'turn_right', label: 'Turn Right', labelZh: '向右转头', icon: '➡️' },
];

export const PREP_DURATION_SEC = 0; // Removed separate prep duration

export interface ActionConfig {
  id: string;
  duration: number; // Duration in seconds
}

export const DEFAULT_ACTION_CONFIG: Record<string, number> = {
  face_camera: 2, // Prep action duration
  nod: 2,
  nod_down: 2,
  nod_up: 2,
  shake_head: 2,
  blink: 2,
  mouth_open: 2,
  turn_left: 2,
  turn_right: 2,
};

export interface ActionChallenge {
  actions: string[]; // List of action IDs
  action_durations?: Record<string, number>; // Optional map of durations from backend
  session_id: string;
  upload_id: string;
  trace_id: string;
  expires_at: string; // ISO timestamp for session expiration
  third_party?: {
    provider: string;
    session_id?: string;
  };
}

export interface ActionDetail {
  action: string;
  passed: boolean;
  confidence: number;
  msg: string;
}

export interface FaceInfo {
  confidence: number;
  quality_score: number;
}

export interface ActionVerifyData {
  passed: boolean;
  required_actions: string[];
  action_details: ActionDetail[];
}

export interface LivenessDetails {
  is_liveness: number;
  liveness_confidence: number;
  is_face_exist: number;
  face_info: FaceInfo;
  action_verify: ActionVerifyData;
}

export interface VerificationResult {
  session_id: string;
  status: string; // "succeeded", "failed"
  details?: LivenessDetails;
  trace_id?: string;
  // Legacy fields (optional/removed)
  // is_live?: boolean; 
  // score?: number;
  message?: string;
  reason_codes?: string[];
}

export type SessionState = 
  | 'idle' 
  | 'starting' 
  | 'permission-request' // New: Requesting camera permission
  | 'camera-ready'       // New: Camera ready, waiting for face/countdown
  | 'counting-down'      // New: Explicit countdown state
  | 'recording' 
  | 'uploading' 
  | 'verifying' 
  | 'completed';
