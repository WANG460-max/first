"""
语音情感识别与分析API
使用 Whisper 进行语音转文字，使用 TextAnalyzer 进行敏感词检测和思政分析
"""

import sys
import os
import tempfile
import uuid
import random
from datetime import datetime
from typing import Optional, List, Dict, Any

from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/voice", tags=["语音情感分析"])


# ═══════════════════════════════════════════════════════════════════════════════
# 导入 Whisper 和 TextAnalyzer
# ═══════════════════════════════════════════════════════════════════════════════

# 获取项目根目录并添加路径
project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
sys.path.insert(0, project_root)

# 导入文本分析模块
from text_analyzer import ContentAnalyzer

# 尝试导入 Whisper
WHISPER_AVAILABLE = False
try:
    import whisper
    import torch
    WHISPER_AVAILABLE = True
except ImportError:
    print("警告: Whisper 未安装，语音转录功能不可用，将使用模拟情感数据")


# 初始化分析器
_text_analyzer: Optional[ContentAnalyzer] = None
_whisper_model = None


def get_text_analyzer() -> ContentAnalyzer:
    """获取文本分析器单例"""
    global _text_analyzer
    if _text_analyzer is None:
        _text_analyzer = ContentAnalyzer()
    return _text_analyzer


def get_whisper_model(model_name: str = "base"):
    """获取 Whisper 模型单例"""
    global _whisper_model
    if _whisper_model is None and WHISPER_AVAILABLE:
        device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"正在加载 Whisper {model_name} 模型 (设备: {device})...")
        _whisper_model = whisper.load_model(model_name, device=device)
        print("Whisper 模型加载完成")
    return _whisper_model


# ═══════════════════════════════════════════════════════════════════════════════
# 数据模型定义
# ═══════════════════════════════════════════════════════════════════════════════


class EmotionCurvePoint(BaseModel):
    time: int
    emotion: str
    intensity: float


class EmotionResult(BaseModel):
    primary: str
    percentages: Dict[str, int]
    curve: List[EmotionCurvePoint]


class IdeologicalResult(BaseModel):
    score: int
    keywords: List[dict]
    categories_summary: Dict[str, int]
    suggestions: List[str]


class SensitiveViolation(BaseModel):
    word: str
    timestamp: str
    severity: str
    context: str
    category_name: Optional[str] = None


class SensitiveResult(BaseModel):
    violations: List[SensitiveViolation]
    warningCount: int
    statistics: Optional[Dict[str, Any]] = None


class VoiceAnalysisResponse(BaseModel):
    success: bool
    analysisId: str
    transcription: Optional[Dict[str, Any]] = None
    emotion: EmotionResult
    ideological: IdeologicalResult
    sensitive: SensitiveResult


class ImprovementRequest(BaseModel):
    analysisId: str
    emotionData: dict
    ideologicalScore: int
    sensitiveWords: List[dict]


class ImprovementResponse(BaseModel):
    teacherSuggestions: List[str]
    ideologicalSuggestions: List[str]
    report: str


# ═══════════════════════════════════════════════════════════════════════════════
# 核心分析函数
# ═══════════════════════════════════════════════════════════════════════════════


def transcribe_audio(audio_path: str, model_name: str = "base") -> Dict[str, Any]:
    """
    使用 Whisper 转录音频

    Args:
        audio_path: 音频文件路径
        model_name: Whisper 模型名称

    Returns:
        Whisper 转录结果
        
    Raises:
        RuntimeError: 当 Whisper 模型不可用时
    """
    if not WHISPER_AVAILABLE:
        raise RuntimeError("Whisper 模型不可用，无法进行语音转录。请确保已安装 openai-whisper 和 torch。")
    
    model = get_whisper_model(model_name)
    if model is None:
        raise RuntimeError("Whisper 模型加载失败，请检查模型配置。")

    result = model.transcribe(
        audio_path,
        language="zh",
        verbose=False
    )
    return result


def analyze_text_content(text: str, segments: List[Dict] = None, duration: float = 0) -> Dict[str, Any]:
    """
    使用 TextAnalyzer 分析文本内容（敏感词检测 + 思政分析）

    Args:
        text: 待分析文本
        segments: Whisper 段落信息
        duration: 音频时长

    Returns:
        文本分析结果
    """
    analyzer = get_text_analyzer()
    return analyzer.analyze_text(text, segments, duration)


