"""
课堂行为评分服务
基于检测结果计算学生和教师的课堂表现评分

评分参数严格与 SCB-Dataset5 的14类数据集对应：
  学生正面行为: hand-raising(0), read(1), write(2), discuss(5), answer(7)
  学生负面行为: BowHead(3), TurnHead(4)
  教师积极教学: guide(6), On-stage interaction(8), blackboard-writing(9)
  教师中性行为: teacher(10), stand(11)
  场景物体:     screen(12), blackBoard(13)
"""
from typing import Dict, List, Any, Optional
from collections import defaultdict
import math


# ============================================================
# 学生行为评分权重（与实际14类数据集对应）
# ============================================================
STUDENT_BEHAVIOR_SCORES = {
    # 正面行为（加分）
    0: {"name_cn": "举手", "score": 15, "type": "positive"},
    1: {"name_cn": "阅读", "score": 8, "type": "positive"},
    2: {"name_cn": "书写", "score": 8, "type": "positive"},
    5: {"name_cn": "讨论", "score": 10, "type": "positive"},
    7: {"name_cn": "回答问题", "score": 15, "type": "positive"},
    # 负面行为（扣分）
    3: {"name_cn": "低头", "score": -8, "type": "negative"},
    4: {"name_cn": "转头", "score": -5, "type": "negative"},
}

# 教师积极教学行为（用于教师评分中的多样性计算）
TEACHER_ACTIVE_BEHAVIORS = {
    6: {"name_cn": "指导", "score": 20, "type": "active"},
    8: {"name_cn": "讲台互动", "score": 15, "type": "active"},
    9: {"name_cn": "板书", "score": 10, "type": "active"},
}

# 教师评分五维度权重
TEACHER_DIMENSION_WEIGHTS = {
    "teaching_diversity": 0.20,     # 教学方式多样性
    "interaction_rate": 0.25,       # 师生互动率
    "guidance_rate": 0.20,          # 巡回指导率
    "student_engagement": 0.20,     # 学生参与度
    "class_discipline": 0.15,       # 课堂纪律度
}

# 学生评级标准
STUDENT_GRADE_THRESHOLDS = [
    (90, 100, "优秀", "积极参与，表现突出"),
    (80, 89, "良好", "认真听课，偶有互动"),
    (60, 79, "一般", "基本听课，参与度低"),
    (0, 59, "较差", "频繁出现负面行为"),
]

# 教师评级标准
TEACHER_GRADE_THRESHOLDS = [
    (90, 100, "优秀", "教学方法多样，互动充分"),
    (80, 89, "良好", "教学规范，有一定互动"),
    (60, 79, "一般", "教学基本完成，互动较少"),
    (0, 59, "需改进", "教学单一，学生参与度低"),
]


def _get_grade(score: float, thresholds: list) -> Dict[str, str]:
    """根据分数获取评级"""
    for low, high, grade, desc in thresholds:
        if low <= score <= high:
            return {"grade": grade, "description": desc}
    return {"grade": "未知", "description": ""}


