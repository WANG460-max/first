import React, { useEffect, useRef, useState } from "react";
import ReactECharts from "echarts-for-react";
import { Row, Col, Card, Tag, Avatar, List, Tabs, Progress, Descriptions, Statistic, Tooltip, Badge } from "antd";
import {
  UserOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  BookOutlined,
  VideoCameraOutlined,
  EyeOutlined,
  FireOutlined,
  RiseOutlined,
  StarOutlined,
  MessageOutlined,
  SoundOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  BarChartOutlined,
} from "@ant-design/icons";

interface DetectionBox {
  label: string;
  confidence: number;
  color: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

interface BoxInteraction {
  index: number;
  mode: "drag" | "resize";
  startX: number;
  startY: number;
  containerWidth: number;
  containerHeight: number;
  originLeft: number;
  originTop: number;
  originWidth: number;
  originHeight: number;
}

const ClassroomMonitor: React.FC = () => {
  const [selectedChapter, setSelectedChapter] = useState(0);
  const videoFrameRef = useRef<HTMLDivElement | null>(null);
  const [activeBoxIndex, setActiveBoxIndex] = useState<number | null>(null);
  const [boxInteraction, setBoxInteraction] = useState<BoxInteraction | null>(null);

  const courseInfo = {
    name: "数据结构与算法",
    teacher: "赵丽娜",
    title: "教授",
    dept: "人工智能学院",
    classroom: "A301教室",
    classGroup: "人工智能2301班",
    studentCount: 45,
    currentChapter: "第三章 栈和队列",
    startTime: "15:00",
    endTime: "16:50",
    totalClasses: 32,
    currentClass: 18,
    courseCode: "CS2023001",
  };

  const chapters = [
    { title: "第一章 绑定数组", sections: "1-2节", date: "2025-09-05", status: "completed", score: 92 },
    { title: "第二章 链表", sections: "3-4节", date: "2025-09-12", status: "completed", score: 88 },
    { title: "第三章 栈和队列", sections: "1-2节", date: "2025-09-19", status: "active", score: 0 },
    { title: "第四章 树与二叉树", sections: "3-4节", date: "2025-09-26", status: "pending", score: 0 },
    { title: "第五章 图", sections: "1-2节", date: "2025-10-10", status: "pending", score: 0 },
    { title: "第六章 排序算法", sections: "3-4节", date: "2025-10-17", status: "pending", score: 0 },
    { title: "第七章 查找算法", sections: "1-2节", date: "2025-10-24", status: "pending", score: 0 },
  ];

  const teacherInfo = {
    name: "赵丽娜",
    degree: "博士研究生",
    rank: "省级名师",
    birthDate: "1988-04-07",
    title: "教授",
    joinDate: "2019-02-12",
    teachingYears: 6,
    todayClass: "第4节课",
    rating: 4.8,
    totalCourses: 12,
  };

  const classroomInfo = {
    name: "数据结构与算法",
    type: "教师面授与演示",
    college: "计算机学院",
    code: "CS2023001",
    startTime: "2025-09-01 15:00:00",
    duration: "110分钟",
    attendance: 43,
    total: 45,
    status: "必修课",
  };

  const timelineData = [
    { time: "10:25", words: 100, sentences: "80/分钟", content: "在设计和制作模型时需要考虑材料科学材料机械加工的相关知识，还需要计算机辅助设计..." },
    { time: "18:17", words: 209, sentences: "80/分钟", content: "计算机三维建模CAD、计算机辅模拟仿真CAE、计算机辅助制造CRM..." },
    { time: "23:17", words: 209, sentences: "80/分钟", content: "我们将了解人工智能和感知控制，我们将学习采用不同位技术的设计..." },
    { time: "26:30", words: 204, sentences: "80/分钟", content: "现代工业工艺之二，而设计和制作模型不仅需要考虑材料科学材料机械加工..." },
  ];

  const hotWords = [
    { rank: 1, word: "数据结构", count: 18 },
    { rank: 2, word: "算法复杂度", count: 15 },
    { rank: 3, word: "栈", count: 12 },
    { rank: 4, word: "公式推导", count: 9 },
    { rank: 5, word: "时间复杂度", count: 4 },
  ];

  // 行为数据基于14类AI检测：参与度=正面行为占比, 阅读率, 书写率, 负面率=低头+转头占比, 互动率=举手+回答占比
  const behaviorData = [
    { time: "15:00", participation: 92, reading: 30, writing: 25, negative: 8, interaction: 15 },
    { time: "15:10", participation: 89, reading: 35, writing: 28, negative: 11, interaction: 22 },
    { time: "15:20", participation: 85, reading: 28, writing: 32, negative: 15, interaction: 18 },
    { time: "15:30", participation: 82, reading: 22, writing: 20, negative: 18, interaction: 35 },
    { time: "15:40", participation: 88, reading: 32, writing: 30, negative: 12, interaction: 28 },
    { time: "15:50", participation: 84, reading: 25, writing: 22, negative: 16, interaction: 38 },
    { time: "16:00", participation: 80, reading: 20, writing: 18, negative: 20, interaction: 25 },
    { time: "16:10", participation: 76, reading: 18, writing: 15, negative: 24, interaction: 20 },
    { time: "16:20", participation: 85, reading: 30, writing: 28, negative: 15, interaction: 42 },
    { time: "16:30", participation: 87, reading: 28, writing: 25, negative: 13, interaction: 30 },
  ];

  const [demoDetections, setDemoDetections] = useState<DetectionBox[]>([
    { label: "阅读", confidence: 0.91, color: "#3f7054", left: 8, top: 35, width: 6, height: 20 },
    { label: "书写", confidence: 0.88, color: "#13c2c2", left: 31, top: 27, width: 6, height: 18 },
    { label: "讨论", confidence: 0.84, color: "#722ed1", left: 48, top: 22, width: 10, height: 14 },
    { label: "低头", confidence: 0.79, color: "#ff4d4f", left: 64, top: 58, width: 6, height: 15 },
    { label: "教师", confidence: 0.95, color: "#52c41a", left: 78, top: 60, width: 8, height: 19 },
  ]);

  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

  const startBoxInteraction = (
    event: React.MouseEvent<HTMLDivElement>,
    index: number,
    mode: "drag" | "resize"
  ) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const container = videoFrameRef.current;
    const box = demoDetections[index];
    if (!container || !box) return;
    setActiveBoxIndex(index);
    setBoxInteraction({
      index,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      containerWidth: container.clientWidth,
      containerHeight: container.clientHeight,
      originLeft: box.left,
      originTop: box.top,
      originWidth: box.width,
      originHeight: box.height,
    });
  };

