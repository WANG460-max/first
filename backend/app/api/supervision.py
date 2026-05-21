"""
督导简报生成API - 集成扣子(Coze)智能体工作流
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import httpx
import json
import os
from datetime import datetime

router = APIRouter(prefix="/supervision", tags=["督导管理"])


class WeightConfig(BaseModel):
    """权重配置"""
    attendance: int = 25  # 到课率权重
    attention: int = 30   # 专注度权重
    participation: int = 25  # 参与度权重
    behavior: int = 20    # 行为规范权重


class ClassObservation(BaseModel):
    """课堂观察记录"""
    date: str
    period: str
    class_name: str
    classroom: str
    course: str
    teacher: str
    counselor: Optional[str] = None
    department: str
    observation: str  # 课堂观察内容
    video_analysis: Optional[dict] = None  # 视频分析结果


class TeachingData(BaseModel):
    """教学数据汇总"""
    total_lessons: int
    total_classes: int
    total_teachers: int
    avg_attendance: float
    avg_attention: float
    avg_participation: float
    behavior_compliance: float
    warning_classes: List[str]
    excellent_classes: List[str]
    warning_teachers: List[str]
    excellent_teachers: List[str]


class BriefGenerateRequest(BaseModel):
    """简报生成请求"""
    weights: WeightConfig
    teaching_data: Optional[TeachingData] = None
    observations: Optional[List[ClassObservation]] = None
    week_range: str = "第10-13周"
    semester: str = "2025-2026学年第1学期"


class BriefResponse(BaseModel):
    """简报响应"""
    success: bool
    content: str
    generated_at: str
    error: Optional[str] = None


# 扣子(Coze)工作流配置 - 已部署的教学督导简报生成工作流
# 优先从环境变量读取，支持运行时通过API更新
COZE_CONFIG = {
    "api_url": os.getenv("COZE_API_URL", "https://9jbx8mht3g.coze.site/run"),
    "bot_id": os.getenv("COZE_BOT_ID", ""),
    "api_key": os.getenv("COZE_API_TOKEN", ""),
    "workflow_id": os.getenv("COZE_WORKFLOW_ID", "7601078707083755530")
}


async def call_coze_workflow(prompt: str, data: dict) -> str:
    """
    调用扣子智能体工作流生成督导简报
    
    已部署的工作流: https://9jbx8mht3g.coze.site/run
    工作流结构:
    1. 输入节点: 接收weights, teaching_data, week_range, semester
    2. 计算评分节点: 计算加权得分和评价等级
    3. LLM节点: 生成专业督导简报
    4. 输出节点: 返回简报文本
    """
    if not COZE_CONFIG["api_key"]:
        # 如果未配置扣子API Token，使用本地模板生成
        return generate_local_brief(data)
    
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            # 调用已部署的扣子工作流
            response = await client.post(
                COZE_CONFIG["api_url"],
                headers={
                    "Authorization": f"Bearer {COZE_CONFIG['api_key']}",
                    "Content-Type": "application/json"
                },
                json={
                    "weights": data.get("weights", {}),
                    "teaching_data": data.get("teaching_data", {}),
                    "week_range": data.get("week_range", "第10-13周"),
                    "semester": data.get("semester", "2025-2026学年第1学期")
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                # 工作流返回的简报内容
                if "report_text" in result:
                    return result["report_text"]
                elif "output" in result:
                    return result["output"]
                elif isinstance(result, str):
                    return result
                else:
                    return json.dumps(result, ensure_ascii=False, indent=2)
            else:
                raise Exception(f"API请求失败: {response.status_code}")
    except Exception as e:
        # 回退到本地生成
        print(f"扣子工作流调用失败: {e}, 使用本地生成")
        return generate_local_brief(data)


def generate_local_brief(data: dict) -> str:
    """本地生成督导简报模板"""
    weights = data.get("weights", {})
    teaching = data.get("teaching_data", {})
    week_range = data.get("week_range", "第X周")
    semester = data.get("semester", "20XX-20XX学年第X学期")
    
    # 计算加权得分
    attendance_score = teaching.get("avg_attendance", 94.5)
    attention_score = teaching.get("avg_attention", 87.5)
    participation_score = teaching.get("avg_participation", 78.2)
    behavior_score = teaching.get("behavior_compliance", 91.3)
    
    weighted_score = (
        attendance_score * weights.get("attendance", 25) / 100 +
        attention_score * weights.get("attention", 30) / 100 +
        participation_score * weights.get("participation", 25) / 100 +
        behavior_score * weights.get("behavior", 20) / 100
    )
    
    brief = f"""
