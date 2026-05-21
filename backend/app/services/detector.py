"""
课堂行为检测服务
基于YOLOv8模型进行课堂行为检测（14类：学生行为+教师行为+场景物体）
"""
import os
import cv2
import numpy as np
from typing import Dict, List, Optional, Any
from collections import defaultdict


class BehaviorDetector:
    """课堂行为检测器（14类统一模型）"""

    # ============================================================
    # 14类行为映射（与训练数据集 SCB-Dataset5 完全一致）
    # ============================================================
    CLASS_NAMES = {
        0: "hand-raising",
        1: "read",
        2: "write",
        3: "BowHead",
        4: "TurnHead",
        5: "discuss",
        6: "guide",
        7: "answer",
        8: "On-stage interaction",
        9: "blackboard-writing",
        10: "teacher",
        11: "stand",
        12: "screen",
        13: "blackBoard",
    }

    # YOLOv8模型原始类别到中文的映射（处理COCO等预训练模型）
    YOLO_ORIGINAL_TO_CN = {
        "person": "学生",
        "bicycle": "自行车",
        "car": "汽车",
        "motorcycle": "摩托车",
        "airplane": "飞机",
        "bus": "公交车",
        "train": "火车",
        "truck": "卡车",
        "boat": "船",
        "traffic light": "红绿灯",
        "fire hydrant": "消防栓",
        "stop sign": "停车标志",
        "parking meter": "停车计时器",
        "bench": "长椅",
        "bird": "鸟",
        "cat": "猫",
        "dog": "狗",
        "horse": "马",
        "sheep": "羊",
        "cow": "牛",
        "elephant": "大象",
        "bear": "熊",
        "zebra": "斑马",
        "giraffe": "长颈鹿",
        "backpack": "背包",
        "umbrella": "雨伞",
        "handbag": "手提包",
        "tie": "领带",
        "suitcase": "行李箱",
        "frisbee": "飞盘",
        "skis": "滑雪板",
        "snowboard": "单板滑雪",
        "sports ball": "球类",
        "kite": "风筝",
        "baseball bat": "棒球棒",
        "baseball glove": "棒球手套",
        "skateboard": "滑板",
        "surfboard": "冲浪板",
        "tennis racket": "网球拍",
        "bottle": "水瓶",
        "wine glass": "酒杯",
        "cup": "杯子",
        "fork": "叉子",
        "knife": "刀",
        "spoon": "勺子",
        "bowl": "碗",
        "banana": "香蕉",
        "apple": "苹果",
        "sandwich": "三明治",
        "orange": "橙子",
        "broccoli": "西兰花",
        "carrot": "胡萝卜",
        "hot dog": "热狗",
        "pizza": "披萨",
        "donut": "甜甜圈",
        "cake": "蛋糕",
        "chair": "椅子",
        "couch": "沙发",
        "potted plant": "盆栽",
        "bed": "床",
        "dining table": "餐桌",
        "toilet": "马桶",
        "tv": "电视",
        "laptop": "笔记本电脑",
        "mouse": "鼠标",
        "remote": "遥控器",
        "keyboard": "键盘",
        "cell phone": "手机",
        "microwave": "微波炉",
        "oven": "烤箱",
        "toaster": "烤面包机",
        "sink": "水槽",
        "refrigerator": "冰箱",
        "book": "书",
        "clock": "时钟",
        "vase": "花瓶",
        "scissors": "剪刀",
        "teddy bear": "泰迪熊",
        "hair drier": "吹风机",
        "toothbrush": "牙刷",
        # 自定义类别翻译
        "folding chair": "折叠椅",
        "desk": "课桌",
        "student": "学生",
        "teacher": "教师",
        "blackboard": "黑板",
        "whiteboard": "白板",
        "projector": "投影仪",
        "book": "书本",
        "notebook": "笔记本",
        "pen": "笔",
        "pencil": "铅笔",
    }

    CLASS_NAMES_CN = {
        0: "举手",
        1: "阅读",
        2: "书写",
        3: "低头",
        4: "转头",
        5: "讨论",
        6: "指导",
        7: "回答问题",
        8: "讲台互动",
        9: "板书",
        10: "教师",
        11: "站立",
        12: "屏幕",
        13: "黑板",
    }

    # 行为分类（用于评分系统）
    STUDENT_POSITIVE_IDS = {0, 1, 2, 5, 7}    # 举手、阅读、书写、讨论、回答
    STUDENT_NEGATIVE_IDS = {3, 4}              # 低头、转头
    TEACHER_ACTIVE_IDS = {6, 8, 9}             # 指导、讲台互动、板书
    TEACHER_NEUTRAL_IDS = {10, 11}             # 教师（站立）、站立
    OBJECT_IDS = {12, 13}                      # 屏幕、黑板

    # 行为颜色（用于前端展示）
    CLASS_COLORS = {
        0: "#52c41a",   # 举手 - 绿色
        1: "#1890ff",   # 阅读 - 蓝色
        2: "#722ed1",   # 书写 - 紫色
        3: "#ff4d4f",   # 低头 - 红色
        4: "#fa8c16",   # 转头 - 橙色
        5: "#13c2c2",   # 讨论 - 青色
        6: "#2f54eb",   # 指导 - 深蓝
        7: "#52c41a",   # 回答 - 绿色
        8: "#eb2f96",   # 讲台互动 - 粉色
        9: "#faad14",   # 板书 - 金色
        10: "#595959",  # 教师 - 灰色
        11: "#8c8c8c",  # 站立 - 浅灰
        12: "#d9d9d9",  # 屏幕 - 银色
        13: "#bfbfbf",  # 黑板 - 浅灰
    }

    def __init__(self, model_path: str, confidence: float = 0.5):
        """
        初始化检测器

        Args:
            model_path: YOLOv8模型路径
            confidence: 置信度阈值
        """
        self.model_path = model_path
        self.confidence = confidence
        self.model = None

        self._load_model()

    def _load_model(self):
        """加载YOLO模型"""
        if not os.path.exists(self.model_path):
            print(f"警告: 模型文件不存在 {self.model_path}")
            print("请先训练模型并将best.pt放到models目录")
            return

        try:
            from ultralytics import YOLO
            self.model = YOLO(self.model_path)
            print(f"模型加载成功: {self.model_path}")
        except Exception as e:
            print(f"模型加载失败: {e}")

    def _categorize_detection(self, cls_id: int) -> str:
        """将检测类别归入行为分类"""
        if cls_id in self.STUDENT_POSITIVE_IDS:
            return "student_positive"
        elif cls_id in self.STUDENT_NEGATIVE_IDS:
            return "student_negative"
        elif cls_id in self.TEACHER_ACTIVE_IDS:
            return "teacher_active"
        elif cls_id in self.TEACHER_NEUTRAL_IDS:
            return "teacher_neutral"
        elif cls_id in self.OBJECT_IDS:
            return "object"
        return "unknown"

    def _translate_class_name(self, class_name: str) -> str:
        """将英文类别名称翻译为中文"""
        # 先检查是否是已知的自定义类别
        if class_name.lower() in self.YOLO_ORIGINAL_TO_CN:
            return self.YOLO_ORIGINAL_TO_CN[class_name.lower()]

        # 如果是我们训练模型定义的类别 (0-13)
        for cls_id, cn_name in self.CLASS_NAMES_CN.items():
            if self.CLASS_NAMES.get(cls_id, "").lower() == class_name.lower():
                return cn_name

        # 返回未知类别
        return class_name

    def _parse_results(self, results) -> Dict[str, Any]:
        """解析YOLO推理结果为标准格式"""
        detections = []
        statistics = defaultdict(int)
        category_counts = defaultdict(int)

        for result in results:
            boxes = result.boxes
            for box in boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                xyxy = box.xyxy[0].tolist()

                # 获取原始类别名称（可能是英文）
                original_class_name = result.names.get(cls_id, "unknown") if hasattr(result, 'names') else self.CLASS_NAMES.get(cls_id, "unknown")

                # 翻译为中文
                class_name_cn = self._translate_class_name(original_class_name)

                category = self._categorize_detection(cls_id)

                detection = {
                    "class_id": cls_id,
                    "class_name": original_class_name,
                    "class_name_cn": class_name_cn,  # 使用翻译后的中文名称
                    "category": category,
                    "confidence": round(conf, 3),
                    "color": self.CLASS_COLORS.get(cls_id, "#999"),
                    "bbox": {
                        "x1": int(xyxy[0]),
                        "y1": int(xyxy[1]),
                        "x2": int(xyxy[2]),
                        "y2": int(xyxy[3]),
                    },
                }
                detections.append(detection)
                statistics[class_name_cn] += 1
                category_counts[category] += 1

        return {
            "detections": detections,
            "statistics": dict(statistics),
            "category_counts": dict(category_counts),
            "total_count": len(detections),
        }

    def detect(self, image_path: str) -> Dict[str, Any]:
        """
        检测单张图片中的课堂行为

        Args:
            image_path: 图片路径

        Returns:
            检测结果字典
        """
        if self.model is None:
            return self._mock_detection()

        # 读取图片
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"无法读取图片: {image_path}")

        # 执行检测
        results = self.model.predict(
            source=image, conf=self.confidence, verbose=False
        )

        return self._parse_results(results)

    def detect_frame(self, frame: np.ndarray) -> Dict[str, Any]:
        """
        检测单帧图像（用于视频实时分析）

        Args:
            frame: OpenCV图像帧 (BGR格式)

        Returns:
            检测结果字典
        """
        if self.model is None:
            return self._mock_detection()

        results = self.model.predict(
            source=frame, conf=self.confidence, verbose=False
        )
        return self._parse_results(results)

    def detect_video(self, video_path: str, sample_rate: int = 30) -> Dict[str, Any]:
        """
        检测视频中的课堂行为

        Args:
            video_path: 视频路径
            sample_rate: 每隔多少帧采样一次

        Returns:
            视频检测结果（含时间线和分类统计）
        """
        if self.model is None:
            return self._mock_video_detection()

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"无法打开视频: {video_path}")

        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS)
        if fps <= 0:
            fps = 30.0

        statistics = defaultdict(int)
        category_totals = defaultdict(int)
        timeline = []
        frame_idx = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            if frame_idx % sample_rate == 0:
                results = self.model.predict(
                    source=frame, conf=self.confidence, verbose=False
                )

                frame_stats = defaultdict(int)
                frame_categories = defaultdict(int)
                for result in results:
                    for box in result.boxes:
                        cls_id = int(box.cls[0])
                        cls_name_cn = self.CLASS_NAMES_CN.get(cls_id, "未知")
                        category = self._categorize_detection(cls_id)
                        statistics[cls_name_cn] += 1
                        frame_stats[cls_name_cn] += 1
                        category_totals[category] += 1
                        frame_categories[category] += 1

                timeline.append({
                    "frame": frame_idx,
                    "time": round(frame_idx / fps, 2),
                    "behaviors": dict(frame_stats),
                    "categories": dict(frame_categories),
                })

            frame_idx += 1

        cap.release()

        return {
            "frame_count": total_frames,
            "fps": fps,
            "duration": round(total_frames / fps, 2),
            "statistics": dict(statistics),
            "category_totals": dict(category_totals),
            "timeline": timeline,
            "sampled_frames": len(timeline),
        }

    # ============================================================
    # 模拟数据（模型未加载时用于前端开发和演示）
    # ============================================================

    def _mock_detection(self) -> Dict[str, Any]:
        """模拟检测结果（模型未加载时使用）"""
        import random
        mock_detections = [
            {"class_id": 0, "class_name": "hand-raising", "class_name_cn": "举手",
             "category": "student_positive", "confidence": 0.89,
             "color": "#52c41a", "bbox": {"x1": 120, "y1": 80, "x2": 200, "y2": 250}},
            {"class_id": 1, "class_name": "read", "class_name_cn": "阅读",
             "category": "student_positive", "confidence": 0.92,
             "color": "#1890ff", "bbox": {"x1": 300, "y1": 150, "x2": 420, "y2": 330}},
            {"class_id": 2, "class_name": "write", "class_name_cn": "书写",
             "category": "student_positive", "confidence": 0.88,
             "color": "#722ed1", "bbox": {"x1": 450, "y1": 160, "x2": 560, "y2": 340}},
            {"class_id": 1, "class_name": "read", "class_name_cn": "阅读",
             "category": "student_positive", "confidence": 0.85,
             "color": "#1890ff", "bbox": {"x1": 100, "y1": 350, "x2": 220, "y2": 500}},
            {"class_id": 3, "class_name": "BowHead", "class_name_cn": "低头",
             "category": "student_negative", "confidence": 0.78,
             "color": "#ff4d4f", "bbox": {"x1": 550, "y1": 100, "x2": 640, "y2": 260}},
            {"class_id": 4, "class_name": "TurnHead", "class_name_cn": "转头",
             "category": "student_negative", "confidence": 0.72,
             "color": "#fa8c16", "bbox": {"x1": 350, "y1": 370, "x2": 440, "y2": 510}},
            {"class_id": 5, "class_name": "discuss", "class_name_cn": "讨论",
             "category": "student_positive", "confidence": 0.81,
             "color": "#13c2c2", "bbox": {"x1": 200, "y1": 300, "x2": 350, "y2": 480}},
            {"class_id": 6, "class_name": "guide", "class_name_cn": "指导",
             "category": "teacher_active", "confidence": 0.91,
             "color": "#2f54eb", "bbox": {"x1": 50, "y1": 50, "x2": 180, "y2": 350}},
            {"class_id": 10, "class_name": "teacher", "class_name_cn": "教师",
             "category": "teacher_neutral", "confidence": 0.95,
             "color": "#595959", "bbox": {"x1": 40, "y1": 40, "x2": 190, "y2": 360}},
            {"class_id": 12, "class_name": "screen", "class_name_cn": "屏幕",
             "category": "object", "confidence": 0.97,
             "color": "#d9d9d9", "bbox": {"x1": 220, "y1": 10, "x2": 500, "y2": 120}},
            {"class_id": 13, "class_name": "blackBoard", "class_name_cn": "黑板",
             "category": "object", "confidence": 0.96,
             "color": "#bfbfbf", "bbox": {"x1": 10, "y1": 5, "x2": 630, "y2": 130}},
        ]

        # 随机选取 6~11 个检测结果模拟真实场景
        count = random.randint(6, len(mock_detections))
        selected = random.sample(mock_detections, count)

        statistics = defaultdict(int)
        category_counts = defaultdict(int)
        for d in selected:
            statistics[d["class_name_cn"]] += 1
            category_counts[d["category"]] += 1

        return {
            "detections": selected,
            "statistics": dict(statistics),
            "category_counts": dict(category_counts),
            "total_count": len(selected),
            "note": "模型未加载，返回模拟数据",
        }

    def _mock_video_detection(self) -> Dict[str, Any]:
        """模拟视频检测结果"""
        return {
            "frame_count": 1800,
            "fps": 30,
            "duration": 60.0,
            "statistics": {
                "举手": 25, "阅读": 68, "书写": 55, "低头": 12,
                "转头": 8, "讨论": 18, "回答问题": 10,
                "指导": 15, "讲台互动": 8, "板书": 12,
                "教师": 58, "站立": 20, "屏幕": 55, "黑板": 58,
            },
            "category_totals": {
                "student_positive": 176,
                "student_negative": 20,
                "teacher_active": 35,
                "teacher_neutral": 78,
                "object": 113,
            },
            "timeline": [
                {"frame": 0, "time": 0.0,
                 "behaviors": {"阅读": 5, "书写": 3, "教师": 1, "板书": 1, "黑板": 1},
                 "categories": {"student_positive": 8, "student_negative": 0, "teacher_active": 1, "teacher_neutral": 1, "object": 1}},
                {"frame": 30, "time": 1.0,
                 "behaviors": {"阅读": 4, "书写": 4, "举手": 2, "低头": 1, "教师": 1, "指导": 1},
                 "categories": {"student_positive": 10, "student_negative": 1, "teacher_active": 1, "teacher_neutral": 1, "object": 0}},
                {"frame": 60, "time": 2.0,
                 "behaviors": {"讨论": 6, "回答问题": 2, "教师": 1, "讲台互动": 1, "屏幕": 1},
                 "categories": {"student_positive": 8, "student_negative": 0, "teacher_active": 1, "teacher_neutral": 1, "object": 1}},
            ],
            "sampled_frames": 3,
            "note": "模型未加载，返回模拟数据",
        }
