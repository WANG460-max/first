"""
课堂行为检测与评分API
支持14类行为检测（学生行为+教师行为+场景物体）及课堂评分
"""
from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from fastapi.responses import JSONResponse
from typing import List, Optional
import os
import uuid
from datetime import datetime

from app.config import settings
from app.services.detector import BehaviorDetector
from app.services.scoring import (
    calculate_student_score,
    calculate_teacher_score,
    calculate_classroom_report,
    STUDENT_BEHAVIOR_SCORES,
    TEACHER_ACTIVE_BEHAVIORS,
    TEACHER_DIMENSION_WEIGHTS,
)

router = APIRouter()

# 初始化检测器（延迟加载）
detector: Optional[BehaviorDetector] = None


def get_detector() -> BehaviorDetector:
    """获取检测器实例"""
    global detector
    if detector is None:
        detector = BehaviorDetector(settings.MODEL_PATH)
    return detector


@router.post("/image")
async def detect_image(file: UploadFile = File(...)):
    """
    单张图片行为检测

    - **file**: 上传的图片文件

    返回检测到的课堂行为列表（14类）及分类统计
    """
    # 验证文件类型
    allowed_types = ["image/jpeg", "image/png", "image/jpg"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="只支持 JPG/PNG 格式图片")

    # 保存上传的文件
    file_ext = file.filename.split(".")[-1]
    file_name = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, file_name)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    try:
        det = get_detector()
        results = det.detect(file_path)

        return {
            "success": True,
            "image_path": f"/uploads/{file_name}",
            "detections": results["detections"],
            "statistics": results["statistics"],
            "category_counts": results.get("category_counts", {}),
            "total_count": results["total_count"],
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"检测失败: {str(e)}")


@router.post("/image/score")
async def detect_and_score_image(
    file: UploadFile = File(...),
    total_students: int = Query(30, description="班级总人数"),
):
    """
    图片检测 + 评分

    上传图片后自动检测并计算学生/教师评分
    """
    allowed_types = ["image/jpeg", "image/png", "image/jpg"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="只支持 JPG/PNG 格式图片")

    file_ext = file.filename.split(".")[-1]
    file_name = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, file_name)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    try:
        det = get_detector()
        results = det.detect(file_path)
        report = calculate_classroom_report(results, total_students)

        return {
            "success": True,
            "image_path": f"/uploads/{file_name}",
            "detections": results["detections"],
            "statistics": results["statistics"],
            "category_counts": results.get("category_counts", {}),
            "report": report,
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"检测评分失败: {str(e)}")


@router.post("/video")
async def detect_video(file: UploadFile = File(...)):
    """
    视频行为检测

    - **file**: 上传的视频文件

    返回视频中检测到的行为统计及时间线
    """
    allowed_types = ["video/mp4", "video/avi", "video/mov"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="只支持 MP4/AVI/MOV 格式视频")

    file_ext = file.filename.split(".")[-1]
    file_name = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, file_name)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    try:
        det = get_detector()
        results = det.detect_video(file_path)

        return {
            "success": True,
            "video_path": f"/uploads/{file_name}",
            "frame_count": results.get("frame_count", 0),
            "fps": results.get("fps", 30),
            "duration": results.get("duration", 0),
            "statistics": results.get("statistics", {}),
            "category_totals": results.get("category_totals", {}),
            "timeline": results.get("timeline", []),
            "sampled_frames": results.get("sampled_frames", 0),
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "error": str(e),
            "frame_count": 0,
            "statistics": {},
            "timestamp": datetime.now().isoformat(),
        }


@router.post("/video/score")
async def detect_and_score_video(
    file: UploadFile = File(...),
    total_students: int = Query(30, description="班级总人数"),
    duration_seconds: float = Query(2700.0, description="课堂时长（秒）"),
):
    """
    视频检测 + 评分

    上传视频后自动检测并计算学生/教师评分及完整课堂报告
    """
    allowed_types = ["video/mp4", "video/avi", "video/mov"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="只支持 MP4/AVI/MOV 格式视频")

    file_ext = file.filename.split(".")[-1]
    file_name = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, file_name)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    try:
        det = get_detector()
        results = det.detect_video(file_path)
        report = calculate_classroom_report(results, total_students, duration_seconds)

        return {
            "success": True,
            "video_path": f"/uploads/{file_name}",
            "frame_count": results.get("frame_count", 0),
            "duration": results.get("duration", 0),
            "statistics": results.get("statistics", {}),
            "category_totals": results.get("category_totals", {}),
            "timeline": results.get("timeline", []),
            "report": report,
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "error": str(e),
            "statistics": {},
            "timestamp": datetime.now().isoformat(),
        }


@router.post("/score")
async def score_from_detections(
    detections: dict,
    total_students: int = Query(30, description="班级总人数"),
    duration_seconds: float = Query(2700.0, description="课堂时长（秒）"),
):
    """
    根据已有检测结果计算评分（无需上传文件）

    适用于前端已有检测数据，直接传入计算评分
    """
    try:
        report = calculate_classroom_report(detections, total_students, duration_seconds)
        return {
            "success": True,
            "report": report,
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"评分计算失败: {str(e)}")


@router.get("/classes")
async def get_behavior_classes():
    """获取支持的14类行为类别"""
    det = get_detector()
    classes = []
    for cls_id in sorted(det.CLASS_NAMES.keys()):
        category = det._categorize_detection(cls_id)
        classes.append({
            "id": cls_id,
            "name": det.CLASS_NAMES[cls_id],
            "name_cn": det.CLASS_NAMES_CN[cls_id],
            "color": det.CLASS_COLORS[cls_id],
            "category": category,
        })
    return {"classes": classes, "total": len(classes)}


@router.get("/scoring/config")
async def get_scoring_config():
    """获取评分体系配置参数"""
    student_weights = []
    for cls_id, info in STUDENT_BEHAVIOR_SCORES.items():
        student_weights.append({
            "class_id": cls_id,
            "name_cn": info["name_cn"],
            "score": info["score"],
            "type": info["type"],
        })

    teacher_behaviors = []
    for cls_id, info in TEACHER_ACTIVE_BEHAVIORS.items():
        teacher_behaviors.append({
            "class_id": cls_id,
            "name_cn": info["name_cn"],
            "score": info["score"],
        })

    return {
        "student": {
            "base_score": 70,
            "behavior_weights": student_weights,
            "grade_thresholds": [
                {"min": 90, "max": 100, "grade": "优秀"},
                {"min": 80, "max": 89, "grade": "良好"},
                {"min": 60, "max": 79, "grade": "一般"},
                {"min": 0, "max": 59, "grade": "较差"},
            ],
        },
        "teacher": {
            "active_behaviors": teacher_behaviors,
            "dimension_weights": TEACHER_DIMENSION_WEIGHTS,
            "grade_thresholds": [
                {"min": 90, "max": 100, "grade": "优秀"},
                {"min": 80, "max": 89, "grade": "良好"},
                {"min": 60, "max": 79, "grade": "一般"},
                {"min": 0, "max": 59, "grade": "需改进"},
            ],
        },
    }


@router.get("/model/status")
async def get_model_status():
    """获取模型状态"""
    model_exists = os.path.exists(settings.MODEL_PATH)

    return {
        "model_loaded": detector is not None and detector.model is not None,
        "model_path": settings.MODEL_PATH,
        "model_exists": model_exists,
        "confidence_threshold": settings.CONFIDENCE_THRESHOLD,
        "supported_classes": 14,
        "using_mock": detector is None or detector.model is None,
    }
