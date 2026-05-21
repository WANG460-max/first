"""
教师管理API
预留接口，后续接入数据库
"""
from fastapi import APIRouter
from typing import List, Optional
from pydantic import BaseModel

router = APIRouter()


class TeacherBase(BaseModel):
    name: str
    department: str
    title: str
    courses: List[str] = []


class TeacherCreate(TeacherBase):
    pass


class TeacherResponse(TeacherBase):
    id: str
    class_count: int = 0
    avg_attention: float = 0.0
    avg_participation: float = 0.0
    total_lessons: int = 0
    rating: float = 0.0


# 模拟数据
MOCK_TEACHERS = [
    {
        "id": "1",
        "name": "张明华",
        "department": "计算机学院",
        "title": "教授",
        "courses": ["数据结构", "算法设计"],
        "class_count": 3,
        "avg_attention": 92.5,
        "avg_participation": 85.3,
        "total_lessons": 156,
        "rating": 4.8,
    },
    {
        "id": "2",
        "name": "李雪梅",
        "department": "计算机学院",
        "title": "副教授",
        "courses": ["操作系统", "计算机网络"],
        "class_count": 2,
        "avg_attention": 89.2,
        "avg_participation": 78.6,
        "total_lessons": 128,
        "rating": 4.6,
    },
]


@router.get("/list")
async def get_teachers(
    department: Optional[str] = None,
    search: Optional[str] = None
):
    """获取教师列表"""
    result = MOCK_TEACHERS
    
    if department and department != "all":
        result = [t for t in result if t["department"] == department]
    
    if search:
        result = [t for t in result if search in t["name"] or any(search in c for c in t["courses"])]
    
    return {"success": True, "data": result, "total": len(result)}


@router.get("/{teacher_id}")
async def get_teacher(teacher_id: str):
    """获取单个教师详情"""
    teacher = next((t for t in MOCK_TEACHERS if t["id"] == teacher_id), None)
    if not teacher:
        return {"success": False, "message": "教师不存在"}
    return {"success": True, "data": teacher}


@router.post("/create")
async def create_teacher(teacher: TeacherCreate):
    """创建教师（预留接口）"""
    return {"success": True, "message": "创建成功（模拟）", "id": "new_id"}


@router.put("/{teacher_id}")
async def update_teacher(teacher_id: str, teacher: TeacherBase):
    """更新教师信息（预留接口）"""
    return {"success": True, "message": "更新成功（模拟）"}


@router.delete("/{teacher_id}")
async def delete_teacher(teacher_id: str):
    """删除教师（预留接口）"""
    return {"success": True, "message": "删除成功（模拟）"}


@router.get("/{teacher_id}/statistics")
async def get_teacher_statistics(teacher_id: str):
    """获取教师教学统计数据"""
    return {
        "success": True,
        "data": {
            "weekly_lessons": 12,
            "monthly_lessons": 48,
            "avg_attention_trend": [85, 87, 89, 91, 92],
            "class_performance": [
                {"class": "计算机2301班", "attention": 92.5},
                {"class": "计算机2302班", "attention": 88.2},
            ]
        }
    }
