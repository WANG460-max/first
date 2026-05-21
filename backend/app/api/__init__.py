"""
API路由汇总
"""
from fastapi import APIRouter

from app.api.detection import router as detection_router
from app.api.classroom import router as classroom_router
from app.api.statistics import router as statistics_router
from app.api.teacher import router as teacher_router
from app.api.class_manage import router as class_manage_router
from app.api.supervision import router as supervision_router
from app.api.voice import router as voice_router

router = APIRouter()

# 注册子路由
router.include_router(detection_router, prefix="/detection", tags=["行为检测"])
router.include_router(classroom_router, prefix="/classroom", tags=["教室管理"])
router.include_router(statistics_router, prefix="/statistics", tags=["数据统计"])
router.include_router(teacher_router, prefix="/teacher", tags=["教师管理"])
router.include_router(class_manage_router, prefix="/class", tags=["班级管理"])
router.include_router(supervision_router)
router.include_router(voice_router)
