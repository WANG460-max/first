"""
教室管理API
"""
from fastapi import APIRouter, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()


class ClassroomCreate(BaseModel):
    name: str
    building: str
    floor: int
    capacity: int
    camera_url: Optional[str] = None


class ClassroomResponse(BaseModel):
    id: int
    name: str
    building: str
    floor: int
    capacity: int
    camera_url: Optional[str]
    status: str
    created_at: datetime


# 模拟数据（后续连接数据库）
mock_classrooms = [
    {
        "id": 1,
        "name": "101教室",
        "building": "教学楼A",
        "floor": 1,
        "capacity": 50,
        "camera_url": "rtsp://192.168.1.101:554/stream",
        "status": "online",
        "created_at": datetime.now()
    },
    {
        "id": 2,
        "name": "201教室",
        "building": "教学楼A",
        "floor": 2,
        "capacity": 60,
        "camera_url": "rtsp://192.168.1.102:554/stream",
        "status": "online",
        "created_at": datetime.now()
    },
    {
        "id": 3,
        "name": "301教室",
        "building": "教学楼B",
        "floor": 3,
        "capacity": 80,
        "camera_url": None,
        "status": "offline",
        "created_at": datetime.now()
    },
]


@router.get("/list")
async def get_classrooms():
    """获取所有教室列表"""
    return {
        "total": len(mock_classrooms),
        "classrooms": mock_classrooms
    }


@router.get("/{classroom_id}")
async def get_classroom(classroom_id: int):
    """获取单个教室详情"""
    for classroom in mock_classrooms:
        if classroom["id"] == classroom_id:
            return classroom
    raise HTTPException(status_code=404, detail="教室不存在")


@router.post("/create")
async def create_classroom(classroom: ClassroomCreate):
    """创建新教室"""
    new_id = max(c["id"] for c in mock_classrooms) + 1 if mock_classrooms else 1
    new_classroom = {
        "id": new_id,
        **classroom.dict(),
        "status": "offline",
        "created_at": datetime.now()
    }
    mock_classrooms.append(new_classroom)
    return {"success": True, "classroom": new_classroom}


@router.delete("/{classroom_id}")
async def delete_classroom(classroom_id: int):
    """删除教室"""
    global mock_classrooms
    mock_classrooms = [c for c in mock_classrooms if c["id"] != classroom_id]
    return {"success": True, "message": "教室已删除"}


@router.get("/{classroom_id}/live")
async def get_classroom_live(classroom_id: int):
    """获取教室实时监控状态（预留接口）"""
    for classroom in mock_classrooms:
        if classroom["id"] == classroom_id:
            return {
                "classroom_id": classroom_id,
                "name": classroom["name"],
                "status": classroom["status"],
                "camera_url": classroom["camera_url"],
                "current_students": 0,
                "behaviors": {
                    "hand_raising": 0,
                    "reading": 0,
                    "writing": 0,
                    "sleeping": 0,
                    "using_phone": 0
                }
            }
    raise HTTPException(status_code=404, detail="教室不存在")