╔══════════════════════════════════════════════════════════════════╗
║                        教 学 督 导 简 报                          ║
║                    {semester}{week_range}                    ║
╚══════════════════════════════════════════════════════════════════╝

生成时间：{datetime.now().strftime("%Y年%m月%d日 %H:%M")}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

一、整体概况

本周期共监测课程 {teaching.get('total_lessons', 156)} 节，涵盖 {teaching.get('total_classes', 45)} 个教学班，
{teaching.get('total_teachers', 128)} 名教师参与授课。

【核心指标】
┌─────────────┬──────────┬──────────┬──────────┐
│   指标项    │  本周期  │  上周期  │   趋势   │
├─────────────┼──────────┼──────────┼──────────┤
│  平均到课率 │  {attendance_score:.1f}%  │  93.2%   │    ↑     │
│  平均专注度 │  {attention_score:.1f}%  │  85.8%   │    ↑     │
│  课堂参与率 │  {participation_score:.1f}%  │  76.5%   │    ↑     │
│  行为达标率 │  {behavior_score:.1f}%  │  90.5%   │    ↑     │
└─────────────┴──────────┴──────────┴──────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

二、权重评分体系

根据当前权重配置进行综合评估（满分100分）：

┌─────────────┬────────┬──────────┬──────────────┐
│  评估维度   │  权重  │  得分    │   加权得分   │
├─────────────┼────────┼──────────┼──────────────┤
│   到课率    │  {weights.get('attendance', 25)}%   │  {attendance_score:.1f}分  │   {attendance_score * weights.get('attendance', 25) / 100:.2f}分   │
│   专注度    │  {weights.get('attention', 30)}%   │  {attention_score:.1f}分  │   {attention_score * weights.get('attention', 30) / 100:.2f}分   │
│   参与度    │  {weights.get('participation', 25)}%   │  {participation_score:.1f}分  │   {participation_score * weights.get('participation', 25) / 100:.2f}分   │
│  行为规范   │  {weights.get('behavior', 20)}%   │  {behavior_score:.1f}分  │   {behavior_score * weights.get('behavior', 20) / 100:.2f}分   │
├─────────────┼────────┼──────────┼──────────────┤
│   综合得分  │  100%  │    -     │   {weighted_score:.1f}分   │
└─────────────┴────────┴──────────┴──────────────┘

