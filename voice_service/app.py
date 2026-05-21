"""
语音情感分析服务 — FastAPI + FunASR emotion2vec_plus_large
提供课堂音频/视频的情感识别、思政评估、敏感词监测
"""
import os
import uuid
import re
import logging
from datetime import datetime
from pathlib import Path
from typing import Optional, Dict, Any

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import torch
import numpy as np

# ── Logging ──────────────────────────────────────────────
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("voice_service")

# ── App init ─────────────────────────────────────────────
app = FastAPI(
    title="Voice Emotion Analysis Service",
    version="1.0.0",
    description="FunASR emotion2vec_plus_large 语音情感分析服务",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Config ───────────────────────────────────────────────
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MODEL_CACHE_DIR = os.getenv("MODEL_CACHE_DIR", None)
EMOTION_MODEL_NAME = "emotion2vec_plus_large"
ASR_MODEL_NAME = os.getenv("ASR_MODEL_NAME", "paraformer-zh")

# ── Global model references (lazy load) ──────────────────
emotion_model = None
asr_model = None


# ═══════════════════════════════════════════════════════════
# Model loading
# ═══════════════════════════════════════════════════════════

def get_emotion_model():
    """延迟加载情感识别模型"""
    global emotion_model
    if emotion_model is None:
        try:
            from funasr import AutoModel
            logger.info(f"Loading emotion model: {EMOTION_MODEL_NAME} ...")
            kwargs = {"model": EMOTION_MODEL_NAME}
            if MODEL_CACHE_DIR:
                kwargs["cache_dir"] = MODEL_CACHE_DIR
            emotion_model = AutoModel(**kwargs)
            logger.info("Emotion model loaded successfully")
        except Exception as e:
            logger.warning(f"Emotion model load failed: {e}")
            emotion_model = None
    return emotion_model


def get_asr_model():
    """延迟加载语音识别模型（用于思政文本提取）"""
    global asr_model
    if asr_model is None:
        try:
            from funasr import AutoModel
            logger.info(f"Loading ASR model: {ASR_MODEL_NAME} ...")
            kwargs = {
                "model": ASR_MODEL_NAME,
                "vad_model": "fsmn-vad",
                "punc_model": "ct-punc",
            }
            if MODEL_CACHE_DIR:
                kwargs["cache_dir"] = MODEL_CACHE_DIR
            asr_model = AutoModel(**kwargs)
            logger.info("ASR model loaded successfully")
        except Exception as e:
            logger.warning(f"ASR model load failed (emotion-only mode): {e}")
            asr_model = None
    return asr_model


# ── Whisper model (统一语音转录引擎) ──────────────────────
whisper_model = None

def get_whisper_model():
    """延迟加载 Whisper 模型进行语音转录"""
    global whisper_model
    if whisper_model is None:
        try:
            import whisper
            import torch
            device = "cuda" if torch.cuda.is_available() else "cpu"
            logger.info(f"Loading Whisper model (device: {device}) ...")
            whisper_model = whisper.load_model("base", device=device)
            logger.info("Whisper model loaded successfully")
        except Exception as e:
            logger.warning(f"Whisper model load failed: {e}")
            whisper_model = None
    return whisper_model


def transcribe_with_whisper(audio_path: str) -> dict:
    """
    使用 Whisper 进行语音转录
    返回: {text, segments, language, duration}
    """
    model = get_whisper_model()
    if model is None:
        return {"text": "", "segments": [], "language": "zh", "duration": 0}
    
    try:
        result = model.transcribe(audio_path, language="zh", verbose=False)
        text = result.get("text", "").strip()
        segments = result.get("segments", [])
        
        # 计算总时长
        duration = 0
        if segments:
            duration = max(seg.get("end", 0) for seg in segments)
        
        return {
            "text": text,
            "segments": segments,
            "language": result.get("language", "zh"),
            "duration": round(duration, 1),
        }
    except Exception as e:
        logger.warning(f"Whisper transcription failed: {e}")
        return {"text": "", "segments": [], "language": "zh", "duration": 0}


# ═══════════════════════════════════════════════════════════
# Helper: rule-based ideological keywords (增强版，使用完整词库)
# ═══════════════════════════════════════════════════════════

# 导入 text_analyzer 的完整分析功能
import sys
import os
from pathlib import Path

# 添加项目根目录到 Python 路径
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from text_analyzer import (
    ContentAnalyzer,
    SensitiveWordDetector,
    IdeologicalAnalyzer,
    IDEO_CATEGORIES,
)

# 初始化增强版分析器
_content_analyzer = None

def get_content_analyzer():
    """获取或创建内容分析器实例（延迟加载）"""
    global _content_analyzer
    if _content_analyzer is None:
        _content_analyzer = ContentAnalyzer()
    return _content_analyzer


def extract_ideological_keywords(text: str) -> list:
    """从文本中提取思政关键词（使用增强版分析器）"""
    if not text:
        return []
    
    analyzer = get_content_analyzer()
    result = analyzer.analyze_text(text)
    
    # 返回增强版关键词
    keywords = []
    for kw in result["ideological"].get("keywords", [])[:10]:
        keywords.append({
            "word": kw["word"], 
            "count": kw["count"]
        })
    return keywords


def detect_sensitive_words(text: str, duration: float = 0, segments: list = None) -> list:
    """使用增强版敏感词检测器"""
    if not text:
        return []
    
    analyzer = get_content_analyzer()
    result = analyzer.analyze_text(text, segments, duration)
    
    violations = []
    for v in result["sensitive"].get("violations", []):
        violations.append({
            "word": v["word"],
            "timestamp": v["timestamp"],
            "severity": v["severity"],
            "category_name": v.get("category_name", ""),
            "context": v.get("context", ""),
        })
    return violations


def compute_ideological_score(keywords: list, text: str = "") -> int:
    """使用增强版评分计算"""
    if not text:
        # 简单计算（无原文时）
        if not keywords:
            return 65
        total_hits = sum(k["count"] for k in keywords)
        unique_types = len(keywords)
        return min(95, 65 + unique_types * 3 + total_hits * 2)
    
    # 使用增强版分析器计算评分
    analyzer = get_content_analyzer()
    result = analyzer.analyze_text(text)
    return result["ideological"].get("score", 65)


def generate_ideo_suggestions(keywords: list, score: int, text: str = "") -> list:
    """生成思政改进建议（使用增强版分析器）"""
    if text:
        analyzer = get_content_analyzer()
        result = analyzer.analyze_text(text)
        return result["ideological"].get("suggestions", [])[:3]
    
    # 简单建议（无原文时）
    suggestions = []
    kw_set = {k["word"] for k in keywords}
    if score >= 90:
        suggestions = ["思政融入自然度高，继续保持"]
    elif score >= 80:
        suggestions = ["思政融入良好，建议适当增加时代精神相关案例"]
    else:
        suggestions = ["建议增加思政元素融入，可从爱国主义、工匠精神等角度切入"]
    if "工匠精神" not in kw_set:
        suggestions.append("建议结合专业知识点讲授工匠精神")
    if "爱国主义" not in kw_set:
        suggestions.append("可在课程中融入爱国主义教育元素")
    return suggestions[:3]


# ═══════════════════════════════════════════════════════════
# Core: emotion analysis on audio
# ═══════════════════════════════════════════════════════════

EMOTION_MAP = {
    "neutral": "neutral",
    "happy": "joyful",
    "angry": "angry",
    "sad": "sad",
    "fearful": "fearful",
    "surprised": "joyful",
    "disgusted": "angry",
    "calm": "neutral",
    "excited": "joyful",
}


def analyze_audio_emotion(audio_path: str) -> Dict[str, Any]:
    """
    使用 emotion2vec_plus_large 分析音频情感
    返回结构化情感数据
    """
    model = get_emotion_model()
    if model is None:
        logger.warning("Emotion model not available, using fallback")
        return _fallback_emotion()
    
    try:
        result = model.generate(audio_path, output_dir=None)
    except Exception as e:
        logger.warning(f"Emotion analysis failed: {e}")
        return _fallback_emotion()

    # emotion2vec output format: list of dicts with 'labels' and 'scores'
    labels = []
    scores = []
    timestamps = []

    if isinstance(result, list) and len(result) > 0:
        res = result[0]
        raw_labels = res.get("labels", [])
        raw_scores = res.get("scores", [])

        # Normalize: emotion2vec may return per-frame or per-segment results
        if isinstance(raw_labels, str):
            raw_labels = [raw_labels]
            raw_scores = [raw_scores if isinstance(raw_scores, (int, float)) else 0.5]
        if isinstance(raw_labels, list) and len(raw_labels) > 0:
            labels = raw_labels
            if isinstance(raw_scores, list) and len(raw_scores) == len(labels):
                scores = raw_scores
            else:
                scores = [0.5] * len(labels)
    else:
        # Fallback if model returns unexpected format
        logger.warning("Unexpected emotion model output format, using fallback")
        return _fallback_emotion()

    # Map to our emotion taxonomy
    mapped_labels = [EMOTION_MAP.get(lbl, "neutral") for lbl in labels]

    # Calculate emotion percentages
    from collections import Counter
    emotion_counts = Counter(mapped_labels)
    total = sum(emotion_counts.values())
    percentages = {
        "joyful": 0,
        "serious": 0,
        "neutral": 0,
        "sad": 0,
        "angry": 0,
    }
    for lbl, cnt in emotion_counts.items():
        pct = round(cnt / total * 100) if total > 0 else 0
        # Map "fearful" → "angry" for our 5-category system
        key = lbl if lbl in percentages else "angry"
        percentages[key] += pct

    # Normalize to 100
    total_pct = sum(percentages.values())
    if total_pct > 0:
        for k in percentages:
            percentages[k] = round(percentages[k] / total_pct * 100)

    # Primary emotion
    primary = max(percentages, key=percentages.get)

    # Build time curve (sample ~every 15 seconds)
    segment_count = len(mapped_labels)
    curve = []
    segment_duration = 15  # seconds per segment
    for i, (lbl, score) in enumerate(zip(mapped_labels, scores)):
        curve.append({
            "time": i * segment_duration,
            "emotion": lbl,
            "intensity": round(float(score) if score else 0.5, 2),
        })
    if len(curve) > 20:
        step = len(curve) // 15
        curve = curve[::step][:15]

    return {
        "primary": primary,
        "percentages": percentages,
        "curve": curve,
    }


def _fallback_emotion() -> Dict[str, Any]:
    """当模型输出异常时的 fallback"""
    return {
        "primary": "neutral",
        "percentages": {"joyful": 20, "serious": 25, "neutral": 40, "sad": 10, "angry": 5},
        "curve": [
            {"time": 0, "emotion": "neutral", "intensity": 0.6},
            {"time": 15, "emotion": "neutral", "intensity": 0.7},
            {"time": 30, "emotion": "joyful", "intensity": 0.8},
        ],
    }


# ═══════════════════════════════════════════════════════════
# Pydantic models (与 backend/app/api/voice.py 格式完全一致)
# ═══════════════════════════════════════════════════════════

class EmotionCurvePoint(BaseModel):
    time: int
    emotion: str
    intensity: float


class EmotionResult(BaseModel):
    primary: str
    percentages: Dict[str, int]
    curve: list


class TranscriptionResult(BaseModel):
    text: str
    segments_count: int
    duration: float
    language: str


class IdeologicalResult(BaseModel):
    score: int
    keywords: list
    categories_summary: Optional[Dict[str, int]] = {}
    suggestions: list


class SensitiveViolation(BaseModel):
    word: str
    timestamp: str
    severity: str
    context: str
    category_name: Optional[str] = None


class SensitiveResult(BaseModel):
    violations: list
    warningCount: int
    statistics: Optional[Dict[str, Any]] = None


class VoiceAnalysisResponse(BaseModel):
    success: bool
    analysisId: str
    transcription: Optional[TranscriptionResult] = None
    emotion: EmotionResult
    ideological: IdeologicalResult
    sensitive: SensitiveResult


class ImprovementRequest(BaseModel):
    analysisId: str
    emotionData: dict
    ideologicalScore: int
    sensitiveWords: list


class ImprovementResponse(BaseModel):
    teacherSuggestions: list
    ideologicalSuggestions: list
    report: str


# ═══════════════════════════════════════════════════════════
# API endpoints
# ═══════════════════════════════════════════════════════════

@app.post("/api/voice/analyze", response_model=VoiceAnalysisResponse)
async def analyze_voice(file: UploadFile = File(...)):
    """
    上传课堂音频/视频文件，进行语音情感识别分析
    支持 wav/mp3/m4a/mp4/avi/mov
    
    真实分析流程（与 backend/app/api/voice.py 一致）：
    1. 使用 Whisper 进行语音转文字
    2. 使用 TextAnalyzer 进行敏感词检测和思政分析
    3. 使用 FunASR 进行情感分析
    """
    # Validate extension
    allowed = {".mp4", ".mov", ".avi", ".mp3", ".wav", ".m4a"}
    ext = Path(file.filename).suffix.lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"不支持的文件格式: {ext}")

    # Validate size (500MB max)
    max_size = 500 * 1024 * 1024
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    if file_size > max_size:
        raise HTTPException(status_code=400, detail="文件大小不能超过500MB")

    # Save upload
    analysis_id = f"va_{datetime.now().strftime('%Y%m%d%H%M%S')}_{uuid.uuid4().hex[:6]}"
    save_name = f"{analysis_id}{ext}"
    save_path = UPLOAD_DIR / save_name

    with open(save_path, "wb") as f:
        content = await file.read()
        f.write(content)

    logger.info(f"Analyzing file: {save_name} ({file_size / 1024 / 1024:.1f} MB)")

    try:
        # 1. 语音转录 - 使用 Whisper（与 backend 一致）
        transcription = transcribe_with_whisper(str(save_path))
        text = transcription.get("text", "").strip()
        segments = transcription.get("segments", [])
        duration = transcription.get("duration", 0)

        # 2. 文本分析 - 敏感词检测 + 思政分析（使用增强版分析器）
        if text:
            text_analysis = get_content_analyzer().analyze_text(text, segments, duration)
        else:
            text_analysis = {
                "sensitive": {
                    "violations": [],
                    "warningCount": 0,
                    "statistics": {
                        "total": 0, "high_severity": 0, "medium_severity": 0,
                        "low_severity": 0, "categories": {}, "risk_level": "安全",
                    }
                },
                "ideological": {
                    "score": 65, "keywords": [], "categories_summary": {},
                    "suggestions": ["未检测到有效文本内容"],
                }
            }

        # 3. 情感分析 - 使用 FunASR（可选）
        emotion = analyze_audio_emotion(str(save_path))
        
        # 4. 组装结果（与 backend 格式完全一致）
        return VoiceAnalysisResponse(
            success=True,
            analysisId=analysis_id,
            transcription=TranscriptionResult(
                text=text,
                segments_count=len(segments),
                duration=duration,
                language=transcription.get("language", "zh"),
            ),
            emotion=EmotionResult(**emotion),
            ideological=IdeologicalResult(
                score=text_analysis["ideological"].get("score", 65),
                keywords=[
                    {"word": kw.get("word", ""), "count": kw.get("count", 0)} 
                    for kw in text_analysis["ideological"].get("keywords", [])[:15]
                ],
                categories_summary=text_analysis["ideological"].get("categories_summary", {}),
                suggestions=text_analysis["ideological"].get("suggestions", []),
            ),
            sensitive=SensitiveResult(
                violations=[
                    {
                        "word": v["word"],
                        "timestamp": v["timestamp"],
                        "severity": v["severity"],
                        "context": v.get("context", v.get("context_before_5s", "")),
                        "category_name": v.get("category_name", ""),
                    }
                    for v in text_analysis["sensitive"].get("violations", [])
                ],
                warningCount=text_analysis["sensitive"].get("warningCount", 0),
                statistics=text_analysis["sensitive"].get("statistics"),
            ),
        )

    except Exception as e:
        logger.exception(f"Analysis failed: {e}")
        raise HTTPException(status_code=500, detail=f"情感分析失败: {str(e)}")