def _estimate_emotion_from_text(text: str, segments: List[Dict] = None,
                                duration: float = 0) -> Dict[str, Any]:
    """
    基于文本特征推测基础情感分布。
    无 FunASR 时的合理替代，避免前端显示全零。
    """
    if not text or not text.strip():
        return {
            'primary': 'neutral',
            'percentages': {'joyful': 0, 'serious': 0, 'neutral': 100, 'sad': 0, 'angry': 0},
            'curve': [],
        }

    # 检测负面敏感词
    negative_keywords = {'傻逼', 'sb', '妈的', '操', '混蛋', '废物', '去死', '该死', '笨蛋', '蠢货', '差劲', '恶心', '白痴'}
    positive_keywords = {'爱国', '工匠', '创新', '团结', '奋斗', '优秀', '进步', '发展', '贡献', '责任', '诚信', '善良', '美好'}

    neg_count = sum(text.count(w) for w in negative_keywords)
    pos_count = sum(text.count(w) for w in positive_keywords)

    # 基础分布
    if neg_count > 0:
        primary = 'angry'
        percentages = {
            'joyful': 5,
            'serious': 20,
            'neutral': 30,
            'sad': 15,
            'angry': 30 + min(neg_count * 10, 30),
        }
    elif pos_count > 0:
        primary = 'joyful'
        percentages = {
            'joyful': 35 + min(pos_count * 5, 25),
            'serious': 30,
            'neutral': 25,
            'sad': 5,
            'angry': 5,
        }
    else:
        primary = 'neutral'
        percentages = {
            'joyful': 15,
            'serious': 25,
            'neutral': 40,
            'sad': 10,
            'angry': 10,
        }

    # 归一化到 100
    total = sum(percentages.values())
    for k in percentages:
        percentages[k] = round(percentages[k] / total * 100)

    # 生成简单曲线
    curve = []
    step = max(duration / 10, 1) if duration > 0 else 30
    for t_i, t in enumerate([int(i * step) for i in range(min(10, max(int(duration / step), 1)))]):
        curve.append({
            'time': t,
            'emotion': primary if t_i % 3 != 0 else ('joyful' if pos_count > neg_count else 'serious'),
            'intensity': round(0.3 + 0.4 * (t_i / max(1, duration / step)), 2),
        })

    return {
        'primary': primary,
        'percentages': percentages,
        'curve': curve[:20],
    }


def perform_real_analysis(audio_path: str, file_name: str) -> Dict[str, Any]:
    """
    执行真实的语音转录和文本分析

    Args:
        audio_path: 音频文件临时路径
        file_name: 原始文件名

    Returns:
        完整分析结果
    """
    analysis_id = f"va_{datetime.now().strftime('%Y%m%d%H%M%S')}_{uuid.uuid4().hex[:6]}"

    # 1. 语音转录
    transcription = transcribe_audio(audio_path)
    text = transcription.get("text", "").strip()
    segments = transcription.get("segments", [])

    # 计算时长
    duration = 0
    if segments:
        duration = max(seg.get("end", 0) for seg in segments)

    # 2. 文本分析（敏感词 + 思政）
    if text:
        text_analysis = analyze_text_content(text, segments, duration)
    else:
        text_analysis = {
            "sensitive": {
                "violations": [],
                "warningCount": 0,
                "statistics": {
                    "total": 0,
                    "high_severity": 0,
                    "medium_severity": 0,
                    "low_severity": 0,
                    "categories": {},
                    "risk_level": "安全",
                }
            },
            "ideological": {
                "score": 65,
                "keywords": [],
                "categories_summary": {},
                "categories_detail": {},
                "suggestions": ["未检测到有效文本内容"],
            }
        }

    # 3. 基于文本特征推测情感分布（FunASR 完整情感分析为可选增强）
    emotion = _estimate_emotion_from_text(text, segments, duration)

    return {
        "success": True,
        "analysisId": analysis_id,
        "transcription": {
            "text": text,
            "segments_count": len(segments),
            "duration": round(duration, 1),
            "language": transcription.get("language", "zh"),
        },
        "emotion": emotion,
        "ideological": {
            "score": text_analysis["ideological"].get("score", 65),
            "keywords": [
                {"word": kw.get("word", ""), "count": kw.get("count", 0)}
                for kw in text_analysis["ideological"].get("keywords", [])[:15]
            ],
            "categories_summary": text_analysis["ideological"].get("categories_summary", {}),
            "suggestions": text_analysis["ideological"].get("suggestions", []),
        },
        "sensitive": {
            "violations": [
                {
                    "word": v["word"],
                    "timestamp": v["timestamp"],
                    "severity": v["severity"],
                    "context": v.get("context", v.get("context_before_5s", "")),
                    "category_name": v.get("category_name", ""),
                }
                for v in text_analysis["sensitive"].get("violations", [])
            ],
            "warningCount": text_analysis["sensitive"].get("warningCount", 0),
            "statistics": text_analysis["sensitive"].get("statistics"),
        },
    }


