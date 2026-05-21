"""
数据统计API
"""
from fastapi import APIRouter
from typing import Optional
from datetime import datetime, timedelta
import random

router = APIRouter()


@router.get("/overview")
async def get_overview():
    """获取总览数据"""
    return {
        "total_classrooms": 15,
        "online_classrooms": 12,
        "total_students": 450,
        "today_detections": 1256,
        "attention_rate": 85.6,
        "last_updated": datetime.now().isoformat()
    }


@router.get("/behavior/distribution")
async def get_behavior_distribution(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    """获取行为分布统计"""
    return {
        "period": {
            "start": start_date or (datetime.now() - timedelta(days=7)).isoformat(),
            "end": end_date or datetime.now().isoformat()
        },
        "distribution": [
            {"behavior": "举手", "count": 234, "percentage": 18.6},
            {"behavior": "阅读", "count": 456, "percentage": 36.3},
            {"behavior": "写作", "count": 389, "percentage": 31.0},
            {"behavior": "睡觉", "count": 45, "percentage": 3.6},
            {"behavior": "玩手机", "count": 132, "percentage": 10.5},
        ]
    }


@router.get("/behavior/trend")
async def get_behavior_trend(days: int = 7):
    """获取行为趋势数据"""
    trend_data = []
    base_date = datetime.now()
    
    for i in range(days, 0, -1):
        date = base_date - timedelta(days=i)
        trend_data.append({
            "date": date.strftime("%Y-%m-%d"),
            "hand_raising": random.randint(20, 50),
            "reading": random.randint(40, 80),
            "writing": random.randint(35, 70),
            "sleeping": random.randint(2, 15),
            "using_phone": random.randint(10, 30),
        })
    
    return {"days": days, "trend": trend_data}


@router.get("/classroom/{classroom_id}/report")
async def get_classroom_report(classroom_id: int, date: Optional[str] = None):
    """获取教室日报"""
    report_date = date or datetime.now().strftime("%Y-%m-%d")
    
    return {
        "classroom_id": classroom_id,
        "date": report_date,
        "summary": {
            "total_classes": 6,
            "total_students": 45,
            "avg_attention_rate": 82.5,
            "peak_attention_time": "09:30",
            "lowest_attention_time": "14:00"
        },
        "hourly_stats": [
            {"hour": "08:00", "attention_rate": 88.2, "students": 42},
            {"hour": "09:00", "attention_rate": 91.5, "students": 45},
            {"hour": "10:00", "attention_rate": 85.3, "students": 44},
            {"hour": "11:00", "attention_rate": 78.6, "students": 43},
            {"hour": "14:00", "attention_rate": 72.1, "students": 40},
            {"hour": "15:00", "attention_rate": 80.4, "students": 42},
        ],
        "behavior_summary": {
            "hand_raising": {"count": 28, "rate": 12.3},
            "reading": {"count": 156, "rate": 34.5},
            "writing": {"count": 134, "rate": 29.6},
            "sleeping": {"count": 8, "rate": 1.8},
            "using_phone": {"count": 22, "rate": 4.9},
        }
    }


@router.get("/attention/realtime")
async def get_realtime_attention():
    """获取实时专注度数据（用于仪表盘）"""
    classrooms = []
    for i in range(1, 6):
        classrooms.append({
            "classroom_id": i,
            "name": f"{i}0{i}教室",
            "attention_rate": round(random.uniform(70, 95), 1),
            "student_count": random.randint(30, 50),
            "status": "normal" if random.random() > 0.2 else "warning"
        })
    
    return {
        "timestamp": datetime.now().isoformat(),
        "avg_attention_rate": round(sum(c["attention_rate"] for c in classrooms) / len(classrooms), 1),
        "classrooms": classrooms
    }
