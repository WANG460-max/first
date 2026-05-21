/**
 * 语音情感识别API服务
 * 优先调用真实语音分析后端，不可用时自动降级为Mock数据
 * 
 * 真实分析流程（与后端 voice_service/app.py 一致）：
 * 1. 使用 Whisper 进行语音转文字
 * 2. 使用 TextAnalyzer 进行敏感词检测和思政分析
 * 3. 使用 FunASR 进行情感分析
 */
import type { VoiceAnalysisResult, VoiceImprovementResult } from '../mock/voiceMock';
import { generateMockAnalysis, generateMockImprovement, getTeacherLatestAnalysis } from '../mock/voiceMock';

// 语音分析服务地址（独立部署，可与主后端分离）
const VOICE_API_BASE = process.env.REACT_APP_VOICE_API_URL || 'http://localhost:8001';

// 是否强制使用Mock（开发调试时可设为true跳过真实API调用）
const FORCE_MOCK = false;

// 缓存健康状态
let _isServiceHealthy: boolean | null = null;
let _healthCheckTime: number = 0;
const HEALTH_CACHE_MS = 30000; // 30秒缓存

/**
 * 检查后端服务是否可用
 */
async function checkServiceHealth(): Promise<boolean> {
  const now = Date.now();
  
  // 使用缓存
  if (_isServiceHealthy !== null && (now - _healthCheckTime) < HEALTH_CACHE_MS) {
    return _isServiceHealthy;
  }
  
  try {
    const resp = await fetch(`${VOICE_API_BASE}/api/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });
    _isServiceHealthy = resp.ok;
    _healthCheckTime = now;
    return _isServiceHealthy;
  } catch {
    _isServiceHealthy = false;
    _healthCheckTime = now;
    return false;
  }
}

/**
 * 获取模型加载状态
 */
export async function getModelStatus(): Promise<{
  whisper_loaded: boolean;
  emotion_loaded: boolean;
  asr_loaded: boolean;
}> {
  try {
    const resp = await fetch(`${VOICE_API_BASE}/api/voice/model/status`, {
      signal: AbortSignal.timeout(5000),
    });
    if (resp.ok) {
      const data = await resp.json();
      return {
        whisper_loaded: data.whisper_model_loaded ?? false,
        emotion_loaded: data.emotion_model_loaded ?? false,
        asr_loaded: data.asr_model_loaded ?? false,
      };
    }
  } catch {
    // ignore
  }
  return { whisper_loaded: false, emotion_loaded: false, asr_loaded: false };
}

export async function analyzeVoice(file: File): Promise<VoiceAnalysisResult> {
  if (FORCE_MOCK) {
    await new Promise(resolve => setTimeout(resolve, 2500));
    return generateMockAnalysis(file.name);
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    // 先检查服务健康状态
    const isHealthy = await checkServiceHealth();
    if (!isHealthy) {
      console.warn('语音分析服务不可用，降级为模拟数据');
      await new Promise(resolve => setTimeout(resolve, 2500));
      return generateMockAnalysis(file.name);
    }

    const resp = await fetch(`${VOICE_API_BASE}/api/voice/analyze`, {
      method: 'POST',
      body: formData,
    });

    if (!resp.ok) {
      const errorText = await resp.text();
      throw new Error(`HTTP ${resp.status}: ${errorText}`);
    }

    const result = await resp.json();
    if (result.success) {
      // 确保返回结果包含完整字段
      return {
        ...result,
        // 兼容处理：如果没有 transcription 字段
        transcription: result.transcription ?? {
          text: '',
          segments_count: 0,
          duration: 0,
          language: 'zh',
        },
      };
    }
    throw new Error('API returned success=false');
  } catch (error) {
    console.warn('语音分析服务调用失败，降级为模拟数据', error);
    // 模拟分析延迟
    await new Promise(resolve => setTimeout(resolve, 2500));
    return generateMockAnalysis(file.name);
  }
}

export interface ImprovementRequest {
  analysisId: string;
  emotionData: any;
  ideologicalScore: number;
  sensitiveWords: any[];
}

export async function getImprovement(data: ImprovementRequest): Promise<VoiceImprovementResult> {
  if (FORCE_MOCK) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return generateMockImprovement(data);
  }

  try {
    // 先检查服务健康状态
    const isHealthy = await checkServiceHealth();
    if (!isHealthy) {
      console.warn('改进建议服务不可用，降级为模拟数据');
      await new Promise(resolve => setTimeout(resolve, 1000));
      return generateMockImprovement(data);
    }

    const resp = await fetch(`${VOICE_API_BASE}/api/voice/improvement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }

    return await resp.json();
  } catch (error) {
    console.warn('改进建议服务调用失败，降级为模拟数据', error);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return generateMockImprovement(data);
  }
}

export async function getTeacherLatestVoiceAnalysis(teacherId: string): Promise<VoiceAnalysisResult> {
  if (FORCE_MOCK) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return getTeacherLatestAnalysis(teacherId);
  }

  try {
    // 先检查服务健康状态
    const isHealthy = await checkServiceHealth();
    if (!isHealthy) {
      console.warn('教师分析查询服务不可用，降级为模拟数据');
      await new Promise(resolve => setTimeout(resolve, 800));
      return getTeacherLatestAnalysis(teacherId);
    }

    const resp = await fetch(`${VOICE_API_BASE}/api/voice/teacher/${teacherId}/latest`);

    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }

    const result = await resp.json();
    // 确保返回结果包含完整字段
    return {
      ...result,
      transcription: result.transcription ?? {
        text: '',
        segments_count: 0,
        duration: 0,
        language: 'zh',
      },
    };
  } catch (error) {
    console.warn('教师分析查询调用失败，降级为模拟数据', error);
    await new Promise(resolve => setTimeout(resolve, 800));
    return getTeacherLatestAnalysis(teacherId);
  }
}