def generate_mock_analysis(file_name: str) -> dict:
    """生成完全模拟的分析数据（仅用于开发调试）"""
    emotions = ['joyful', 'serious', 'neutral', 'sad', 'angry']
    primary = random.choice(emotions[:3])

    percentages = {
        'joyful': random.randint(30, 55),
        'serious': random.randint(20, 40),
        'neutral': random.randint(5, 20),
        'sad': random.randint(2, 10),
        'angry': random.randint(1, 8),
    }
    # Normalize to 100
    total = sum(percentages.values())
    for k in percentages:
        percentages[k] = round(percentages[k] / total * 100)

    curve = []
    for t in range(0, 2701, 180):
        curve.append({
            'time': t,
            'emotion': random.choice(emotions[:3]),
            'intensity': round(random.random() * 0.5 + 0.4, 2),
        })

    keyword_pool = [
        '爱国主义', '工匠精神', '社会主义核心价值观', '家国情怀',
        '民族自信', '文化传承', '科学精神', '人文关怀', '社会责任',
        '创新精神', '团队协作', '诚实守信', '法治意识', '生态文明',
    ]
    keywords = random.sample(keyword_pool, min(6, len(keyword_pool)))
    keywords = [{'word': w, 'count': random.randint(1, 5)} for w in keywords]

    suggestions_pool = [
        '建议增加社会主义核心价值观案例',
        '可在课程中融入爱国主义教育元素',
        '建议结合专业知识点讲授工匠精神',
        '增加中华优秀传统文化相关内容',
    ]
    suggestions = random.sample(suggestions_pool, 2)

    has_violations = random.random() > 0.5
    violations = []
    if has_violations:
        count = random.randint(1, 2)
        for _ in range(count):
            violations.append({
                'word': f'示例敏感词{chr(65 + random.randint(0, 2))}',
                'timestamp': f'00:{random.randint(10, 45):02d}:{random.randint(0, 59):02d}',
                'severity': random.choice(['high', 'medium', 'low']),
                'context': '在课堂讨论中出现了不当言论...',
                'category_name': '脏话/粗口',
            })

    return {
        'success': True,
        'analysisId': f'va_{datetime.now().strftime("%Y%m%d%H%M%S")}_{uuid.uuid4().hex[:6]}',
        'emotion': {
            'primary': primary,
            'percentages': percentages,
            'curve': curve,
        },
        'ideological': {
            'score': random.randint(75, 95),
            'keywords': keywords,
            'categories_summary': {},
            'suggestions': suggestions,
        },
        'sensitive': {
            'violations': violations,
            'warningCount': len(violations),
            'statistics': {
                'total': len(violations),
                'high_severity': sum(1 for v in violations if v['severity'] == 'high'),
                'medium_severity': sum(1 for v in violations if v['severity'] == 'medium'),
                'low_severity': sum(1 for v in violations if v['severity'] == 'low'),
                'categories': {'脏话/粗口': len(violations)} if violations else {},
                'risk_level': '中风险' if violations else '安全',
            }
        },
    }


# ═══════════════════════════════════════════════════════════════════════════════
# API 路由
# ═══════════════════════════════════════════════════════════════════════════════


