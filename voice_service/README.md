# 语音情感分析服务 (Voice Emotion Service)

> 基于 FunASR emotion2vec_plus_large 的课堂语音情感识别 API 服务

---

## 一、功能概述

| API | 方法 | 说明 |
|-----|------|------|
| `/api/voice/analyze` | POST | 上传音频，返回情感识别 + 思政评估 + 敏感词监测 |
| `/api/voice/improvement` | POST | 根据分析结果生成改进建议 |
| `/api/voice/model/status` | GET | 查看模型加载状态 |
| `/api/health` | GET | 健康检查 |

---

## 二、快速启动

### 方式一：直接运行

```bash
cd voice_service
pip install -r requirements.txt
python app.py
```

服务启动在 `http://localhost:8001`。

### 方式二：Docker

```bash
cd voice_service
docker build -t voice-service .
docker run -p 8001:8001 voice-service
```

---

## 三、API 测试

### 3.1 健康检查

```bash
curl http://localhost:8001/api/health
```

### 3.2 模型状态

```bash
curl http://localhost:8001/api/voice/model/status
```

### 3.3 上传音频分析

```bash
curl -X POST http://localhost:8001/api/voice/analyze \
  -F "file=@test_audio.wav"
```

### 3.4 获取改进建议

```bash
curl -X POST http://localhost:8001/api/voice/improvement \
  -H "Content-Type: application/json" \
  -d '{
    "analysisId": "va_test_001",
    "emotionData": {"primary": "joyful"},
    "ideologicalScore": 88,
    "sensitiveWords": []
  }'
```

Swagger 文档：http://localhost:8001/docs

---

## 四、模型说明

| 模型 | 用途 | 首次下载大小 |
|------|------|------------|
| `emotion2vec_plus_large` | 语音情感识别 | ~300MB |
| `paraformer-zh` (可选) | 语音转文字(ASR) | ~1GB |
| `fsmn-vad` (可选) | 语音活动检测 | ~50MB |
| `ct-punc` (可选) | 标点恢复 | ~100MB |

模型首次运行会自动从 ModelScope 下载到缓存目录。可通过环境变量 `MODEL_CACHE_DIR` 指定缓存路径。

---

## 五、环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `MODEL_CACHE_DIR` | (ModelScope 默认) | 模型下载缓存目录 |
| `UPLOAD_DIR` | `./uploads` | 上传文件暂存目录 |
| `ASR_MODEL_NAME` | `paraformer-zh` | ASR 模型名称 |

---

## 六、返回数据结构

### POST /api/voice/analyze

```json
{
  "success": true,
  "analysisId": "va_20260503_abc123",
  "emotion": {
    "primary": "joyful",
    "percentages": { "joyful": 45, "serious": 30, "neutral": 15, "sad": 5, "angry": 5 },
    "curve": [
      { "time": 0, "emotion": "neutral", "intensity": 0.6 },
      { "time": 15, "emotion": "joyful", "intensity": 0.9 }
    ]
  },
  "ideological": {
    "score": 88,
    "keywords": [{"word": "爱国主义", "count": 3}],
    "suggestions": ["思政融入自然度高，继续保持"]
  },
  "sensitive": {
    "violations": [
      {"word": "xxx", "timestamp": "00:05:32", "severity": "high", "context": "..."}
    ],
    "warningCount": 1
  }
}
```