@app.post("/api/voice/improvement", response_model=ImprovementResponse)
async def get_improvement(request: ImprovementRequest):
    """
    根据分析结果获取个性化改进建议
    """
    emotion_data = request.emotionData
    primary = emotion_data.get("primary", "neutral")
    ideo_score = request.ideologicalScore
    sensitive_count = len(request.sensitiveWords)

    # Teacher suggestions based on emotion
    teacher_suggestions = []
    if primary == "joyful":
        teacher_suggestions.append("课堂情感积极正向，建议在讲解重点难点时适当增加严肃语气以引起学生重视")
    elif primary == "angry":
        teacher_suggestions.append("课堂情绪较激动，建议适当调整语气，保持平和理性的教学氛围")
    elif primary == "sad":
        teacher_suggestions.append("课堂情绪偏低沉，可尝试增加趣味案例提升课堂活跃度")
    else:
        teacher_suggestions.append("课堂情感状态均衡，可在课程后半段增加互动环节提升学生参与感")

    teacher_suggestions += [
        "建议在开场和总结环节使用更加富有感染力的语调，增强课堂感染力",
        "适当调整语速和音量变化，突出重点内容",
    ]

    # Ideological suggestions
    ideological_suggestions = generate_ideo_suggestions(
        [], ideo_score  # keywords already processed
    )
    if ideo_score < 80:
        ideological_suggestions = [
            "可进一步在专业课程中挖掘思政元素，如将专业发展史与民族复兴相结合",
            "建议增加1-2个体现时代精神的案例",
            "在课堂小结时适当引导学生思考专业知识的社会价值",
        ]

    # Build report
    report_lines = [
        "## 语音情感分析报告",
        "",
        f"**分析ID**: {request.analysisId}",
        f"**分析时间**: {datetime.now().strftime('%Y年%m月%d日 %H:%M')}",
        "",
        "### 一、教师情感分析",
        f"教师课堂语音以{primary}情感为主，情感状态{'积极正向' if primary == 'joyful' else '较为稳定'}。",
        "",
        "### 二、思政融入评估",
        f"思政元素融入评分：{ideo_score}分。",
        "课堂中已包含部分思政关键词，尚有提升空间。" if ideo_score < 85 else "思政融入自然度高。",
        "",
        "### 三、敏感词监测",
        f"{'检测到' + str(sensitive_count) + '处疑似违规内容，建议及时复核。' if sensitive_count > 0 else '未检测到敏感词，课堂内容合规。'}",
        "",
        "### 四、综合建议",
        "教师语音表达清晰，建议持续关注思政元素的有机融入，提升课程育人效果。",
    ]

    return ImprovementResponse(
        teacherSuggestions=teacher_suggestions[:3],
        ideologicalSuggestions=ideological_suggestions[:3],
        report="\n".join(report_lines),
    )