  useEffect(() => {
    if (!boxInteraction) return;

    const handleMouseMove = (event: MouseEvent) => {
      const deltaXPercent = ((event.clientX - boxInteraction.startX) / boxInteraction.containerWidth) * 100;
      const deltaYPercent = ((event.clientY - boxInteraction.startY) / boxInteraction.containerHeight) * 100;

      setDemoDetections((prev) =>
        prev.map((box, idx) => {
          if (idx !== boxInteraction.index) return box;

          if (boxInteraction.mode === "drag") {
            const nextLeft = clamp(boxInteraction.originLeft + deltaXPercent, 0, 100 - boxInteraction.originWidth);
            const nextTop = clamp(boxInteraction.originTop + deltaYPercent, 0, 100 - boxInteraction.originHeight);
            return {
              ...box,
              left: nextLeft,
              top: nextTop,
            };
          }

          const nextWidth = clamp(boxInteraction.originWidth + deltaXPercent, 4, 100 - boxInteraction.originLeft);
          const nextHeight = clamp(boxInteraction.originHeight + deltaYPercent, 8, 100 - boxInteraction.originTop);

          return {
            ...box,
            width: nextWidth,
            height: nextHeight,
          };
        })
      );
    };

    const handleMouseUp = () => {
      setBoxInteraction(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [boxInteraction]);

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
            <VideoCameraOutlined style={{ marginRight: 8, color: "#3f7054" }} />
            班级教学质量监控
          </h2>
          <span style={{ color: "#999", fontSize: 13 }}>
            上课时间: 2025-09-19 {courseInfo.startTime}:00 · 教室: {courseInfo.classroom} · 回看次数: 12次
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Tag color="processing" icon={<ClockCircleOutlined />}>正在上课</Tag>
          <Tag color="blue">{courseInfo.classGroup}</Tag>
          <Tag color="purple">{courseInfo.classroom}</Tag>
        </div>
      </div>

      <Row gutter={12}>
        {/* 左侧：章节列表 */}
        <Col span={4}>
          <Card title={<><BookOutlined /> 《{courseInfo.name}》</>} size="small" bodyStyle={{ padding: 0, maxHeight: "calc(100vh - 240px)", overflowY: "auto" }}>
            <List
              dataSource={chapters}
              renderItem={(item, idx) => (
                <List.Item
                  onClick={() => setSelectedChapter(idx)}
                  style={{
                    padding: "10px 12px",
                    cursor: "pointer",
                    background: idx === selectedChapter ? "#f2f7f3" : item.status === "active" ? "#f0f9ff" : "transparent",
                    borderLeft: idx === selectedChapter ? "3px solid #3f7054" : "3px solid transparent",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ width: "100%" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      {item.status === "completed" ? (
                        <CheckCircleOutlined style={{ color: "#52c41a", fontSize: 14 }} />
                      ) : item.status === "active" ? (
                        <PlayCircleOutlined style={{ color: "#3f7054", fontSize: 14 }} />
                      ) : (
                        <ClockCircleOutlined style={{ color: "#ccc", fontSize: 14 }} />
                      )}
                      <span style={{ fontWeight: item.status === "active" ? 600 : 400, fontSize: 13, flex: 1 }}>
                        {item.title}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: "#999", paddingLeft: 20 }}>
                      {item.date} · {item.sections}
                      {item.status === "completed" && <Tag color="green" style={{ fontSize: 10, marginLeft: 4 }}>{item.score}分</Tag>}
                      {item.status === "active" && <Tag color="blue" style={{ fontSize: 10, marginLeft: 4 }}>进行中</Tag>}
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 中间：视频区 + 行为分析 */}
        <Col span={13}>
          <Card bodyStyle={{ padding: 0 }} style={{ marginBottom: 16 }}>
            <style>{`
              @keyframes scanLine { 0% { top: 0; } 100% { top: 100%; } }
              @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
              @keyframes fadeInBox { 0% { opacity: 0; transform: scale(0.9); } 100% { opacity: 1; transform: scale(1); } }
            `}</style>
            <div ref={videoFrameRef} style={{ position: "relative", width: "100%", paddingTop: "56.25%", background: "#1a1a2e", borderRadius: "8px 8px 0 0", overflow: "hidden", userSelect: "none" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
                <video src="/bigscreen-front-security.mp4" autoPlay loop muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.85)" }} />
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.6) 100%)" }} />
                {/* AI扫描线 */}
                <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, rgba(63,112,84,0.8), transparent)", animation: "scanLine 3s linear infinite", boxShadow: "0 0 12px rgba(63,112,84,0.5)" }} />
                {/* AI检测框 - 等模型训练完成后由真实检测结果驱动 */}
                {demoDetections.map((box, idx) => (
                  <div
                    key={`${box.label}-${idx}`}
                    onMouseDown={(event) => startBoxInteraction(event, idx, "drag")}
                    onClick={() => setActiveBoxIndex(idx)}
                    style={{
                      position: "absolute",
                      left: `${box.left}%`,
                      top: `${box.top}%`,
                      width: `${box.width}%`,
                      height: `${box.height}%`,
                      border: `1.5px solid ${box.color}`,
                      borderRadius: 6,
                      boxShadow: activeBoxIndex === idx ? `0 0 14px ${box.color}70` : `0 0 8px ${box.color}35`,
                      background: `linear-gradient(180deg, ${box.color}08, transparent 30%)`,
                      animation: `fadeInBox ${0.4 + idx * 0.15}s ease-out`,
                      cursor: boxInteraction?.index === idx && boxInteraction.mode === "drag" ? "grabbing" : "grab",
                      pointerEvents: "auto",
                      zIndex: activeBoxIndex === idx ? 3 : 2,
                    }}
                  >
                    <div style={{ position: "absolute", top: -22, left: -2, display: "flex", alignItems: "center", gap: 4, padding: "1px 6px", borderRadius: 10, background: "rgba(10,18,35,0.88)", border: `1px solid ${box.color}`, color: "#fff", fontSize: 10, fontWeight: 600, whiteSpace: "nowrap", boxShadow: `0 0 8px ${box.color}30` }}>
                      <EyeOutlined style={{ fontSize: 10 }} />
                      <span>{box.label}</span>
                      <span>{Math.round(box.confidence * 100)}%</span>
                    </div>
                    <div style={{ position: "absolute", top: -2, left: -2, width: 10, height: 10, borderTop: `2px solid ${box.color}`, borderLeft: `2px solid ${box.color}` }} />
                    <div style={{ position: "absolute", top: -2, right: -2, width: 10, height: 10, borderTop: `2px solid ${box.color}`, borderRight: `2px solid ${box.color}` }} />
                    <div style={{ position: "absolute", bottom: -2, left: -2, width: 10, height: 10, borderBottom: `2px solid ${box.color}`, borderLeft: `2px solid ${box.color}` }} />
                    <div style={{ position: "absolute", bottom: -2, right: -2, width: 10, height: 10, borderBottom: `2px solid ${box.color}`, borderRight: `2px solid ${box.color}` }} />
                    <div
                      onMouseDown={(event) => startBoxInteraction(event, idx, "resize")}
                      style={{
                        position: "absolute",
                        right: -10,
                        bottom: -10,
                        width: 20,
                        height: 20,
                        cursor: "nwse-resize",
                        background: "transparent",
                      }}
                    />
                  </div>
                ))}
                {/* 顶部信息栏 */}
                <div style={{ position: "absolute", top: 10, left: 10, right: 10, display: "flex", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, background: "rgba(255,0,0,0.85)", padding: "2px 8px", borderRadius: 4, fontSize: 11, color: "#fff", fontWeight: 600 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff", animation: "pulse 1s infinite" }} />
                      REC
                    </div>
                    <Tag color="blue" style={{ margin: 0 }}>{courseInfo.currentChapter}</Tag>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <div style={{ background: "rgba(0,0,0,0.6)", padding: "2px 8px", borderRadius: 4, fontSize: 11, color: "#52c41a" }}>AI检测中</div>
                    <div style={{ background: "rgba(0,0,0,0.6)", padding: "2px 8px", borderRadius: 4, fontSize: 11, color: "#fff" }}>HD 1080p</div>
                  </div>
                </div>
                {/* 底部信息 */}
                <div style={{ position: "absolute", bottom: 10, left: 10, right: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Avatar size={32} icon={<UserOutlined />} style={{ background: "#3f7054" }} />
                    <div>
                      <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{courseInfo.teacher}老师</div>
                      <div style={{ color: "#ccc", fontSize: 11 }}>{courseInfo.name}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <div style={{ background: "rgba(0,0,0,0.6)", padding: "3px 8px", borderRadius: 4, fontSize: 11, color: "#fff" }}>
                      参与度: <span style={{ color: "#52c41a", fontWeight: 600 }}>85%</span>
                    </div>
                    <div style={{ background: "rgba(0,0,0,0.6)", padding: "3px 8px", borderRadius: 4, fontSize: 11, color: "#fff" }}>
                      到课: <span style={{ color: "#3f7054", fontWeight: 600 }}>43/45</span>
                    </div>
                    <div style={{ background: "rgba(0,0,0,0.6)", padding: "3px 8px", borderRadius: 4, fontSize: 11, color: "#fff" }}>
                      <ClockCircleOutlined /> 00:45:32
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: "8px 12px", display: "flex", gap: 6, overflowX: "auto", background: "#fafafa" }}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} style={{ position: "relative", width: 80, height: 50, borderRadius: 4, background: "#f0f0f0", border: i === 3 ? "2px solid #3f7054" : "2px solid transparent", flexShrink: 0, cursor: "pointer", overflow: "hidden" }}>
                  <img src="/classroom.jpg" alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: i === 3 ? "brightness(1)" : "brightness(0.6)" }} />
                  {i === 3 && <div style={{ position: "absolute", top: 2, right: 2, width: 5, height: 5, borderRadius: "50%", background: "#ff4d4f", animation: "pulse 1s infinite" }} />}
                  <div style={{ position: "absolute", bottom: 1, left: 0, right: 0, textAlign: "center", fontSize: 9, color: "#fff", background: "rgba(0,0,0,0.5)" }}>
                    {["15:00", "15:10", "15:20", "15:30", "15:40", "15:50"][i-1]}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* 右侧：教学内容 + 信息 */}
        <Col span={7}>
          <Card size="small" style={{ marginBottom: 12 }}>
            <Tabs
              size="small"
              defaultActiveKey="content"
              items={[
                {
                  key: "content",
                  label: "教学内容",
                  children: (
                    <div style={{ maxHeight: 280, overflowY: "auto" }}>
                      {timelineData.map((item, idx) => (
                        <div key={idx} style={{ marginBottom: 12, paddingLeft: 16, borderLeft: "2px solid #3f7054", position: "relative" }}>
                          <div style={{ position: "absolute", left: -5, top: 2, width: 8, height: 8, borderRadius: "50%", background: "#3f7054" }} />
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                            <Tag color="blue" style={{ fontSize: 11 }}><ClockCircleOutlined /> {item.time}</Tag>
                            <span style={{ color: "#999", fontSize: 10 }}>总数{item.words}字 · 语速: {item.sentences}</span>
                          </div>
                          <div style={{ fontSize: 12, color: "#555", lineHeight: 1.6 }}>{item.content}</div>
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  key: "outline",
                  label: "教学大纲",
                  children: (
                    <div style={{ fontSize: 13 }}>
                      <div style={{ fontWeight: 600, marginBottom: 8 }}>第三章 栈和队列</div>
                      <div style={{ paddingLeft: 12, color: "#666", lineHeight: 2 }}>
                        <div>3.1 栈的基本概念与操作</div>
                        <div>3.2 栈的链式存储结构</div>
                        <div>3.3 队列的基本概念</div>
                        <div>3.4 循环队列</div>
                        <div>3.5 栈和队列的应用</div>
                      </div>
                    </div>
                  ),
                },
                {
                  key: "info",
                  label: "课程信息",
                  children: (
                    <Descriptions column={1} size="small" labelStyle={{ color: "#999", width: 80 }}>
                      <Descriptions.Item label="课程名称">{classroomInfo.name}</Descriptions.Item>
                      <Descriptions.Item label="授课方式">{classroomInfo.type}</Descriptions.Item>
                      <Descriptions.Item label="开课学院">{classroomInfo.college}</Descriptions.Item>
                      <Descriptions.Item label="课程编码">{classroomInfo.code}</Descriptions.Item>
                      <Descriptions.Item label="课程性质"><Tag color="blue">{classroomInfo.status}</Tag></Descriptions.Item>
                      <Descriptions.Item label="课程时长">{classroomInfo.duration}</Descriptions.Item>
                    </Descriptions>
                  ),
                },
              ]}
            />
          </Card>

          {/* 高频词 */}
          <Card title={<><SoundOutlined /> 高频词</>} size="small" style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {hotWords.map(item => (
                <div key={item.rank} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 20, height: 20, borderRadius: 4, background: item.rank <= 3 ? "#3f7054" : "#f0f0f0", color: item.rank <= 3 ? "#fff" : "#999", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600 }}>{item.rank}</span>
                  <span style={{ flex: 1, fontSize: 13 }}>{item.word}</span>
                  <span style={{ color: "#3f7054", fontWeight: 600, fontSize: 13 }}>{item.count}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* 班级数据概览 */}
          <Card size="small">
            <Row gutter={8}>
              <Col span={8}>
                <Statistic title={<span style={{ fontSize: 11 }}>参与度</span>} value={84.8} suffix="%" valueStyle={{ fontSize: 18, color: "#52c41a" }} />
              </Col>
              <Col span={8}>
                <Statistic title={<span style={{ fontSize: 11 }}>正面行为率</span>} value={89.8} suffix="%" valueStyle={{ fontSize: 18, color: "#3f7054" }} />
              </Col>
              <Col span={8}>
                <Statistic title={<span style={{ fontSize: 11 }}>互动次数</span>} value={35} valueStyle={{ fontSize: 18, color: "#faad14" }} />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 实时行为分析图表 - 全宽 */}
      <Card title={<><BarChartOutlined /> 班级实时行为分析</>} size="small" style={{ marginTop: 12 }}>
        <ReactECharts
          option={{
            tooltip: { trigger: "axis", axisPointer: { type: "cross" } },
            legend: { data: ["参与度", "阅读率", "书写率", "负面行为率", "互动率"], textStyle: { fontSize: 12 }, top: 0, itemGap: 16 },
            grid: { left: 45, right: 20, top: 35, bottom: 25 },
            xAxis: { type: "category", boundaryGap: false, data: behaviorData.map(d => d.time), axisLabel: { fontSize: 11 } },
            yAxis: [
              { type: "value", max: 100, axisLabel: { formatter: "{value}%", fontSize: 11 }, splitLine: { lineStyle: { type: "dashed", color: "#eee" } } },
              { type: "value", max: 60, axisLabel: { formatter: "{value}%", fontSize: 11 }, splitLine: { show: false } },
            ],
            series: [
              {
                name: "参与度",
                type: "line",
                smooth: true,
                data: behaviorData.map(d => d.participation),
                areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(63,112,84,0.25)" }, { offset: 1, color: "rgba(63,112,84,0.02)" }] } },
                lineStyle: { color: "#3f7054", width: 2.5 },
                itemStyle: { color: "#3f7054" },
                symbol: "circle",
                symbolSize: 6,
              },
              {
                name: "阅读率",
                type: "line",
                smooth: true,
                yAxisIndex: 1,
                data: behaviorData.map(d => d.reading),
                lineStyle: { color: "#722ed1", width: 2 },
                itemStyle: { color: "#722ed1" },
                symbol: "diamond",
                symbolSize: 6,
              },
              {
                name: "书写率",
                type: "line",
                smooth: true,
                yAxisIndex: 1,
                data: behaviorData.map(d => d.writing),
                lineStyle: { color: "#13c2c2", width: 2 },
                itemStyle: { color: "#13c2c2" },
                symbol: "triangle",
                symbolSize: 6,
              },
              {
                name: "负面行为率",
                type: "line",
                smooth: true,
                yAxisIndex: 1,
                data: behaviorData.map(d => d.negative),
                lineStyle: { color: "#ff4d4f", width: 2 },
                itemStyle: { color: "#ff4d4f" },
                areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(255,77,79,0.15)" }, { offset: 1, color: "rgba(255,77,79,0.02)" }] } },
                symbol: "rect",
                symbolSize: 5,
              },
              {
                name: "互动率",
                type: "bar",
                yAxisIndex: 1,
                data: behaviorData.map(d => d.interaction),
                barWidth: 14,
                itemStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "#52c41a" }, { offset: 1, color: "#52c41a40" }] }, borderRadius: [3, 3, 0, 0] },
              },
            ],
          }}
          style={{ height: 240 }}
        />
      </Card>

      {/* 底部：教师信息 + 班级信息 */}
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title={<><UserOutlined /> 教师基本信息</>} size="small">
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <Avatar size={64} icon={<UserOutlined />} style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", flexShrink: 0 }} />
              <Descriptions column={3} size="small" labelStyle={{ color: "#999" }}>
                <Descriptions.Item label="姓名">{teacherInfo.name}</Descriptions.Item>
                <Descriptions.Item label="学历">{teacherInfo.degree}</Descriptions.Item>
                <Descriptions.Item label="层次">{teacherInfo.rank}</Descriptions.Item>
                <Descriptions.Item label="出生日期">{teacherInfo.birthDate}</Descriptions.Item>
                <Descriptions.Item label="职称">{teacherInfo.title}</Descriptions.Item>
                <Descriptions.Item label="入职时间">{teacherInfo.joinDate}</Descriptions.Item>
                <Descriptions.Item label="教龄">{teacherInfo.teachingYears}年</Descriptions.Item>
                <Descriptions.Item label="当天课次">{teacherInfo.todayClass}</Descriptions.Item>
                <Descriptions.Item label="评分"><StarOutlined style={{ color: "#faad14" }} /> {teacherInfo.rating}</Descriptions.Item>
              </Descriptions>
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title={<><TeamOutlined /> 班级基本信息</>} size="small">
            <Descriptions column={3} size="small" labelStyle={{ color: "#999" }}>
              <Descriptions.Item label="课程名称">{classroomInfo.name}</Descriptions.Item>
              <Descriptions.Item label="上课时间">{classroomInfo.startTime}</Descriptions.Item>
              <Descriptions.Item label="授课方式">{classroomInfo.type}</Descriptions.Item>
              <Descriptions.Item label="开课学院">{classroomInfo.college}</Descriptions.Item>
              <Descriptions.Item label="授课时长"><Tag color="blue">{classroomInfo.duration}</Tag></Descriptions.Item>
              <Descriptions.Item label="学生到课"><Tag color="green">{classroomInfo.attendance}/{classroomInfo.total}</Tag></Descriptions.Item>
              <Descriptions.Item label="课程编码">{classroomInfo.code}</Descriptions.Item>
              <Descriptions.Item label="课程性质">{classroomInfo.status}</Descriptions.Item>
              <Descriptions.Item label="进度">{courseInfo.currentClass}/{courseInfo.totalClasses}节</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ClassroomMonitor;
