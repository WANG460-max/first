/**
 * 后端API服务模块
 * 对接课堂行为检测与评分系统
 */

const API_BASE = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE) || 'http://localhost:8000/api';

/** 通用请求封装 */
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const resp = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!resp.ok) {
    throw new Error(`API Error: ${resp.status} ${resp.statusText}`);
  }
  return resp.json();
}

// ============================================================
// 类型定义
// ============================================================

/** 单个检测结果 */
export interface Detection {
  class_id: number;
  class_name: string;
  class_name_cn: string;
  category: 'student_positive' | 'student_negative' | 'teacher_active' | 'teacher_neutral' | 'object';
  confidence: number;
  color: string;
  bbox: { x1: number; y1: number; x2: number; y2: number };
}

/** 行为类别 */
export interface BehaviorClass {
  id: number;
  name: string;
  name_cn: string;
  color: string;
  category: string;
}

/** 学生评分结果 */
export interface StudentScore {
  base_score: number;
  positive_bonus: number;
  negative_penalty: number;
  raw_score: number;
  final_score: number;
  grade: string;
  grade_description: string;
  positive_rate: number;
  total_student_behaviors: number;
  behavior_details: {
    class_id: number;
    name_cn: string;
    type: string;
    count: number;
    unit_score: number;
    adjusted_score: number;
  }[];
}

/** 教师评分维度 */
export interface TeacherDimension {
  name_cn: string;
  value: number;
  weight: number;
  detail: string;
}

/** 教师评分结果 */
export interface TeacherScore {
  raw_score: number;
  final_score: number;
  grade: string;
  grade_description: string;
  dimensions: Record<string, TeacherDimension>;
  teacher_active_types: number[];
  teacher_active_total: number;
  interaction_count: number;
  student_positive_count: number;
  student_negative_count: number;
}

/** 完整课堂报告 */
export interface ClassroomReport {
  student_score: StudentScore;
  teacher_score: TeacherScore;
  overall_score: number;
  overall_grade: string;
  overall_description: string;
  suggestions: string[];
  detection_summary: {
    total_detections: number;
    statistics: Record<string, number>;
    category_counts: Record<string, number>;
  };
}

/** 图片检测+评分响应 */
export interface ImageScoreResponse {
  success: boolean;
  image_path: string;
  detections: Detection[];
  statistics: Record<string, number>;
  category_counts: Record<string, number>;
  report: ClassroomReport;
  timestamp: string;
}

/** 图片检测响应 */
export interface ImageDetectionResponse {
  success: boolean;
  image_path: string;
  detections: Detection[];
  statistics: Record<string, number>;
  category_counts: Record<string, number>;
  total_count: number;
  timestamp: string;
}

/** 视频检测+评分响应 */
export interface VideoScoreResponse {
  success: boolean;
  video_path: string;
  frame_count: number;
  duration: number;
  statistics: Record<string, number>;
  category_totals: Record<string, number>;
  timeline: {
    frame: number;
    time: number;
    behaviors: Record<string, number>;
    categories: Record<string, number>;
  }[];
  report: ClassroomReport;
  timestamp: string;
}

/** 模型状态 */
export interface ModelStatus {
  model_loaded: boolean;
  model_path: string;
  model_exists: boolean;
  confidence_threshold: number;
  supported_classes: number;
  using_mock: boolean;
}

/** 评分配置 */
export interface ScoringConfig {
  student: {
    base_score: number;
    behavior_weights: {
      class_id: number;
      name_cn: string;
      score: number;
      type: string;
    }[];
    grade_thresholds: { min: number; max: number; grade: string }[];
  };
  teacher: {
    active_behaviors: { class_id: number; name_cn: string; score: number }[];
    dimension_weights: Record<string, number>;
    grade_thresholds: { min: number; max: number; grade: string }[];
  };
}

// ============================================================
// API 函数
// ============================================================

/** 获取14类行为类别 */
export async function getBehaviorClasses(): Promise<{ classes: BehaviorClass[]; total: number }> {
  return request('/detection/classes');
}

/** 获取评分体系配置 */
export async function getScoringConfig(): Promise<ScoringConfig> {
  return request('/detection/scoring/config');
}

/** 获取模型状态 */
export async function getModelStatus(): Promise<ModelStatus> {
  return request('/detection/model/status');
}

/** 上传图片进行检测 */
export async function detectImage(file: File): Promise<ImageDetectionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const resp = await fetch(`${API_BASE}/detection/image`, { method: 'POST', body: formData });
  return resp.json();
}

/** 上传图片进行检测+评分 */
export async function detectAndScoreImage(file: File, totalStudents = 30): Promise<ImageScoreResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const resp = await fetch(`${API_BASE}/detection/image/score?total_students=${totalStudents}`, {
    method: 'POST',
    body: formData,
  });
  return resp.json();
}

/** 上传视频进行检测+评分 */
export async function detectAndScoreVideo(
  file: File,
  totalStudents = 30,
  durationSeconds = 2700,
): Promise<VideoScoreResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const resp = await fetch(
    `${API_BASE}/detection/video/score?total_students=${totalStudents}&duration_seconds=${durationSeconds}`,
    { method: 'POST', body: formData },
  );
  return resp.json();
}

/** 根据已有检测数据计算评分 */
export async function scoreFromDetections(
  detections: { detections: Detection[] },
  totalStudents = 30,
  durationSeconds = 2700,
): Promise<{ success: boolean; report: ClassroomReport; timestamp: string }> {
  return request(
    `/detection/score?total_students=${totalStudents}&duration_seconds=${durationSeconds}`,
    { method: 'POST', body: JSON.stringify(detections) },
  );
}
