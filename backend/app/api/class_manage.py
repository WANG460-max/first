"""
班级管理API
预留接口，后续接入数据库
"""
from fastapi import APIRouter
from typing import List, Optional
from pydantic import BaseModel

router = APIRouter()


class ClassBase(BaseModel):
    class_name: str
    grade: str
    major: str
    student_count: int
    teacher: str


class ClassCreate(ClassBase):
    pass


class ClassResponse(ClassBase):
    id: str
    avg_attention: float = 0.0
    avg_participation: float = 0.0
    hand_raise_rate: float = 0.0
    total_lessons: int = 0


# 模拟数据
MOCK_CLASSES = [
    {
        "id": "1",
        "class_name": "计算机2301班",
        "grade": "2023级",
        "major": "计算机科学与技术",
        "student_count": 45,
        "teacher": "张明华",
        "avg_attention": 92.5,
        "avg_participation": 85.3,
        "hand_raise_rate": 23.5,
        "total_lessons": 156,
    },
    {
        "id": "2",
        "class_name": "软件工程2301班",
        "grade": "2023级",
        "major": "软件工程",
        "student_count": 48,
        "teacher": "王建国",
        "avg_attention": 90.8,
        "avg_participation": 82.1,
        "hand_raise_rate": 21.5,
        "total_lessons": 148,
    },
]


@router.get("/list")
async def get_classes(
    grade: Optional[str] = None,
    search: Optional[str] = None
):
    """获取班级列表"""
    result = MOCK_CLASSES
    
    if grade and grade != "all":
        result = [c for c in result if c["grade"] == grade]
    
    if search:
        result = [c for c in result if search in c["class_name"] or search in c["major"] or search in c["teacher"]]
    
    return {"success": True, "data": result, "total": len(result)}


@router.get("/{class_id}")
async def get_class(class_id: str):
    """获取单个班级详情"""
    cls = next((c for c in MOCK_CLASSES if c["id"] == class_id), None)
    if not cls:
        return {"success": False, "message": "班级不存在"}
    return {"success": True, "data": cls}


@router.post("/create")
async def create_class(class_data: ClassCreate):
    """创建班级（预留接口）"""
    return {"success": True, "message": "创建成功（模拟）", "id": "new_id"}


@router.put("/{class_id}")
async def update_class(class_id: str, class_data: ClassBase):
    """更新班级信息（预留接口）"""
    return {"success": True, "message": "更新成功（模拟）"}


@router.delete("/{class_id}")
async def delete_class(class_id: str):
    """删除班级（预留接口）"""
    return {"success": True, "message": "删除成功（模拟）"}


@router.get("/{class_id}/students")
async def get_class_students(class_id: str):
    """获取班级学生列表（预留接口）"""
    return {
        "success": True,
        "data": [
            {"id": "s1", "name": "学生1", "attention": 95.2},
            {"id": "s2", "name": "学生2", "attention": 88.5},
        ]
    }


@router.get("/{class_id}/statistics")
async def get_class_statistics(class_id: str):
    """获取班级统计数据"""
    return {
        "success": True,
        "data": {
            "weekly_attention": [88, 90, 89, 92, 91],
            "behavior_distribution": {
                "专注听讲": 65,
                "举手发言": 18,
                "记录笔记": 12,
                "其他": 5
            }
        }
    }