# ═══════════════════════════════════════════════════════════
# Health check
# ═══════════════════════════════════════════════════════════

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "voice-emotion-analysis"}


@app.get("/api/voice/teacher/{teacher_id}/latest")
async def get_teacher_latest_analysis(teacher_id: str):
    """
    获取指定教师的最新语音分析结果（实际应该从数据库获取，此处返回模拟数据）
    真实部署时应该从数据库查询该教师最近一次的分析结果
    """
    # 这里应该从数据库查询，但为了演示返回模拟数据
    # 真实部署时需要对接数据库获取历史分析记录
    logger.info(f"查询教师 {teacher_id} 的最新分析结果")
    
    # 返回一个默认的分析结果结构
    return {
        "success": True,
        "analysisId": f"va_teacher_{teacher_id}_{datetime.now().strftime('%Y%m%d%H%M%S')}",
        "emotion": {
            "primary": "neutral",
            "percentages": {"joyful": 30, "serious": 30, "neutral": 25, "sad": 10, "angry": 5},
            "curve": [
                {"time": 0, "emotion": "neutral", "intensity": 0.6},
                {"time": 300, "emotion": "neutral", "intensity": 0.7},
            ],
        },
        "ideological": {
            "score": 75,
            "keywords": [
                {"word": "爱国主义", "count": 2},
                {"word": "工匠精神", "count": 1},
            ],
            "categories_summary": {},
            "suggestions": ["建议增加思政元素融入"],
        },
        "sensitive": {
            "violations": [],
            "warningCount": 0,
            "statistics": {
                "total": 0, "high_severity": 0, "medium_severity": 0,
                "low_severity": 0, "categories": {}, "risk_level": "安全",
            }
        },
    }


@app.get("/api/voice/model/status")
async def model_status():
    """检查模型加载状态"""
    return {
        "emotion_model_loaded": emotion_model is not None,
        "asr_model_loaded": asr_model is not None,
        "whisper_model_loaded": whisper_model is not None,
        "emotion_model_name": EMOTION_MODEL_NAME,
        "asr_model_name": ASR_MODEL_NAME,
        "whisper_model_name": "base",
    }


@app.get("/")
async def root():
    return {
        "service": "Voice Emotion Analysis Service",
        "docs": "/docs",
        "health": "/api/health",
    }


# ═══════════════════════════════════════════════════════════
# Main entry
# ═══════════════════════════════════════════════════════════

if __name__ == "__main__":
    import uvicorn
    logger.info("Starting Voice Emotion Analysis Service on http://0.0.0.0:8001")
    uvicorn.run("app:app", host="0.0.0.0", port=8001, reload=True)