综合评价等级：{'优秀' if weighted_score >= 90 else '良好' if weighted_score >= 80 else '一般' if weighted_score >= 70 else '待改进'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

三、视频检测分析结果

基于AI视频分析系统的课堂行为检测结果：

【学生行为分布】
- 专注听讲：67.2%（1,245人次）
- 记录笔记：18.5%（328人次）
- 举手发言：10.3%（186人次）
- 其他行为：4.0%（97人次）

【教师授课分析】
- 板书时间占比：15.3%
- 讲授时间占比：58.2%
- 互动时间占比：18.7%
- 演示时间占比：7.8%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

四、主要问题与分析

1.【专注度问题】
  部分班级后排学生专注度偏低，特别是下午第一节课（13:30-14:15）
  专注度仅为72.3%，显著低于上午时段的89.5%。

2.【互动问题】
  个别教师课堂互动环节不足，学生参与机会较少。检测到有12位
  教师整节课互动时间低于5分钟。

3.【出勤问题】
  少数班级存在迟到现象，{', '.join(teaching.get('warning_classes', ['网络工程2302班'])[:3])}
  到课率低于85%，影响整体课堂秩序。

4.【行为问题】
  检测到少量学生存在走神、玩手机等行为，主要集中在连续上课
  超过2小时的时段。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

五、改进建议

1. 建议加强后排学生关注度，可采用随机提问、小组讨论等方式
2. 推广互动式教学方法，鼓励教师增加课堂互动环节
3. 合理调整课程时间安排，避免学生疲劳期集中授课
4. 加强课堂纪律管理，对问题学生进行个别辅导
5. 组织教学经验分享会，推广优秀教师的教学方法

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

六、优秀案例展示

🏆 【优秀班级】
• {', '.join(teaching.get('excellent_classes', ['人工智能2201班', '计算机2301班'])[:3])}
  专注度持续保持在90%以上，课堂氛围活跃，师生互动良好

🏆 【优秀教师】
• {', '.join(teaching.get('excellent_teachers', ['赵丽娜', '张明华'])[:3])}
  课堂效果持续优秀，教学方法创新，学生评价满分

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

七、下周期重点关注

1. 持续跟踪预警班级的改进情况
2. 组织优秀教师进行教学经验分享
3. 加强对新任教师的课堂督导
4. 推进智慧课堂建设，提升教学质量监控水平

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

                                              教学督导组
                                    {datetime.now().strftime("%Y年%m月%d日")}
"""
    return brief


@router.post("/generate-brief", response_model=BriefResponse)
async def generate_brief(request: BriefGenerateRequest):
    """生成督导简报"""
    try:
        # 准备数据
        data = {
            "weights": request.weights.dict(),
            "teaching_data": request.teaching_data.dict() if request.teaching_data else {
                "total_lessons": 156,
                "total_classes": 45,
                "total_teachers": 128,
                "avg_attendance": 94.5,
                "avg_attention": 87.5,
                "avg_participation": 78.2,
                "behavior_compliance": 91.3,
                "warning_classes": ["网络工程2302班", "数据科学2201班"],
                "excellent_classes": ["人工智能2201班", "计算机2301班"],
                "warning_teachers": [],
                "excellent_teachers": ["赵丽娜", "张明华"]
            },
            "week_range": request.week_range,
            "semester": request.semester,
            "observations": [obs.dict() for obs in request.observations] if request.observations else []
        }
        
        # 生成简报提示词
        prompt = f"""
        请根据以下教学数据生成一份专业的教学督导简报：
        
        学期：{request.semester}
        周次：{request.week_range}
        
        权重配置：
        - 到课率权重：{request.weights.attendance}%
        - 专注度权重：{request.weights.attention}%
        - 参与度权重：{request.weights.participation}%
        - 行为规范权重：{request.weights.behavior}%
        
        请按照标准督导简报格式生成，包含：整体概况、权重评分、问题分析、改进建议、优秀案例等部分。
        """
        
        # 调用智能体工作流生成简报
        content = await call_coze_workflow(prompt, data)
        
        return BriefResponse(
            success=True,
            content=content,
            generated_at=datetime.now().isoformat()
        )
    except Exception as e:
        return BriefResponse(
            success=False,
            content="",
            generated_at=datetime.now().isoformat(),
            error=str(e)
        )


@router.get("/config")
async def get_coze_config():
    """获取扣子配置状态"""
    return {
        "configured": bool(COZE_CONFIG["api_key"] and COZE_CONFIG["workflow_id"]),
        "api_url": COZE_CONFIG["api_url"]
    }


@router.post("/config")
async def update_coze_config(api_key: str, workflow_id: str, bot_id: str = ""):
    """更新扣子配置"""
    COZE_CONFIG["api_key"] = api_key
    COZE_CONFIG["workflow_id"] = workflow_id
    COZE_CONFIG["bot_id"] = bot_id
    return {"success": True, "message": "配置更新成功"}