def calculate_student_score(detection_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    计算学生课堂表现评分

    公式: 最终得分 = max(0, min(100, 基础分70 + 正面加分 + 负面扣分))

    Args:
        detection_result: 检测器返回的结果（含 detections 列表）

    Returns:
        学生评分结果
    """
    base_score = 70.0
    positive_total = 0.0
    negative_total = 0.0
    behavior_details = []

    # 统计各类学生行为次数
    student_behavior_counts = defaultdict(int)
    for det in detection_result.get("detections", []):
        cls_id = det.get("class_id")
        if cls_id in STUDENT_BEHAVIOR_SCORES:
            student_behavior_counts[cls_id] += 1

    # 计算得分
    for cls_id, count in student_behavior_counts.items():
        info = STUDENT_BEHAVIOR_SCORES[cls_id]
        raw = info["score"] * count
        # 正面行为加分递减（避免刷分），负面行为扣分递增（惩罚累犯）
        if info["type"] == "positive":
            adjusted = info["score"] * math.log2(count + 1)
            positive_total += adjusted
        else:
            adjusted = info["score"] * min(count, 5)  # 扣分上限5次
            negative_total += adjusted

        behavior_details.append({
            "class_id": cls_id,
            "name_cn": info["name_cn"],
            "type": info["type"],
            "count": count,
            "unit_score": info["score"],
            "adjusted_score": round(adjusted, 1),
        })

    raw_score = base_score + positive_total + negative_total
    final_score = max(0.0, min(100.0, raw_score))
    grade_info = _get_grade(final_score, STUDENT_GRADE_THRESHOLDS)

    # 正面行为率
    total_student_behaviors = sum(
        c for cid, c in student_behavior_counts.items()
    )
    positive_count = sum(
        c for cid, c in student_behavior_counts.items()
        if STUDENT_BEHAVIOR_SCORES[cid]["type"] == "positive"
    )
    positive_rate = (
        round(positive_count / total_student_behaviors * 100, 1)
        if total_student_behaviors > 0 else 0.0
    )

    return {
        "base_score": base_score,
        "positive_bonus": round(positive_total, 1),
        "negative_penalty": round(negative_total, 1),
        "raw_score": round(raw_score, 1),
        "final_score": round(final_score, 1),
        "grade": grade_info["grade"],
        "grade_description": grade_info["description"],
        "positive_rate": positive_rate,
        "total_student_behaviors": total_student_behaviors,
        "behavior_details": sorted(
            behavior_details, key=lambda x: abs(x["adjusted_score"]), reverse=True
        ),
    }


def calculate_teacher_score(
    detection_result: Dict[str, Any],
    total_students: int = 30,
    duration_seconds: float = 2700.0,
) -> Dict[str, Any]:
    """
    计算教师课堂表现评分（五维度加权）

    维度:
      1. 教学方式多样性 = 使用的教学行为种类数 / 3（guide, interaction, writing）
      2. 师生互动率 = (举手+回答次数) / 总采样帧数
      3. 巡回指导率 = guide行为帧数 / 总采样帧数
      4. 学生参与度 = 学生正面行为次数 / (学生正面+负面总次数)
      5. 课堂纪律度 = 1 - 学生负面行为次数 / (学生正面+负面总次数)

    Args:
        detection_result: 检测器返回的结果
        total_students: 班级总人数（用于归一化）
        duration_seconds: 课堂时长（秒），默认45分钟

    Returns:
        教师评分结果
    """
    detections = detection_result.get("detections", [])
    timeline = detection_result.get("timeline", [])
    sampled_frames = max(len(timeline), 1)

    # ---------- 维度1: 教学方式多样性 ----------
    teacher_active_ids_found = set()
    teacher_active_total = 0
    for det in detections:
        cls_id = det.get("class_id")
        if cls_id in TEACHER_ACTIVE_BEHAVIORS:
            teacher_active_ids_found.add(cls_id)
            teacher_active_total += 1

    total_active_types = len(TEACHER_ACTIVE_BEHAVIORS)  # 3
    diversity = len(teacher_active_ids_found) / total_active_types
    diversity = min(diversity, 1.0)

    # ---------- 维度2: 师生互动率 ----------
    interaction_count = 0
    for det in detections:
        if det.get("class_id") in {0, 7}:  # 举手、回答
            interaction_count += 1

    interaction_rate = min(interaction_count / sampled_frames, 1.0)

    # ---------- 维度3: 巡回指导率 ----------
    guide_frames = 0
    for frame_data in timeline:
        behaviors = frame_data.get("behaviors", {})
        if "指导" in behaviors:
            guide_frames += 1

    guidance_rate = min(guide_frames / sampled_frames, 1.0)

    # ---------- 维度4: 学生参与度 ----------
    student_positive_count = 0
    student_negative_count = 0
    for det in detections:
        cls_id = det.get("class_id")
        if cls_id in STUDENT_BEHAVIOR_SCORES:
            if STUDENT_BEHAVIOR_SCORES[cls_id]["type"] == "positive":
                student_positive_count += 1
            else:
                student_negative_count += 1

    total_student = student_positive_count + student_negative_count
    student_engagement = (
        student_positive_count / total_student if total_student > 0 else 0.5
    )

    # ---------- 维度5: 课堂纪律度 ----------
    discipline = (
        1.0 - student_negative_count / total_student if total_student > 0 else 1.0
    )

    # ---------- 加权计算总分 ----------
    dimensions = {
        "teaching_diversity": {
            "name_cn": "教学方式多样性",
            "value": round(diversity, 3),
            "weight": TEACHER_DIMENSION_WEIGHTS["teaching_diversity"],
            "detail": f"使用了{len(teacher_active_ids_found)}/{total_active_types}种教学方式",
        },
        "interaction_rate": {
            "name_cn": "师生互动率",
            "value": round(interaction_rate, 3),
            "weight": TEACHER_DIMENSION_WEIGHTS["interaction_rate"],
            "detail": f"互动行为{interaction_count}次/{sampled_frames}帧",
        },
        "guidance_rate": {
            "name_cn": "巡回指导率",
            "value": round(guidance_rate, 3),
            "weight": TEACHER_DIMENSION_WEIGHTS["guidance_rate"],
            "detail": f"指导出现{guide_frames}/{sampled_frames}帧",
        },
        "student_engagement": {
            "name_cn": "学生参与度",
            "value": round(student_engagement, 3),
            "weight": TEACHER_DIMENSION_WEIGHTS["student_engagement"],
            "detail": f"正面{student_positive_count}/总{total_student}",
        },
        "class_discipline": {
            "name_cn": "课堂纪律度",
            "value": round(discipline, 3),
            "weight": TEACHER_DIMENSION_WEIGHTS["class_discipline"],
            "detail": f"负面{student_negative_count}/总{total_student}",
        },
    }

    weighted_sum = sum(
        d["value"] * d["weight"] for d in dimensions.values()
    )
    raw_score = weighted_sum * 100
    final_score = max(0.0, min(100.0, raw_score))
    grade_info = _get_grade(final_score, TEACHER_GRADE_THRESHOLDS)

    return {
        "raw_score": round(raw_score, 1),
        "final_score": round(final_score, 1),
        "grade": grade_info["grade"],
        "grade_description": grade_info["description"],
        "dimensions": dimensions,
        "teacher_active_types": list(teacher_active_ids_found),
        "teacher_active_total": teacher_active_total,
        "interaction_count": interaction_count,
        "student_positive_count": student_positive_count,
        "student_negative_count": student_negative_count,
    }


def calculate_classroom_report(
    detection_result: Dict[str, Any],
    total_students: int = 30,
    duration_seconds: float = 2700.0,
) -> Dict[str, Any]:
    """
    生成完整的课堂分析报告（学生评分 + 教师评分 + 综合分析）

    Args:
        detection_result: 检测器返回的完整结果
        total_students: 班级总人数
        duration_seconds: 课堂时长（秒）

    Returns:
        完整课堂报告
    """
    student_score = calculate_student_score(detection_result)
    teacher_score = calculate_teacher_score(
        detection_result, total_students, duration_seconds
    )

    # 综合评分 = 学生评分 * 0.5 + 教师评分 * 0.5
    overall_score = round(
        student_score["final_score"] * 0.5 + teacher_score["final_score"] * 0.5, 1
    )
    overall_grade = _get_grade(overall_score, STUDENT_GRADE_THRESHOLDS)

    # 生成建议
    suggestions = _generate_suggestions(student_score, teacher_score)

    return {
        "student_score": student_score,
        "teacher_score": teacher_score,
        "overall_score": overall_score,
        "overall_grade": overall_grade["grade"],
        "overall_description": overall_grade["description"],
        "suggestions": suggestions,
        "detection_summary": {
            "total_detections": detection_result.get("total_count", 0),
            "statistics": detection_result.get("statistics", {}),
            "category_counts": detection_result.get("category_counts", {}),
        },
    }


def _generate_suggestions(
    student_score: Dict[str, Any], teacher_score: Dict[str, Any]
) -> List[str]:
    """根据评分结果生成改进建议"""
    suggestions = []

    # 学生相关建议
    if student_score["final_score"] < 60:
        suggestions.append("学生课堂表现较差，建议增加课堂互动环节，激发学生参与热情")
    if student_score["positive_rate"] < 50:
        suggestions.append("学生正面行为占比偏低，建议设计更多互动活动鼓励学生积极参与")

    # 检查具体负面行为
    for detail in student_score.get("behavior_details", []):
        if detail["type"] == "negative" and detail["count"] >= 3:
            suggestions.append(
                f"学生\"{detail['name_cn']}\"行为频繁（{detail['count']}次），建议关注学生注意力状况"
            )

    # 教师相关建议
    dims = teacher_score.get("dimensions", {})

    diversity_val = dims.get("teaching_diversity", {}).get("value", 0)
    if diversity_val < 0.5:
        suggestions.append("教学方式较单一，建议结合板书、指导、互动等多种教学方式")

    interaction_val = dims.get("interaction_rate", {}).get("value", 0)
    if interaction_val < 0.1:
        suggestions.append("师生互动偏少，建议增加提问和讨论环节")

    guidance_val = dims.get("guidance_rate", {}).get("value", 0)
    if guidance_val < 0.05:
        suggestions.append("巡回指导较少，建议走下讲台辅导学生")

    discipline_val = dims.get("class_discipline", {}).get("value", 0)
    if discipline_val < 0.7:
        suggestions.append("课堂纪律有待加强，建议关注学生专注度")

    if not suggestions:
        suggestions.append("课堂整体表现良好，继续保持！")

    return suggestions