@router.post("/analyze", response_model=VoiceAnalysisResponse)
async def analyze_voice(file: UploadFile = File(...)):
    """
    上传课堂音频/视频文件，进行语音转录、敏感词检测和思政分析

    工作流程：
    1. 接收音频/视频文件
    2. 使用 Whisper 进行语音转文字
    3. 使用 TextAnalyzer 进行敏感词检测和思政分析
    4. 生成情感数据（目前使用模拟）
    5. 返回完整分析结果
    """
    # 验证文件类型
    allowed_extensions = {'.mp4', '.mov', '.avi', '.mp3', '.wav', '.m4a'}
    ext = '.' + file.filename.rsplit('.', 1)[-1].lower() if '.' in file.filename else ''
    if ext not in allowed_extensions:
        raise HTTPException(status_code=400, detail=f'不支持的文件格式: {ext}')

    # 验证文件大小 (500MB)
    max_size = 500 * 1024 * 1024
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    if file_size > max_size:
        raise HTTPException(status_code=400, detail='文件大小不能超过500MB')

    # 保存文件到临时目录
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp_file:
        content = await file.read()
        tmp_file.write(content)
        tmp_path = tmp_file.name

    try:
        # 执行真实分析
        result = perform_real_analysis(tmp_path, file.filename)
        return result
    except Exception as e:
        import traceback
        error_detail = traceback.format_exc()
        print(f"【语音分析错误】\n{error_detail}")
        # 不静默回退模拟数据，返回明确错误给前端
        raise HTTPException(
            status_code=500,
            detail=f"语音分析失败: {str(e)}"
        )
    finally:
        # 清理临时文件
        try:
            os.unlink(tmp_path)
        except:
            pass


@router.post("/improvement", response_model=ImprovementResponse)
async def get_improvement(request: ImprovementRequest):
    """
    根据分析结果获取改进建议
    """
    # 根据真实评分生成更有针对性的建议
    if request.ideologicalScore >= 90:
        ideo_suggestions = [
            '思政融入自然度高，继续保持当前教学方式',
            '建议适当增加时代精神相关案例，进一步提升课程深度',
        ]
    elif request.ideologicalScore >= 80:
        ideo_suggestions = [
            '思政融入良好，建议适当增加社会主义核心价值观相关案例',
            '可在专业课程中进一步挖掘思政元素，如将专业发展史与民族复兴相结合',
        ]
    elif request.ideologicalScore >= 70:
        ideo_suggestions = [
            '思政元素融入尚可，建议增加工匠精神、科学精神等与专业相关的思政内容',
            '建议增加1-2个体现时代精神的案例，如科技创新、脱贫攻坚等主题',
        ]
    else:
        ideo_suggestions = [
            '建议增加思政元素融入，可从爱国主义、工匠精神等角度切入',
            '在课堂小结时适当引导学生思考专业知识的社会价值',
            '可进一步在专业课程中挖掘思政元素',
        ]

    suggestions = {
        'teacherSuggestions': [
            '主讲教师语音情感以积极正向为主，建议在讲解重点难点时适当增加严肃语气以引起学生重视',
            '课堂节奏把控良好，可在课程后半段增加互动环节，提升学生参与感',
            '建议在开场和总结环节使用更加富有感染力的语调，增强课堂感染力',
        ],
        'ideologicalSuggestions': ideo_suggestions,
        'report': f'''## 语音情感分析报告

**分析ID**: {request.analysisId}
**分析时间**: {datetime.now().strftime("%Y年%m月%d日 %H:%M")}

### 一、教师情感分析
教师课堂语音以正向情感为主，情感状态稳定，适合教学场景。

### 二、思政融入评估
思政元素融入评分：{request.ideologicalScore}分。{'课堂中已包含丰富的思政关键词，表现优秀' if request.ideologicalScore >= 85 else '课堂中已包含部分思政关键词，尚有提升空间' if request.ideologicalScore >= 70 else '思政元素融入较少，建议加强课程思政建设'}。

### 三、敏感词监测
{'检测到' + str(len(request.sensitiveWords)) + '处疑似违规内容，建议及时复核。' if request.sensitiveWords else '未检测到敏感词，课堂内容合规。'}

### 四、综合建议
教师语音表达清晰流畅，课堂组织有序。建议持续关注思政元素的有机融入，提升课程育人效果。''',
    }
    return suggestions


@router.get("/teacher/{teacher_id}/latest", response_model=VoiceAnalysisResponse)
async def get_teacher_latest_analysis(teacher_id: str):
    """
    获取指定教师最近一次语音情感分析结果
    """
    # 模拟返回教师最近分析数据
    result = generate_mock_analysis(f'teacher_{teacher_id}_latest.mp3')
    return result
