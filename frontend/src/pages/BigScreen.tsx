import React, { useEffect, useState, useRef, useCallback } from "react";
import ReactECharts from "echarts-for-react";
import { Row, Col, Card, Statistic, Progress, Tag, Avatar, Tooltip, Table, Badge, Button, message } from "antd";
import { useNavigate } from "react-router-dom";
import {
  getBehaviorClasses,
  getModelStatus,
  getScoringConfig,
  type BehaviorClass,
  type ModelStatus,
  type ClassroomReport,
  type ScoringConfig,
} from "../services/api";
import {
  UserOutlined,
  TeamOutlined,
  BookOutlined,
  RiseOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  EyeOutlined,
  AlertOutlined,
  WarningOutlined,
  FireOutlined,
  StarOutlined,
  TrophyOutlined,
  SmileOutlined,
  MehOutlined,
  FrownOutlined,
  BulbOutlined,
  RocketOutlined,
  SafetyCertificateOutlined,
  ExclamationCircleOutlined,
  SoundOutlined,
  VideoCameraOutlined,
  DashboardOutlined,
  RadarChartOutlined,
  PieChartOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  ArrowLeftOutlined,
  AimOutlined,
  SolutionOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";

interface BigScreenProps {
  fullscreen?: boolean;
}

// 数字递增动画组件
const AnimatedNumber: React.FC<{ value: number; duration?: number; suffix?: string; color?: string; decimals?: number }> = ({ value, duration = 1500, suffix = "", color = "#1a3628", decimals = 0 }) => {
  const [display, setDisplay] = useState(0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    startRef.current = null;
    const step = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const progress = Math.min((ts - startRef.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Number((eased * value).toFixed(decimals)));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration, decimals]);
  return <span style={{ color, fontFamily: "'Orbitron', 'Courier New', monospace" }}>{display}{suffix}</span>;
};

const BigScreen: React.FC<BigScreenProps> = ({ fullscreen = false }) => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [alertIndex, setAlertIndex] = useState(0);
  const [teacherChartIdx, setTeacherChartIdx] = useState(0);

  // ===== 语音情感态势状态 =====
  const [voiceEmotion, setVoiceEmotion] = useState({
    primary: 'joyful' as string,
    percentages: { joyful: 48, serious: 22, neutral: 18, sad: 8, angry: 4 } as Record<string, number>,
    ideologicalScore: 86,
    sensitiveCount: 0,
    sensitiveWords: [] as { word: string; severity: string; time: string }[],
  });

  // ===== 语音检测模块状态（思政元素 + 不当言论） =====
  const [voiceDetection, setVoiceDetection] = useState({
    ideologicalElements: [
      { type: '爱国情怀', score: 92, keywords: ['中华民族', '伟大复兴', '爱国'], count: 5 },
      { type: '社会主义核心价值观', score: 88, keywords: ['和谐', '友善', '诚信', '公正'], count: 4 },
      { type: '传统文化传承', score: 85, keywords: ['中华文化', '文化自信', '传统美德'], count: 3 },
      { type: '时事政治融入', score: 78, keywords: ['时代', '发展', '创新'], count: 2 },
    ],
    inappropriateSpeech: {
      totalCount: 0,
      details: [] as { content: string; type: string; severity: string; time: string; speaker: string }[],
      categories: { rude: 0, gossip: 0, offTopic: 0, negative: 0 },
    },

  });

  // 模拟语音情感和语音检测数据波动
  useEffect(() => {
    const timer = setInterval(() => {
      setVoiceEmotion(prev => ({
        ...prev,
        primary: ['joyful', 'serious', 'neutral'][Math.floor(Math.random() * 3)],
        percentages: {
          joyful: 45 + Math.floor(Math.random() * 12),
          serious: 18 + Math.floor(Math.random() * 10),
          neutral: 14 + Math.floor(Math.random() * 10),
          sad: 3 + Math.floor(Math.random() * 8),
          angry: 1 + Math.floor(Math.random() * 5),
        },
        ideologicalScore: 83 + Math.floor(Math.random() * 10),
        sensitiveCount: Math.random() > 0.85 ? 1 : 0,
      }));

      // 模拟不当言论检测（低概率出现）
      if (Math.random() > 0.9) {
        const inappropriateTypes = ['闲聊过多', '话题偏离', '语气不当', '消极表达'];
        const newIssue = {
          content: `检测到${inappropriateTypes[Math.floor(Math.random() * inappropriateTypes.length)]}`,
          type: ['闲聊', '偏离', '语气', '消极'][Math.floor(Math.random() * 4)],
          severity: ['low', 'medium'][Math.floor(Math.random() * 2)],
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          speaker: ['教师', '学生'][Math.floor(Math.random() * 2)],
        };
        setVoiceDetection(prev => ({
          ...prev,
          inappropriateSpeech: {
            totalCount: prev.inappropriateSpeech.totalCount + 1,
            details: [newIssue, ...prev.inappropriateSpeech.details.slice(0, 4)],
            categories: {
              ...prev.inappropriateSpeech.categories,
              [newIssue.type === '闲聊' ? 'gossip' : newIssue.type === '偏离' ? 'offTopic' : newIssue.type === '语气' ? 'rude' : 'negative']:
                (prev.inappropriateSpeech.categories[newIssue.type === '闲聊' ? 'gossip' : newIssue.type === '偏离' ? 'offTopic' : newIssue.type === '语气' ? 'rude' : 'negative'] || 0) + 1,
            },
          },
        }));
      }
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // ===== AI行为检测API数据 =====
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [behaviorClasses, setBehaviorClasses] = useState<BehaviorClass[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [modelStatus, setModelStatus] = useState<ModelStatus | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [scoringConfig, setScoringConfig] = useState<ScoringConfig | null>(null);
  const [aiReport, setAiReport] = useState<ClassroomReport | null>(null);
  const [aiStats, setAiStats] = useState<Record<string, number>>({});
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [aiCategoryCounts, setAiCategoryCounts] = useState<Record<string, number>>({});
  const [apiConnected, setApiConnected] = useState(false);

  // ===== YOLOv8s 模型实时指标 =====
  const [realtimeMetrics, setRealtimeMetrics] = useState({
    attendanceRate: 96.5,       // 到课率 (检测到的学生数 / 应到学生数)
    frontSeatRate: 68.2,        // 前排就坐率 (前排学生数 / 总学生数)
    headUpRate: 85.3,           // 抬头率 (1 - 低头检测数 / 总学生数)
    detectedStudents: 43,       // 检测到的学生数
    frontSeatStudents: 29,      // 前排就坐学生数
    headDownCount: 6,           // 低头学生数
    totalStudents: 45,          // 应到学生总数
    lastUpdate: new Date(),     // 最后更新时间
  });

  // 获取后端API数据
  useEffect(() => {
    const fetchApiData = async () => {
      try {
        const [classesRes, statusRes, configRes] = await Promise.all([
          getBehaviorClasses(),
          getModelStatus(),
          getScoringConfig(),
        ]);
        setBehaviorClasses(classesRes.classes);
        setModelStatus(statusRes);
        setScoringConfig(configRes);
        setApiConnected(true);
      } catch (e) {
        console.warn('后端API未连接，使用本地模拟数据', e);
        setApiConnected(false);
      }
      // 无论API是否连接，大屏展示始终需要模拟数据（大屏无实时检测流）
      setAiStats(prev => Object.keys(prev).length > 0 ? prev : { '举手': 25, '阅读': 68, '书写': 55, '低头': 12, '转头': 8, '讨论': 18, '回答问题': 10, '指导': 15, '台上互动': 8, '板书': 12, '讲课': 45, '站立': 6, '屏幕': 10 });
      setAiCategoryCounts(prev => Object.keys(prev).length > 0 ? prev : { student_positive: 176, student_negative: 20, teacher_active: 35, teacher_neutral: 78, object: 113 });
      setAiReport(prev => prev ?? {
          student_score: { base_score: 70, positive_bonus: 18.5, negative_penalty: -6.0, raw_score: 82.5, final_score: 82.5, grade: '良好', grade_description: '认真听课，偶有互动', positive_rate: 89.8, total_student_behaviors: 196, behavior_details: [
            { class_id: 0, name_cn: '举手', type: 'positive', count: 25, unit_score: 15, adjusted_score: 14.6 },
            { class_id: 1, name_cn: '阅读', type: 'positive', count: 68, unit_score: 8, adjusted_score: 6.1 },
            { class_id: 2, name_cn: '书写', type: 'positive', count: 55, unit_score: 8, adjusted_score: 5.9 },
            { class_id: 3, name_cn: '低头', type: 'negative', count: 12, unit_score: -8, adjusted_score: -40.0 },
            { class_id: 4, name_cn: '转头', type: 'negative', count: 8, unit_score: -5, adjusted_score: -25.0 },
            { class_id: 5, name_cn: '讨论', type: 'positive', count: 18, unit_score: 10, adjusted_score: 4.2 },
            { class_id: 7, name_cn: '回答问题', type: 'positive', count: 10, unit_score: 15, adjusted_score: 3.5 },
          ]},
          teacher_score: { raw_score: 78.6, final_score: 78.6, grade: '一般', grade_description: '教学基本完成，互动较少', dimensions: {
            teaching_diversity: { name_cn: '教学方式多样性', value: 1.0, weight: 0.2, detail: '使用了3/3种教学方式' },
            interaction_rate: { name_cn: '师生互动率', value: 0.583, weight: 0.25, detail: '互动行为35次/60帧' },
            guidance_rate: { name_cn: '巡回指导率', value: 0.25, weight: 0.2, detail: '指导出现15/60帧' },
            student_engagement: { name_cn: '学生参与度', value: 0.898, weight: 0.2, detail: '正面176/总196' },
            class_discipline: { name_cn: '课堂纪律度', value: 0.898, weight: 0.15, detail: '负面20/总196' },
          }, teacher_active_types: [6, 8, 9], teacher_active_total: 35, interaction_count: 35, student_positive_count: 176, student_negative_count: 20 },
          overall_score: 80.6,
          overall_grade: '良好',
          overall_description: '认真听课，偶有互动',
          suggestions: ['教学方法多样，继续保持！', '可适当增加巡回指导频次', '建议关注低头学生，及时提醒互动', '讨论环节参与度较高，可增加小组讨论时间', '课堂纪律良好，正面行为占比89.8%'],
          detection_summary: { total_detections: 422, statistics: {}, category_counts: {} },
        });
    };
    fetchApiData();
    const interval = setInterval(fetchApiData, 30000); // 每30秒刷新
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 动态数据模拟：每3秒小幅波动，录制演示视频用（大屏无实时检测流，始终需要模拟波动）
  useEffect(() => {
    const fluctuate = (base: number, range: number) => Math.max(0, Math.round(base + (Math.random() - 0.5) * 2 * range));
    const fluctuateFloat = (base: number, range: number, decimals = 1) => {
      const val = base + (Math.random() - 0.5) * 2 * range;
      return Number(Math.max(0, Math.min(100, val)).toFixed(decimals));
    };
    const timer = setInterval(() => {
      // 波动学生/教师行为计数
      setAiStats(prev => ({
        '举手': fluctuate(prev['举手'] || 25, 3),
        '阅读': fluctuate(prev['阅读'] || 68, 4),
        '书写': fluctuate(prev['书写'] || 55, 4),
        '低头': fluctuate(prev['低头'] || 12, 2),
        '转头': fluctuate(prev['转头'] || 8, 2),
        '讨论': fluctuate(prev['讨论'] || 18, 3),
        '回答问题': fluctuate(prev['回答问题'] || 10, 2),
        '指导': fluctuate(prev['指导'] || 15, 2),
        '台上互动': fluctuate(prev['台上互动'] || 8, 2),
        '板书': fluctuate(prev['板书'] || 12, 2),
        '讲课': fluctuate(prev['讲课'] || 45, 3),
        '站立': fluctuate(prev['站立'] || 6, 2),
        '屏幕': fluctuate(prev['屏幕'] || 10, 2),
      }));

      // ===== YOLOv8s 模型实时指标波动 =====
      setRealtimeMetrics(prev => {
        const newDetectedStudents = fluctuate(prev.detectedStudents, 1);
        const newHeadDownCount = fluctuate(prev.headDownCount, 1);
        const newFrontSeatStudents = fluctuate(prev.frontSeatStudents, 1);

        // 基于检测数据计算各项指标
        const newAttendanceRate = Number(((newDetectedStudents / prev.totalStudents) * 100).toFixed(1));
        const newFrontSeatRate = Number(((newFrontSeatStudents / newDetectedStudents) * 100).toFixed(1));
        const newHeadUpRate = Number((((newDetectedStudents - newHeadDownCount) / newDetectedStudents) * 100).toFixed(1));

        return {
          ...prev,
          detectedStudents: newDetectedStudents,
          frontSeatStudents: newFrontSeatStudents,
          headDownCount: newHeadDownCount,
          attendanceRate: Math.min(100, Math.max(0, newAttendanceRate)),
          frontSeatRate: Math.min(100, Math.max(0, newFrontSeatRate)),
          headUpRate: Math.min(100, Math.max(0, newHeadUpRate)),
          lastUpdate: new Date(),
        };
      });

      // 波动评分和报告数据
      setAiReport(prev => {
        if (!prev) return prev;
        const newStudentScore = fluctuateFloat(prev.student_score?.final_score ?? 82.5, 1.5);
        const newTeacherScore = fluctuateFloat(prev.teacher_score?.final_score ?? 78.6, 1.2);
        const newOverall = fluctuateFloat((newStudentScore + newTeacherScore) / 2, 0.8);
        const newPositiveRate = fluctuateFloat(prev.student_score?.positive_rate ?? 89.8, 1.0);
        const newPositiveCount = fluctuate(prev.teacher_score?.student_positive_count ?? 176, 5);
        const newNegativeCount = fluctuate(prev.teacher_score?.student_negative_count ?? 20, 2);
        const newInteraction = fluctuate(prev.teacher_score?.interaction_count ?? 35, 3);
        return {
          ...prev,
          student_score: {
            ...prev.student_score!,
            final_score: newStudentScore,
            positive_rate: newPositiveRate,
            total_student_behaviors: newPositiveCount + newNegativeCount,
          },
          teacher_score: {
            ...prev.teacher_score!,
            final_score: newTeacherScore,
            interaction_count: newInteraction,
            student_positive_count: newPositiveCount,
            student_negative_count: newNegativeCount,
            dimensions: {
              ...prev.teacher_score!.dimensions,
              teaching_diversity: { ...prev.teacher_score!.dimensions.teaching_diversity, value: fluctuateFloat(prev.teacher_score!.dimensions.teaching_diversity.value * 100, 3) / 100 },
              interaction_rate: { ...prev.teacher_score!.dimensions.interaction_rate, value: fluctuateFloat(prev.teacher_score!.dimensions.interaction_rate.value * 100, 2) / 100 },
              guidance_rate: { ...prev.teacher_score!.dimensions.guidance_rate, value: fluctuateFloat(prev.teacher_score!.dimensions.guidance_rate.value * 100, 2) / 100 },
              student_engagement: { ...prev.teacher_score!.dimensions.student_engagement, value: fluctuateFloat(prev.teacher_score!.dimensions.student_engagement.value * 100, 1.5) / 100 },
              class_discipline: { ...prev.teacher_score!.dimensions.class_discipline, value: fluctuateFloat(prev.teacher_score!.dimensions.class_discipline.value * 100, 1) / 100 },
            },
          },
          overall_score: newOverall,
        };
      });
    }, 3000);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const overviewData = {
    totalTeachers: 128,
    totalClasses: 45,
    totalStudents: 1856,
    ongoingLessons: 18,
    avgAttention: 87.5,
    avgAttendance: 94.2,
  };

  const teacherQualityLevels = [
    { level: "卓越", count: 25, percent: 20, color: "#722ed1", icon: <TrophyOutlined /> },
    { level: "优秀", count: 45, percent: 35, color: "#52c41a", icon: <StarOutlined /> },
    { level: "良好", count: 38, percent: 30, color: "#3f7054", icon: <SmileOutlined /> },
    { level: "合格", count: 15, percent: 12, color: "#faad14", icon: <MehOutlined /> },
    { level: "待提升", count: 5, percent: 3, color: "#ff4d4f", icon: <BulbOutlined /> },
  ];

  const newTeacherLevels = [
    { level: "适应良好", count: 8, color: "#52c41a", teachers: ["刘芳", "陈伟", "周敏", "吴涛", "孙静", "马丽", "赵阳", "黄磊"] },
    { level: "稳步提升", count: 5, color: "#3f7054", teachers: ["李娜", "张鹏", "王洁", "杨帆", "朱明"] },
    { level: "需关注", count: 2, color: "#faad14", teachers: ["钱小华", "孙志远"] },
  ];

  // 教师画像 - 融合AI评分数据
  const tScore = aiReport?.teacher_score;
  const teacherProfile = {
    name: "赵丽娜",
    title: "教授",
    dept: "人工智能学院",
    score: tScore?.final_score ?? 94.5,
    style: "研讨型",
    specialty: "深度学习",
    rank: 3,
    totalRank: 128,
    teachHours: 256,
    grade: tScore?.grade ?? "良好",
  };

  // 预警消息 - 融合AI建议
  const aiSuggestions = (aiReport?.suggestions || []).map((s, i) => ({
    level: i === 0 ? "low" as const : "medium" as const,
    icon: <BulbOutlined />,
    content: `【AI建议】${s}`,
    time: currentTime.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
  }));

  const alertMessages = [
    { level: "high" as const, icon: <AlertOutlined />, content: "【紧急】A301教室投影设备故障，请立即处理", time: "10:35" },
    ...((aiReport?.student_score?.positive_rate ?? 100) < 70
      ? [{ level: "high" as const, icon: <WarningOutlined />, content: `【AI预警】学生正面行为率仅${aiReport?.student_score?.positive_rate}%，低于阈值`, time: currentTime.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) }]
      : []),
    { level: "medium" as const, icon: <ExclamationCircleOutlined />, content: "【提醒】B205教室学生人数不足，实到28人/应到45人", time: "10:28" },
    ...aiSuggestions,
    { level: "low" as const, icon: <CheckCircleOutlined />, content: `【AI分析】当前课堂综合评分 ${aiReport?.overall_score ?? 85}分 · ${aiReport?.overall_grade ?? "良好"}`, time: currentTime.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) },
    { level: "low" as const, icon: <CheckCircleOutlined />, content: "【正常】软件工程2302班到课率达100%", time: "10:15" },
  ];

  useEffect(() => {
    const alertTimer = setInterval(() => {
      setAlertIndex(prev => (prev + 1) % alertMessages.length);
    }, 5000);
    return () => clearInterval(alertTimer);
  }, [alertMessages.length]);

  useEffect(() => {
    const chartTimer = setInterval(() => {
      setTeacherChartIdx(prev => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(chartTimer);
  }, []);

  const glassCard = { 
    background: "#ffffff", 
    borderRadius: 12,
    border: "1px solid #b3d9c5",
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  };
  
  const headerStyle = { 
    borderBottom: "1px solid #b3d9c5", 
    color: "#1a3628",
    background: "#f9fcfa",
  };

  return (
    <div className="data-flow-bg" style={{ 
      height: "100vh", 
      padding: "16px 20px 0", 
      margin: fullscreen ? 0 : -24,
      position: fullscreen ? "fixed" : "relative",
      top: fullscreen ? 0 : undefined,
      left: fullscreen ? 0 : undefined,
      right: fullscreen ? 0 : undefined,
      bottom: fullscreen ? 0 : undefined,
      zIndex: fullscreen ? 9999 : undefined,
      overflow: "hidden",
      color: "#1a3628",
      display: "flex",
      flexDirection: "column"
    }}>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 5px rgba(63,112,84,0.3), 0 0 10px rgba(63,112,84,0.15); }
          50% { box-shadow: 0 0 10px rgba(63,112,84,0.5), 0 0 20px rgba(63,112,84,0.25); }
        }
        @keyframes borderGlow {
          0%, 100% { border-color: rgba(63,112,84,0.2); }
          50% { border-color: rgba(63,112,84,0.6); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes scan {
          0% { top: -100%; }
          100% { top: 100%; }
        }
        @keyframes flow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes glitch {
          0% { clip-path: inset(40% 0 61% 0); transform: translate(-5px, -2px); }
          20% { clip-path: inset(92% 0 1% 0); transform: translate(5px, 2px); }
          40% { clip-path: inset(43% 0 1% 0); transform: translate(-5px, -2px); }
          60% { clip-path: inset(25% 0 58% 0); transform: translate(5px, 2px); }
          80% { clip-path: inset(54% 0 7% 0); transform: translate(-5px, -2px); }
          100% { clip-path: inset(58% 0 43% 0); transform: translate(5px, 2px); }
        }
        .data-flow-bg {
          background: #e8f5e9;
        }
        .neon-text {
          /* clean title for light theme */
        }
        
        .neon-card {
          animation: glow 3s ease-in-out infinite;
        }
        .float-icon {
          animation: float 4s ease-in-out infinite;
        }
        .glow-border {
          animation: borderGlow 4s ease-in-out infinite;
        }
        .scan-line::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          height: 100px;
          background: linear-gradient(180deg, transparent, rgba(63,112,84,0.12), transparent);
          animation: scan 4s linear infinite;
          pointer-events: none;
        }
        .cyber-panel {
          position: relative;
          background: #ffffff !important;
          border: 1px solid #b3d9c5 !important;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06) !important;
          transition: all 0.3s;
        }
        .cyber-panel:hover {
          border-color: #3f7054 !important;
          box-shadow: 0 2px 8px rgba(63,112,84,0.15) !important;
        }
        .hud-corner {
          position: absolute;
          width: 15px;
          height: 15px;
          border: 2px solid #b7e4cf;
          pointer-events: none;
        }
        .hud-tl { top: -2px; left: -2px; border-right: none; border-bottom: none; }
        .hud-tr { top: -2px; right: -2px; border-left: none; border-bottom: none; }
        .hud-bl { bottom: -2px; left: -2px; border-right: none; border-top: none; }
        .hud-br { bottom: -2px; right: -2px; border-left: none; border-top: none; }
        @keyframes scrollUp {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        .scroll-container {
          overflow: hidden;
          height: 100%;
        }
        .scroll-content {
          animation: scrollUp 20s linear infinite;
        }
        .scroll-container:hover .scroll-content {
          animation-play-state: paused;
        }
        @keyframes alertSlideIn {
          0% { transform: translateX(40px); opacity: 0; filter: blur(4px); }
          12% { transform: translateX(0); opacity: 1; filter: blur(0); }
          88% { transform: translateX(0); opacity: 1; filter: blur(0); }
          100% { transform: translateX(-40px); opacity: 0; filter: blur(4px); }
        }
        .alert-item-active {
          animation: alertSlideIn 5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        @keyframes alertPulse {
          0%, 100% { box-shadow: 0 -2px 12px rgba(255,77,79,0.2); }
          50% { box-shadow: 0 -2px 20px rgba(255,77,79,0.45); }
        }
        @keyframes alertGlow {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
        .alert-bar {
          animation: alertPulse 4s ease-in-out infinite;
          transition: all 0.3s ease;
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .stat-pulse {
          animation: statPulse 3s ease-in-out infinite;
        }
        @keyframes statPulse {
          0%, 100% { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
          50% { box-shadow: 0 2px 8px rgba(0,0,0,0.06), 0 0 12px rgba(63,112,84,0.1); }
        }
      `}</style>

      <div style={{ position: "absolute", top: -100, right: -100, width: 400, height: 400, background: "radial-gradient(circle, rgba(63,112,84,0.08) 0%, transparent 70%)", borderRadius: "50%" }} />
      
      <div style={{ textAlign: "center", marginBottom: 12, position: "relative" }}>
        {fullscreen && (
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/bigscreen")}
            style={{ position: "absolute", left: 8, top: 4, color: "#b3d9c5", fontSize: 14, zIndex: 10 }}
          >
            返回
          </Button>
        )}
        <h1 className="neon-text glitch-text" data-text="智评优教监控大屏" style={{ color: "#1a3628", fontSize: 28, fontWeight: 700, letterSpacing: 4, margin: 0 }}>
          <ThunderboltOutlined className="float-icon" style={{ marginRight: 16, color: "#1890ff", display: "inline-block" }} />
          智评优教监控大屏
          <EyeOutlined className="float-icon" style={{ marginLeft: 16, color: "#52c41a", display: "inline-block", animationDelay: "1.5s" }} />
        </h1>
        <div style={{ color: "#b3d9c5", marginTop: 4, fontSize: 14 }}>
          {currentTime.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}
          <span style={{ marginLeft: 24, color: "#3f7054", fontFamily: "monospace", fontSize: 20 }}>{currentTime.toLocaleTimeString("zh-CN")}</span>
        </div>
        {!fullscreen && (
          <Tooltip title="全屏展示（适合投影/大屏）">
            <Button
              type="text"
              icon={<FullscreenOutlined />}
              onClick={() => navigate("/bigscreen-fullscreen")}
              style={{ position: "absolute", right: 8, top: 4, color: "#3f7054", fontSize: 18, border: "1px solid rgba(63,112,84,0.3)", borderRadius: 6, background: "rgba(63,112,84,0.06)" }}
            >
              <span style={{ fontSize: 12, marginLeft: 4 }}>全屏</span>
            </Button>
          </Tooltip>
        )}
        {fullscreen && (
          <Tooltip title="退出全屏">
            <Button
              type="text"
              icon={<FullscreenExitOutlined />}
              onClick={() => navigate("/bigscreen")}
              style={{ position: "absolute", right: 8, top: 4, color: "#3f7054", fontSize: 18, border: "1px solid rgba(63,112,84,0.3)", borderRadius: 6, background: "rgba(63,112,84,0.06)" }}
            >
              <span style={{ fontSize: 12, marginLeft: 4 }}>退出全屏</span>
            </Button>
          </Tooltip>
        )}
      </div>
      
      <Row gutter={12} style={{ flex: 1, minHeight: 0 }}>
        <Col span={5} style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          {/* 教师队伍总览 - 合并教师质量分布 + 新进教师表现 */}
          <Card 
            title={<span style={{ color: "#1a3628", fontWeight: 600 }}><TeamOutlined className="float-icon" style={{ display: "inline-block" }} /> 教师队伍总览 <span style={{ color: "#b3d9c5", fontSize: 11, fontWeight: 400 }}>共{overviewData.totalTeachers}人</span></span>} 
            style={{ ...glassCard, flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }} 
            headStyle={headerStyle} 
            bodyStyle={{ padding: "6px 10px", flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}
            className="cyber-panel"
          >
            <div className="hud-corner hud-tl" /><div className="hud-corner hud-tr" /><div className="hud-corner hud-bl" /><div className="hud-corner hud-br" />

            {/* 上半部分：教师教学质量分布 - 饼图带标签 */}
            <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                <RadarChartOutlined style={{ color: "#3f7054", fontSize: 13 }} />
                <span style={{ color: "#3f7054", fontSize: 12, fontWeight: 600 }}>教学质量分布</span>
              </div>
              <ReactECharts
                option={{
                  tooltip: { trigger: "item", backgroundColor: "rgba(255,255,255,0.97)", borderColor: "#b3d9c5", textStyle: { color: "#1a3628", fontSize: 12 }, formatter: "{b}: {c}人 ({d}%)" },
                  series: [{
                    type: "pie",
                    radius: ["35%", "62%"],
                    center: ["50%", "52%"],
                    padAngle: 3,
                    itemStyle: { borderRadius: 5, borderColor: "rgba(0,0,0,0.3)", borderWidth: 1 },
                    label: {
                      show: true,
                      color: "#3f7054",
                      fontSize: 10,
                      formatter: (p: any) => `${p.name} ${p.value}人\n{per|${p.percent}%}`,
                      rich: { per: { color: "#1a3628", fontSize: 11, fontWeight: 700, lineHeight: 16 } },
                      lineHeight: 14,
                    },
                    labelLine: { length: 8, length2: 10, lineStyle: { color: "#b3d9c5" } },
                    emphasis: {
                      scaleSize: 6,
                      label: { fontSize: 11, fontWeight: 700 },
                    },
                    data: teacherQualityLevels.map(d => ({
                      value: d.count,
                      name: d.level,
                      itemStyle: { color: { type: "radial", x: 0.5, y: 0.5, r: 0.8, colorStops: [{ offset: 0, color: d.color }, { offset: 1, color: `${d.color}90` }] }, shadowColor: `${d.color}40`, shadowBlur: 6 },
                    })),
                    animationType: "scale",
                    animationEasing: "elasticOut",
                  }],
                  graphic: [{
                    type: "text",
                    left: "center",
                    top: "42%",
                    style: { text: `${overviewData.totalTeachers}`, fill: "#1a3628", fontSize: 22, fontWeight: 700, textAlign: "center" },
                  }, {
                    type: "text",
                    left: "center",
                    top: "55%",
                    style: { text: "总人数", fill: "#b3d9c5", fontSize: 9, textAlign: "center" },
                  }],
                }}
                style={{ flex: 1, minHeight: 160 }}
                opts={{ renderer: "svg" }}
              />
            </div>

            {/* 分隔线 */}
            <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #b3d9c5, transparent)", margin: "4px 0 8px", flexShrink: 0 }} />

            {/* 下半部分：新进教师表现 - 饼图 */}
            {(() => {
              const newTotal = newTeacherLevels.reduce((a, b) => a + b.count, 0);
              return (
                <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                    <RocketOutlined style={{ color: "#3f7054", fontSize: 13 }} />
                    <span style={{ color: "#3f7054", fontSize: 12, fontWeight: 600 }}>新进教师表现</span>
                  </div>
                  <ReactECharts
                    option={{
                      tooltip: { trigger: "item", backgroundColor: "rgba(255,255,255,0.97)", borderColor: "#b3d9c5", textStyle: { color: "#1a3628", fontSize: 12 }, formatter: (p: any) => {
                        const item = newTeacherLevels.find((l: any) => l.level === p.name);
                        const names = item?.teachers?.join('、') || '';
                        return `${p.name}: ${p.value}人 (${p.percent}%)<br/>${names}`;
                      }},
                      series: [{
                        type: "pie",
                        radius: ["35%", "62%"],
                        center: ["50%", "52%"],
                        padAngle: 3,
                        itemStyle: { borderRadius: 5, borderColor: "rgba(0,0,0,0.3)", borderWidth: 1 },
                        label: {
                          show: true,
                          color: "#3f7054",
                          fontSize: 10,
                          formatter: (p: any) => `${p.name} ${p.value}人\n{per|${p.percent}%}`,
                          rich: { per: { color: "#1a3628", fontSize: 11, fontWeight: 700, lineHeight: 16 } },
                          lineHeight: 14,
                        },
                        labelLine: { length: 8, length2: 10, lineStyle: { color: "#b3d9c5" } },
                        emphasis: { scaleSize: 6, label: { fontSize: 11, fontWeight: 700 } },
                        data: newTeacherLevels.map((d: any) => ({
                          value: d.count,
                          name: d.level,
                          itemStyle: { color: { type: "radial", x: 0.5, y: 0.5, r: 0.8, colorStops: [{ offset: 0, color: d.color }, { offset: 1, color: `${d.color}90` }] }, shadowColor: `${d.color}40`, shadowBlur: 6 },
                        })),
                        animationType: "scale",
                        animationEasing: "elasticOut",
                      }],
                      graphic: [{
                        type: "text",
                        left: "center",
                        top: "42%",
                        style: { text: `${newTotal}`, fill: "#1a3628", fontSize: 20, fontWeight: 700, textAlign: "center" },
                      }, {
                        type: "text",
                        left: "center",
                        top: "55%",
                        style: { text: "新进教师", fill: "#b3d9c5", fontSize: 9, textAlign: "center" },
                      }],
                    }}
                    style={{ flex: 1, minHeight: 140 }}
                    opts={{ renderer: "svg" }}
                  />
                </div>
              );
            })()}

            {/* 分隔线 */}
            <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #b3d9c5, transparent)", margin: "4px 0 8px", flexShrink: 0 }} />

            {/* 教师年龄/职称/学历分布 - 柱状图轮播 */}
            {(() => {
              const teacherCharts = [
                { title: "教师年龄分布", categories: ["25-30", "31-40", "41-50", "51-55", "56+"], values: [18, 52, 38, 15, 5], colors: ["#3f7054", "#52c41a", "#faad14", "#2d5240", "#722ed1"] },
                { title: "教师职称分布", categories: ["教授", "副教授", "讲师", "助教"], values: [28, 45, 42, 13], colors: ["#3f7054", "#52c41a", "#faad14", "#722ed1"] },
                { title: "教师学历分布", categories: ["博士", "硕士", "学士"], values: [56, 58, 14], colors: ["#3f7054", "#52c41a", "#faad14"] },
              ];
              const chart = teacherCharts[teacherChartIdx];
              return (
                <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 2 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <SafetyCertificateOutlined style={{ color: "#3f7054", fontSize: 13 }} />
                      <span style={{ color: "#3f7054", fontSize: 12, fontWeight: 600 }}>{chart.title}</span>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>{teacherCharts.map((_, i) => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: i === teacherChartIdx ? "#3f7054" : "#b3d9c5", transition: "all 0.3s" }} />)}</div>
                  </div>
                  <ReactECharts
                    key={teacherChartIdx}
                    option={{
                      tooltip: { trigger: "axis", backgroundColor: "rgba(255,255,255,0.97)", borderColor: "#b3d9c5", textStyle: { color: "#fff" } },
                      grid: { left: 8, right: 8, top: 15, bottom: 20 },
                      xAxis: { type: "category", data: chart.categories, axisLine: { lineStyle: { color: "#b3d9c5" } }, axisTick: { show: false }, axisLabel: { color: "#b3d9c5", fontSize: 10 } },
                      yAxis: { type: "value", show: false },
                      series: [{
                        type: "bar",
                        barWidth: 18,
                        data: chart.values.map((v, i) => ({
                          value: v,
                          itemStyle: { color: { type: "linear", x: 0, y: 1, x2: 0, y2: 0, colorStops: [{ offset: 0, color: `${chart.colors[i]}30` }, { offset: 1, color: chart.colors[i] }] }, borderRadius: [4, 4, 0, 0], shadowColor: `${chart.colors[i]}40`, shadowBlur: 8 },
                        })),
                        label: { show: true, position: "top", color: "#1a3628", fontSize: 10, fontWeight: 600, formatter: "{c}人" },
                        animationDuration: 800,
                        animationEasing: "cubicOut",
                      }],
                    }}
                    style={{ flex: 1, minHeight: 100 }}
                    opts={{ renderer: "svg" }}
                  />
                </div>
              );
            })()}
          </Card>
        </Col>

        <Col span={13} style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          {/* 当前课堂实时信息条 */}
          <div className="cyber-panel" style={{ ...glassCard, marginBottom: 8, flex: "0 0 auto", padding: "8px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* 左侧：课堂基本信息 */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#52c41a", boxShadow: "0 0 10px #52c41a", animation: "pulse 1s infinite", flexShrink: 0 }} />
                <span style={{ color: "#52c41a", fontSize: 12, fontWeight: 600 }}>直播监控</span>
              </div>
              <div style={{ width: 1, height: 20, background: "#b3d9c5" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Avatar size={26} icon={<UserOutlined />} style={{ background: "linear-gradient(135deg, #3f7054, #2d5240)", fontSize: 11 }} />
                <div>
                  <span style={{ color: "#1a3628", fontWeight: 600, fontSize: 13 }}>赵丽娜</span>
                  <Tag color="purple" style={{ fontSize: 9, lineHeight: "14px", padding: "0 3px", marginLeft: 4 }}>教授</Tag>
                </div>
              </div>
              <div style={{ width: 1, height: 20, background: "#b3d9c5" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {[
                  { icon: <SafetyCertificateOutlined />, label: "人工智能学院", color: "#722ed1" },
                  { icon: <BookOutlined />, label: "机器学习", color: "#1890ff" },
                  { icon: <TeamOutlined />, label: "AI2301班 · 45人", color: "#52c41a" },
                  { icon: <SoundOutlined />, label: "A301教室", color: "#faad14" },
                  { icon: <ClockCircleOutlined />, label: "第8周第2节 · 45:32", color: "#eb2f96" },
                ].map(item => (
                  <span key={item.label} style={{ color: "#3f7054", fontSize: 11, display: "flex", alignItems: "center", gap: 3 }}>
                    <span style={{ color: item.color, fontSize: 12 }}>{item.icon}</span>{item.label}
                  </span>
                ))}
              </div>
            </div>
            {/* 右侧：课堂实时动态指标 */}
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {[
                { icon: <TeamOutlined />, label: "在线", value: "45人", color: "#52c41a" },
                { icon: <FireOutlined />, label: "互动", value: `${aiReport?.teacher_score?.interaction_count ?? 23}次`, color: "#faad14" },
              ].map(item => (
                <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 4, padding: "2px 8px", background: `${item.color}20`, borderRadius: 6, border: `1px solid ${item.color}30` }}>
                  <span style={{ color: item.color, fontSize: 12 }}>{item.icon}</span>
                  <span style={{ color: "#b3d9c5", fontSize: 10 }}>{item.label}</span>
                  <span style={{ color: item.color, fontSize: 13, fontWeight: 700 }}>{item.value}</span>
                </div>
              ))}
              <Tag color={apiConnected ? "cyan" : "default"} style={{ fontSize: 10, marginLeft: 4 }}>{apiConnected ? "AI在线" : "模拟"}</Tag>
            </div>
          </div>

          <Card className="cyber-panel" style={{ ...glassCard, marginBottom: 8, flex: 1, minHeight: 0 }} bodyStyle={{ height: "100%", padding: 0 }}>
            <div className="hud-corner hud-tl" /><div className="hud-corner hud-tr" /><div className="hud-corner hud-bl" /><div className="hud-corner hud-br" />
            <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative" }}>
              {/* 顶部信息栏 */}
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 10, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "linear-gradient(180deg, rgba(255,255,255,0.92) 0%, transparent 100%)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#52c41a", boxShadow: "0 0 10px #52c41a", animation: "pulse 1s infinite" }} />
                  <span style={{ color: "#52c41a", fontSize: 12, fontWeight: 600 }}>直播中</span>
                  <Tag color="green" style={{ fontSize: 10 }}>人工智能2301班</Tag>
                  <Tag color="purple" style={{ fontSize: 10 }}>A301教室</Tag>
                </div>
                <Tag color="red" style={{ fontSize: 10 }}><ClockCircleOutlined /> 已上课 45:32</Tag>
              </div>
              {/* 双画面区域 */}
              <div style={{ flex: 1, display: "flex", gap: 3, padding: 0, minHeight: 0 }}>
                {/* 前置摄像头 - 拍教师/黑板 */}
                <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRadius: "8px 0 0 0", border: "1px solid rgba(63,112,84,0.2)" }}>
                  <video src="/videos/screen_recording.mp4" autoPlay loop muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.95) contrast(1.02)" }} />
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(180deg, transparent 60%, rgba(255,255,255,0.3) 100%)" }} />
                  <div style={{ position: "absolute", top: 0, left: 0, width: 20, height: 20, borderTop: "2px solid #b7e4cf", borderLeft: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", top: 0, right: 0, width: 20, height: 20, borderTop: "2px solid #b7e4cf", borderRight: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", bottom: 0, left: 0, width: 20, height: 20, borderBottom: "2px solid #b7e4cf", borderLeft: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", bottom: 0, right: 0, width: 20, height: 20, borderBottom: "2px solid #b7e4cf", borderRight: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", top: 6, left: 6 }}>
                    <Tag color="blue" style={{ fontSize: 9, padding: "0 4px", lineHeight: "16px" }}><VideoCameraOutlined /> 前置 · 教师端</Tag>
                  </div>
                  <div style={{ position: "absolute", bottom: 6, left: 6, display: "flex", alignItems: "center", gap: 6 }}>
                    <Avatar size={24} icon={<UserOutlined />} style={{ background: "linear-gradient(135deg, #3f7054, #2d5240)", fontSize: 11 }} />
                    <div>
                      <div style={{ color: "#1a3628", fontWeight: 600, fontSize: 11 }}>赵丽娜老师</div>
                      <div style={{ color: "#3f7054", fontSize: 9 }}>机器学习 · 第8周第2节</div>
                    </div>
                  </div>
                </div>
                {/* 后置摄像头 - 拍学生 */}
                <div style={{ flex: 1, position: "relative", overflow: "hidden", borderRadius: "0 8px 0 0", border: "1px solid rgba(82,196,26,0.25)" }}>
                  <video src="/bigscreen-rear-teaching.mp4" autoPlay loop muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.92) contrast(1.02)" }} />
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(180deg, transparent 60%, rgba(255,255,255,0.3) 100%)" }} />
                  <div className="scan-line" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
                  <div style={{ position: "absolute", top: 0, left: 0, width: 20, height: 20, borderTop: "2px solid #b7e4cf", borderLeft: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", top: 0, right: 0, width: 20, height: 20, borderTop: "2px solid #b7e4cf", borderRight: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", bottom: 0, left: 0, width: 20, height: 20, borderBottom: "2px solid #b7e4cf", borderLeft: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", bottom: 0, right: 0, width: 20, height: 20, borderBottom: "2px solid #b7e4cf", borderRight: "2px solid #b7e4cf" }} />
                  <div style={{ position: "absolute", top: 6, left: 6 }}>
                    <Tag color="green" style={{ fontSize: 9, padding: "0 4px", lineHeight: "16px" }}><VideoCameraOutlined /> 后置 · 学生端</Tag>
                  </div>
                  <div style={{ position: "absolute", bottom: 6, left: 6 }}>
                    <Tag color="green" style={{ fontSize: 9 }}><EyeOutlined /> AI行为识别中</Tag>
                  </div>
                </div>
              </div>
              {/* 底部数据栏 - 视频状态 */}
              <div style={{ flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 12px", background: "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.88) 100%)", position: "absolute", bottom: 0, left: 0, right: 0 }}>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ff4d4f", boxShadow: "0 0 6px #ff4d4f", animation: "pulse 1.5s infinite" }} />
                  <span style={{ color: "#ff4d4f", fontSize: 10, fontWeight: 600 }}>录制中</span>
                  <Tag style={{ fontSize: 9, background: "#1a3628", border: "1px solid #b3d9c5", color: "#b3d9c5" }}>1080p · 每2秒采样</Tag>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: "#b3d9c5", fontSize: 10 }}>综合评分</span>
                  <span style={{ color: (aiReport?.overall_score ?? 80.6) >= 80 ? "#52c41a" : "#faad14", fontSize: 14, fontWeight: 700 }}>{aiReport?.overall_score ?? 80.6}</span>
                  <div style={{ width: 60, height: 4, background: "#f2f7f3", borderRadius: 2 }}>
                    <div style={{ width: `${aiReport?.overall_score ?? 80.6}%`, height: "100%", background: `linear-gradient(90deg, #3f7054, ${(aiReport?.overall_score ?? 80.6) >= 80 ? "#52c41a" : "#faad14"})`, borderRadius: 2, transition: "width 0.8s ease" }} />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Row gutter={8} style={{ flex: "0 0 auto" }}>
            <Col span={12}>
              <Card title={<span style={{ color: "#1a3628", fontWeight: 600 }}><UserOutlined className="float-icon" style={{ display: "inline-block" }} /> 教师课堂表现趋势</span>} size="small" className="cyber-panel" style={{ ...glassCard, height: "100%" }} headStyle={headerStyle} bodyStyle={{ padding: "6px 10px" }}>
                <div className="hud-corner hud-tl" /><div className="hud-corner hud-tr" /><div className="hud-corner hud-bl" /><div className="hud-corner hud-br" />
                {/* 教师信息 + 评分 */}
                <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
                  <Avatar size={32} icon={<UserOutlined />} style={{ background: "linear-gradient(135deg, #3f7054, #2d5240)", fontSize: 11 }} />
                  <div style={{ marginLeft: 8, flex: 1 }}>
                    <div style={{ color: "#1a3628", fontWeight: 600, fontSize: 13 }}>{teacherProfile.name} <Tag color="purple" style={{ fontSize: 9, lineHeight: "14px", padding: "0 3px" }}>{teacherProfile.title}</Tag></div>
                    <div style={{ color: "#3f7054", fontSize: 10 }}>{teacherProfile.dept}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: "#52c41a", fontSize: 20, fontWeight: 700, lineHeight: 1 }}>{teacherProfile.score}</div>
                    <div style={{ color: "#52c41a", fontSize: 9 }}><RiseOutlined /> {teacherProfile.grade} · AI评分</div>
                  </div>
                </div>
                {/* 教学维度趋势折线图 */}
                <ReactECharts
                  option={{
                    tooltip: { trigger: "axis", backgroundColor: "rgba(255,255,255,0.97)", borderColor: "#b3d9c5", textStyle: { color: "#1a3628", fontSize: 10 } },
                    legend: { data: ["学生参与度", "互动率", "教学多样性", "巡回指导率", "课堂纪律"], textStyle: { color: "#b3d9c5", fontSize: 9 }, top: 0, right: 0, itemWidth: 10, itemHeight: 3 },
                    grid: { left: 28, right: 6, top: 22, bottom: 18 },
                    xAxis: { type: "category", data: ["第3周", "第4周", "第5周", "第6周", "第7周", "本周"], boundaryGap: false, axisLine: { lineStyle: { color: "#b3d9c5" } }, axisTick: { show: false }, axisLabel: { color: "#b3d9c5", fontSize: 9 } },
                    yAxis: { type: "value", min: 0, max: 100, splitNumber: 4, axisLabel: { color: "#b3d9c5", fontSize: 9 }, splitLine: { lineStyle: { color: "#b3d9c5" } }, axisLine: { show: false } },
                    series: [
                      { name: "学生参与度", type: "line", smooth: true, symbol: "circle", symbolSize: 3, data: [82, 85, 84, 87, 88, Math.round((aiReport?.teacher_score?.dimensions?.student_engagement?.value ?? 0.898) * 100)], lineStyle: { color: "#1890ff", width: 1.5 }, itemStyle: { color: "#1890ff" }, areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(63,112,84,0.2)" }, { offset: 1, color: "rgba(63,112,84,0.01)" }] } } },
                      { name: "互动率", type: "line", smooth: true, symbol: "circle", symbolSize: 3, data: [48, 52, 50, 55, 56, Math.round((aiReport?.teacher_score?.dimensions?.interaction_rate?.value ?? 0.583) * 100)], lineStyle: { color: "#52c41a", width: 1.5 }, itemStyle: { color: "#52c41a" } },
                      { name: "教学多样性", type: "line", smooth: true, symbol: "circle", symbolSize: 3, data: [65, 68, 72, 70, 75, Math.round((aiReport?.teacher_score?.dimensions?.teaching_diversity?.value ?? 0.75) * 100)], lineStyle: { color: "#faad14", width: 1.5 }, itemStyle: { color: "#faad14" } },
                      { name: "巡回指导率", type: "line", smooth: true, symbol: "circle", symbolSize: 3, data: [20, 22, 25, 23, 28, Math.round((aiReport?.teacher_score?.dimensions?.guidance_rate?.value ?? 0.25) * 100)], lineStyle: { color: "#722ed1", width: 1.5 }, itemStyle: { color: "#722ed1" } },
                      { name: "课堂纪律", type: "line", smooth: true, symbol: "circle", symbolSize: 3, data: [85, 83, 88, 86, 90, Math.round((aiReport?.teacher_score?.dimensions?.class_discipline?.value ?? 0.9) * 100)], lineStyle: { color: "#13c2c2", width: 1.5, type: "dashed" }, itemStyle: { color: "#13c2c2" } },
                    ],
                  }}
                  style={{ height: 130 }}
                  opts={{ renderer: "svg" }}
                />
                {/* 关键指标 vs 上周 + 标签 */}
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  {[
                    { label: "参与度", now: `${Math.round((aiReport?.teacher_score?.dimensions?.student_engagement?.value ?? 0.898) * 100)}%`, prev: "88%", up: Math.round((aiReport?.teacher_score?.dimensions?.student_engagement?.value ?? 0.898) * 100) >= 88, color: "#1890ff" },
                    { label: "互动率", now: `${Math.round((aiReport?.teacher_score?.dimensions?.interaction_rate?.value ?? 0.583) * 100)}%`, prev: "56%", up: Math.round((aiReport?.teacher_score?.dimensions?.interaction_rate?.value ?? 0.583) * 100) >= 56, color: "#52c41a" },
                    { label: "指导率", now: `${Math.round((aiReport?.teacher_score?.dimensions?.guidance_rate?.value ?? 0.25) * 100)}%`, prev: "22%", up: Math.round((aiReport?.teacher_score?.dimensions?.guidance_rate?.value ?? 0.25) * 100) >= 22, color: "#722ed1" },
                  ].map(m => (
                    <div key={m.label} style={{ flex: 1, padding: "3px 4px", borderRadius: 5, background: `${m.color}12`, border: `1px solid ${m.color}25`, textAlign: "center" }}>
                      <div style={{ color: m.color, fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>{m.now}</div>
                      <div style={{ color: "#b3d9c5", fontSize: 8 }}>{m.label}</div>
                      <div style={{ color: m.up ? "#52c41a" : "#ff4d4f", fontSize: 8 }}>{m.up ? <RiseOutlined /> : null} vs上周{m.prev}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  <Tag color="cyan" style={{ fontSize: 9 }}>{teacherProfile.style}</Tag>
                  <Tag color="blue" style={{ fontSize: 9 }}>{teacherProfile.specialty}</Tag>
                  <Tag color="geekblue" style={{ fontSize: 9 }}>{teacherProfile.teachHours}课时</Tag>
                </div>
              </Card>
            </Col>
            <Col span={12}>
              <Card title={<span style={{ color: "#1a3628", fontWeight: 600 }}><RiseOutlined className="float-icon" style={{ display: "inline-block" }} /> 课堂表现趋势</span>} size="small" className="cyber-panel" style={{ ...glassCard, height: "100%" }} headStyle={headerStyle} bodyStyle={{ padding: "6px 10px" }}>
                <div className="hud-corner hud-tl" /><div className="hud-corner hud-tr" /><div className="hud-corner hud-bl" /><div className="hud-corner hud-br" />
                {/* 趋势折线图 */}
                <ReactECharts
                  option={{
                    tooltip: { trigger: "axis", backgroundColor: "rgba(255,255,255,0.97)", borderColor: "#b3d9c5", textStyle: { color: "#1a3628", fontSize: 11 } },
                    legend: { data: ["学生评分", "教师评分", "综合评分"], textStyle: { color: "#b3d9c5", fontSize: 10 }, top: 0, right: 0, itemWidth: 12, itemHeight: 3 },
                    grid: { left: 30, right: 8, top: 28, bottom: 20 },
                    xAxis: { type: "category", data: ["第3周", "第4周", "第5周", "第6周", "第7周", "本周"], boundaryGap: false, axisLine: { lineStyle: { color: "#b3d9c5" } }, axisTick: { show: false }, axisLabel: { color: "#b3d9c5", fontSize: 9 } },
                    yAxis: { type: "value", min: 50, max: 100, splitNumber: 3, axisLabel: { color: "#b3d9c5", fontSize: 9 }, splitLine: { lineStyle: { color: "#b3d9c5" } }, axisLine: { show: false } },
                    series: [
                      { name: "学生评分", type: "line", smooth: true, symbol: "circle", symbolSize: 4, data: [76, 79, 82, 80, 84, aiReport?.student_score?.final_score ?? 82.5], lineStyle: { color: "#1890ff", width: 2 }, itemStyle: { color: "#1890ff" }, areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(63,112,84,0.25)" }, { offset: 1, color: "rgba(63,112,84,0.02)" }] } } },
                      { name: "教师评分", type: "line", smooth: true, symbol: "circle", symbolSize: 4, data: [72, 75, 74, 78, 76, aiReport?.teacher_score?.final_score ?? 78.6], lineStyle: { color: "#52c41a", width: 2 }, itemStyle: { color: "#52c41a" }, areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(82,196,26,0.20)" }, { offset: 1, color: "rgba(82,196,26,0.02)" }] } } },
                      { name: "综合评分", type: "line", smooth: true, symbol: "circle", symbolSize: 4, data: [74, 77, 78, 79, 80, aiReport?.overall_score ?? 80.6], lineStyle: { color: "#faad14", width: 2, type: "dashed" }, itemStyle: { color: "#faad14" } },
                    ],
                  }}
                  style={{ height: 150 }}
                  opts={{ renderer: "svg" }}
                />
                {/* 关键指标对比 */}
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  {[
                    { label: "正面率", value: `${aiReport?.student_score?.positive_rate ?? 89.8}%`, color: "#52c41a", prev: "87.2%", up: true },
                    { label: "互动次数", value: `${aiReport?.teacher_score?.interaction_count ?? 35}`, color: "#1890ff", prev: "28", up: true },
                    { label: "纪律度", value: `${Math.round((aiReport?.teacher_score?.dimensions?.class_discipline?.value ?? 0.9) * 100)}%`, color: "#13c2c2", prev: "85%", up: true },
                  ].map(m => (
                    <div key={m.label} style={{ flex: 1, padding: "5px 6px", borderRadius: 6, background: `${m.color}12`, border: `1px solid ${m.color}25`, textAlign: "center" }}>
                      <div style={{ color: m.color, fontSize: 15, fontWeight: 700, lineHeight: 1.2 }}>{m.value}</div>
                      <div style={{ color: "#b3d9c5", fontSize: 9, marginTop: 2 }}>{m.label}</div>
                      <div style={{ color: m.up ? "#52c41a" : "#ff4d4f", fontSize: 9, marginTop: 1 }}>{m.up ? <RiseOutlined /> : null} vs上周 {m.prev}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </Col>
          </Row>
        </Col>

        <Col span={6} style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          {/* ===== YOLOv8s 实时检测指标区域 ===== */}
          <Card
            title={<span style={{ color: "#1a3628", fontWeight: 600 }}><AimOutlined className="float-icon" style={{ display: "inline-block" }} /></span>}
            style={{ ...glassCard, marginBottom: 8, flex: "0 0 auto" }}
            headStyle={headerStyle}
            bodyStyle={{ padding: "10px 12px" }}
            className="cyber-panel"
          >
            <div className="hud-corner hud-tl" /><div className="hud-corner hud-tr" /><div className="hud-corner hud-bl" /><div className="hud-corner hud-br" />

            {/* 三个核心指标卡片 */}
            <Row gutter={8} style={{ marginBottom: 8 }}>
              {/* 到课率 */}
              <Col span={8}>
                <div style={{
                  padding: "10px 6px",
                  borderRadius: 8,
                  background: "linear-gradient(135deg, rgba(82,196,26,0.12) 0%, rgba(82,196,26,0.06) 100%)",
                  border: "1px solid rgba(82,196,26,0.25)",
                  textAlign: "center",
                  position: "relative",
                  overflow: "hidden"
                }}>
                  <div style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: "linear-gradient(90deg, #52c41a, #13c2c2)"
                  }} />
                  <SolutionOutlined style={{ color: "#52c41a", fontSize: 18, marginBottom: 4 }} />
                  <div style={{ color: "#52c41a", fontSize: 22, fontWeight: 700, lineHeight: 1.2, fontFamily: "'Orbitron', 'Courier New', monospace" }}>
                    <AnimatedNumber value={realtimeMetrics.attendanceRate} color="#52c41a" decimals={1} suffix="%" />
                  </div>
                  <div style={{ color: "#3f7054", fontSize: 10, marginTop: 2 }}>到课率</div>
                  <div style={{ color: "#b3d9c5", fontSize: 9, marginTop: 2 }}>
                    {realtimeMetrics.detectedStudents}/{realtimeMetrics.totalStudents}人
                  </div>
                  {/* 状态指示 */}
                  <Tag
                    color={realtimeMetrics.attendanceRate >= 95 ? "green" : realtimeMetrics.attendanceRate >= 85 ? "orange" : "red"}
                    style={{ fontSize: 8, padding: "0 4px", lineHeight: "14px", marginTop: 4 }}
                  >
                    {realtimeMetrics.attendanceRate >= 95 ? "正常" : realtimeMetrics.attendanceRate >= 85 ? "注意" : "预警"}
                  </Tag>
                </div>
              </Col>

              {/* 前排就坐率 */}
              <Col span={8}>
                <div style={{
                  padding: "10px 6px",
                  borderRadius: 8,
                  background: "linear-gradient(135deg, rgba(24,144,255,0.12) 0%, rgba(24,144,255,0.06) 100%)",
                  border: "1px solid rgba(24,144,255,0.25)",
                  textAlign: "center",
                  position: "relative",
                  overflow: "hidden"
                }}>
                  <div style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: "linear-gradient(90deg, #1890ff, #722ed1)"
                  }} />
                  <UserOutlined style={{ color: "#1890ff", fontSize: 18, marginBottom: 4 }} />
                  <div style={{ color: "#1890ff", fontSize: 22, fontWeight: 700, lineHeight: 1.2, fontFamily: "'Orbitron', 'Courier New', monospace" }}>
                    <AnimatedNumber value={realtimeMetrics.frontSeatRate} color="#1890ff" decimals={1} suffix="%" />
                  </div>
                  <div style={{ color: "#3f7054", fontSize: 10, marginTop: 2 }}>前排就坐率</div>
                  <div style={{ color: "#b3d9c5", fontSize: 9, marginTop: 2 }}>
                    {realtimeMetrics.frontSeatStudents}人前排
                  </div>
                  {/* 进度条 */}
                  <Progress
                    percent={realtimeMetrics.frontSeatRate}
                    size="small"
                    showInfo={false}
                    strokeColor="#1890ff"
                    trailColor="rgba(24,144,255,0.15)"
                    style={{ marginTop: 6 }}
                  />
                </div>
              </Col>

              {/* 抬头率 */}
              <Col span={8}>
                <div style={{
                  padding: "10px 6px",
                  borderRadius: 8,
                  background: "linear-gradient(135deg, rgba(250,173,20,0.12) 0%, rgba(250,173,20,0.06) 100%)",
                  border: "1px solid rgba(250,173,20,0.25)",
                  textAlign: "center",
                  position: "relative",
                  overflow: "hidden"
                }}>
                  <div style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: "linear-gradient(90deg, #faad14, #eb2f96)"
                  }} />
                  <EyeOutlined style={{ color: "#faad14", fontSize: 18, marginBottom: 4 }} />
                  <div style={{ color: "#faad14", fontSize: 22, fontWeight: 700, lineHeight: 1.2, fontFamily: "'Orbitron', 'Courier New', monospace" }}>
                    <AnimatedNumber value={realtimeMetrics.headUpRate} color="#faad14" decimals={1} suffix="%" />
                  </div>
                  <div style={{ color: "#3f7054", fontSize: 10, marginTop: 2 }}>抬头率</div>
                  <div style={{ color: "#b3d9c5", fontSize: 9, marginTop: 2 }}>
                    低头 {realtimeMetrics.headDownCount}人
                  </div>
                  {/* 状态指示 */}
                  <Tag
                    color={realtimeMetrics.headUpRate >= 90 ? "green" : realtimeMetrics.headUpRate >= 80 ? "orange" : "red"}
                    style={{ fontSize: 8, padding: "0 4px", lineHeight: "14px", marginTop: 4 }}
                  >
                    {realtimeMetrics.headUpRate >= 90 ? "优秀" : realtimeMetrics.headUpRate >= 80 ? "良好" : "需关注"}
                  </Tag>
                </div>
              </Col>
            </Row>

            {/* 检测详情栏 */}
            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "6px 8px",
              background: "#f2f7f3",
              borderRadius: 6,
              border: "1px solid #b3d9c5"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Tag color="cyan" style={{ fontSize: 9 }}><TeamOutlined /> 学生检测</Tag>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#52c41a", boxShadow: "0 0 6px #52c41a", animation: "pulse 1s infinite" }} />
                <span style={{ color: "#b3d9c5", fontSize: 9 }}>每3秒更新</span>
              </div>
            </div>
          </Card>

          <Card title={<span style={{ color: "#1a3628", fontWeight: 600 }}><DashboardOutlined className="float-icon" style={{ display: "inline-block" }} /> AI课堂行为分析 <Tag color="green" style={{ fontSize: 10, marginLeft: 4 }}>14类</Tag><Tag color={apiConnected ? "cyan" : "default"} style={{ fontSize: 10 }}>{apiConnected ? "在线" : "模拟"}</Tag></span>} style={{ ...glassCard, marginBottom: 8, flex: 1, overflow: "hidden" }} headStyle={headerStyle} bodyStyle={{ padding: "8px 10px", height: "calc(100% - 46px)", overflow: "auto", display: "flex", flexDirection: "column", gap: 6 }} className="cyber-panel">
            <div className="hud-corner hud-tl" /><div className="hud-corner hud-tr" /><div className="hud-corner hud-bl" /><div className="hud-corner hud-br" />

            {/* 当前帧行为标签 + 情感倾向 */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Tag color="green" style={{ fontSize: 10 }}>当前帧：举手×2 阅读×5 低头×1</Tag>
              <Tag color={voiceEmotion.primary === 'joyful' ? 'green' : voiceEmotion.primary === 'serious' ? 'blue' : 'orange'} style={{ fontSize: 10 }}>
                <SmileOutlined /> 情感：{voiceEmotion.primary === 'joyful' ? '高兴' : voiceEmotion.primary === 'serious' ? '专注' : '中性'}
              </Tag>
            </div>

            {/* 综合评分卡片 */}
            <div style={{ display: "flex", gap: 6 }}>
              {[
                { label: "学生评分", value: aiReport?.student_score?.final_score ?? 82.5, grade: aiReport?.student_score?.grade ?? "良好", color: "#1890ff" },
                { label: "教师评分", value: aiReport?.teacher_score?.final_score ?? 78.6, grade: aiReport?.teacher_score?.grade ?? "一般", color: "#52c41a" },
                { label: "综合评分", value: aiReport?.overall_score ?? 80.6, grade: aiReport?.overall_grade ?? "良好", color: "#faad14" },
              ].map(item => (
                <div key={item.label} style={{ flex: 1, padding: "8px 6px", borderRadius: 8, background: `${item.color}10`, border: `1px solid ${item.color}30`, textAlign: "center" }}>
                  <div style={{ color: item.color, fontSize: 20, fontWeight: 700, lineHeight: 1.2,  }}>
                    <AnimatedNumber value={item.value} color={item.color} decimals={1} />
                  </div>
                  <div style={{ color: "#3f7054", fontSize: 10, marginTop: 2 }}>{item.label}</div>
                  <Tag color={item.value >= 80 ? "green" : item.value >= 60 ? "orange" : "red"} style={{ fontSize: 9, marginTop: 3, padding: "0 4px", lineHeight: "16px" }}>{item.grade}</Tag>
                </div>
              ))}
            </div>

            {/* 分隔线 */}
            <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #b3d9c5, transparent)" }} />

            {/* 情感识别 - 情绪分布 */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <SmileOutlined style={{ color: "#52c41a", fontSize: 12 }} />
                <span style={{ color: "#3f7054", fontSize: 11, fontWeight: 600 }}>情感识别 · 情绪分布</span>
              </div>
              {[
                { key: 'joyful', label: '高兴', color: '#52c41a', icon: <SmileOutlined /> },
                { key: 'serious', label: '专注', color: '#3f7054', icon: <ThunderboltOutlined /> },
                { key: 'neutral', label: '中性', color: '#8c8c8c', icon: <MehOutlined /> },
                { key: 'sad', label: '疲倦', color: '#faad14', icon: <FrownOutlined /> },
                { key: 'angry', label: '困惑', color: '#ff4d4f', icon: <FrownOutlined /> },
              ].map(item => {
                const pct = voiceEmotion.percentages[item.key] || 0;
                return (
                  <div key={item.key} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>
                    <span style={{ color: item.color, fontSize: 10, width: 16, textAlign: "center", flexShrink: 0 }}>{item.icon}</span>
                    <span style={{ color: "#3f7054", fontSize: 10, width: 28, textAlign: "right", flexShrink: 0 }}>{item.label}</span>
                    <div style={{ flex: 1, height: 8, background: "#f2f7f3", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${item.color}60, ${item.color})`, borderRadius: 3, transition: "width 0.8s ease" }} />
                    </div>
                    <span style={{ color: item.color, fontSize: 10, fontWeight: 600, width: 30, textAlign: "right", flexShrink: 0 }}>{pct}%</span>
                  </div>
                );
              })}
              <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
                <Tag color="blue" style={{ fontSize: 9 }}>思政 {voiceEmotion.ideologicalScore}分</Tag>
                {voiceEmotion.sensitiveCount > 0
                  ? <Tag color="red" style={{ fontSize: 9 }}><WarningOutlined /> 敏感词 {voiceEmotion.sensitiveCount}处</Tag>
                  : <Tag color="cyan" style={{ fontSize: 9 }}><CheckCircleOutlined /> 无敏感词</Tag>
                }
              </div>
            </div>

            {/* 分隔线 */}
            <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #b3d9c5, transparent)" }} />

            {/* ===== 语音检测模块 - 思政元素 + 不当言论 ===== */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <SoundOutlined style={{ color: "#1890ff", fontSize: 12 }} />
                <span style={{ color: "#3f7054", fontSize: 11, fontWeight: 600 }}>语音检测分析</span>
                <Tag color="blue" style={{ fontSize: 9, padding: "0 4px", lineHeight: "16px" }}>ASR</Tag>
                <Tag color={voiceDetection.inappropriateSpeech.totalCount === 0 ? "green" : "orange"} style={{ fontSize: 9, padding: "0 4px", lineHeight: "16px" }}>
                  {voiceDetection.inappropriateSpeech.totalCount === 0 ? "言论合规" : `异常 ${voiceDetection.inappropriateSpeech.totalCount}处`}
                </Tag>
              </div>

              {/* 思政元素检测 */}
              <div style={{ marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
                  <SafetyCertificateOutlined style={{ color: "#722ed1", fontSize: 10 }} />
                  <span style={{ color: "#722ed1", fontSize: 10, fontWeight: 600 }}>思政元素检测</span>
                  <Tag color="purple" style={{ fontSize: 8, padding: "0 3px", lineHeight: "14px" }}>思政 {voiceEmotion.ideologicalScore}分</Tag>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                  {voiceDetection.ideologicalElements.map((elem, idx) => {
                    const elemColor = elem.score >= 90 ? '#52c41a' : elem.score >= 80 ? '#1890ff' : '#faad14';
                    return (
                      <div key={idx} style={{ padding: '4px 6px', background: '#f9f5ff', borderRadius: 4, border: `1px solid ${elemColor}30` }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                          <span style={{ color: "#722ed1", fontSize: 9, fontWeight: 500 }}>{elem.type}</span>
                          <span style={{ color: elemColor, fontSize: 11, fontWeight: 700 }}>{elem.score}%</span>
                        </div>
                        <div style={{ height: 3, background: "#f0f0f0", borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ width: `${elem.score}%`, height: "100%", background: elemColor, borderRadius: 2, transition: "width 0.5s" }} />
                        </div>
                        <div style={{ color: "#8c8c8c", fontSize: 8, marginTop: 2 }}>
                          {elem.keywords.slice(0, 2).join('、')}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 思政关键词标签 */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 6 }}>
                {voiceDetection.ideologicalElements.flatMap(e => e.keywords.slice(0, 2)).slice(0, 8).map((kw, idx) => (
                  <Tag key={idx} color="purple" style={{ fontSize: 8, padding: "0 4px", lineHeight: "16px", margin: 0 }}>{kw}</Tag>
                ))}
              </div>

              {/* 不当言论检测 */}
              <div style={{ marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
                  <WarningOutlined style={{ color: voiceDetection.inappropriateSpeech.totalCount > 0 ? "#ff4d4f" : "#52c41a", fontSize: 10 }} />
                  <span style={{ color: voiceDetection.inappropriateSpeech.totalCount > 0 ? "#ff4d4f" : "#3f7054", fontSize: 10, fontWeight: 600 }}>
                    不当言论检测
                  </span>
                  {voiceDetection.inappropriateSpeech.totalCount > 0 ? (
                    <Tag color="red" style={{ fontSize: 8, padding: "0 3px", lineHeight: "14px", animation: "pulse 1.5s infinite" }}>
                      <ExclamationCircleOutlined /> {voiceDetection.inappropriateSpeech.totalCount}处异常
                    </Tag>
                  ) : (
                    <Tag color="green" style={{ fontSize: 8, padding: "0 3px", lineHeight: "14px" }}><CheckCircleOutlined /> 未检测到</Tag>
                  )}
                </div>
                {/* 不当言论分类统计 */}
                <div style={{ display: "flex", gap: 4, marginBottom: 3 }}>
                  {[
                    { label: '闲聊', key: 'gossip', icon: '💬', color: '#faad14', count: voiceDetection.inappropriateSpeech.categories.gossip },
                    { label: '偏离', key: 'offTopic', icon: '📌', color: '#1890ff', count: voiceDetection.inappropriateSpeech.categories.offTopic },
                    { label: '语气', key: 'rude', icon: '😤', color: '#ff4d4f', count: voiceDetection.inappropriateSpeech.categories.rude },
                    { label: '消极', key: 'negative', icon: '😔', color: '#722ed1', count: voiceDetection.inappropriateSpeech.categories.negative },
                  ].map(item => (
                    <div key={item.key} style={{ flex: 1, padding: '3px 4px', background: `${item.color}12`, borderRadius: 4, textAlign: 'center', border: `1px solid ${item.color}25` }}>
                      <div style={{ color: item.color, fontSize: 10 }}>{item.icon}</div>
                      <div style={{ color: item.color, fontSize: 10, fontWeight: 600 }}>{item.count}</div>
                      <div style={{ color: "#8c8c8c", fontSize: 8 }}>{item.label}</div>
                    </div>
                  ))}
                </div>
                {/* 不当言论详情列表 */}
                {voiceDetection.inappropriateSpeech.details.length > 0 && (
                  <div style={{ maxHeight: 60, overflow: "auto", padding: "2px 4px", background: "#fff7e6", borderRadius: 4, border: "1px solid #ffd591" }}>
                    {voiceDetection.inappropriateSpeech.details.map((item, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2, fontSize: 9 }}>
                        <WarningOutlined style={{ color: item.severity === 'medium' ? '#ff4d4f' : '#faad14', fontSize: 9 }} />
                        <span style={{ color: "#8c8c8c", fontSize: 8 }}>[{item.speaker}]</span>
                        <span style={{ color: "#1a3628", flex: 1 }}>{item.content}</span>
                        <span style={{ color: "#b3d9c5", fontSize: 8 }}>{item.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 分隔线 */}
            <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #b3d9c5, transparent)" }} />

            {/* 五维度分析 - 课堂质量综合评估 */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <RadarChartOutlined style={{ color: "#3f7054", fontSize: 12 }} />
                <span style={{ color: "#3f7054", fontSize: 11, fontWeight: 600 }}>五维度课堂分析</span>
              </div>
              {(() => {
                const dimensions = [
                  { key: 'teaching_diversity', name: '教学多样性', icon: '🎯', color: '#722ed1', value: aiReport?.teacher_score?.dimensions?.teaching_diversity?.value ?? 0.85 },
                  { key: 'interaction_rate', name: '师生互动积极性', icon: '🤝', color: '#1890ff', value: aiReport?.teacher_score?.dimensions?.interaction_rate?.value ?? 0.75 },
                  { key: 'guidance_rate', name: '关注个别学生', icon: '👁️', color: '#52c41a', value: aiReport?.teacher_score?.dimensions?.guidance_rate?.value ?? 0.65 },
                  { key: 'student_engagement', name: '学生反应热度', icon: '🔥', color: '#faad14', value: aiReport?.teacher_score?.dimensions?.student_engagement?.value ?? 0.88 },
                  { key: 'class_discipline', name: '课堂安静程度', icon: '🔇', color: '#13c2c2', value: aiReport?.teacher_score?.dimensions?.class_discipline?.value ?? 0.90 },
                ];
                const maxVal = 1;
                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {dimensions.map((dim) => {
                      const pct = Math.round(dim.value * 100);
                      const statusColor = pct >= 80 ? '#52c41a' : pct >= 60 ? '#faad14' : '#ff4d4f';
                      return (
                        <div key={dim.key} style={{ padding: '6px 8px', background: '#f2f7f3', borderRadius: 6, border: `1px solid ${dim.color}30` }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <span style={{ fontSize: 12 }}>{dim.icon}</span>
                              <span style={{ color: "#1a3628", fontSize: 10, fontWeight: 600 }}>{dim.name}</span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <span style={{ color: statusColor, fontSize: 14, fontWeight: 700 }}>{pct}</span>
                              <span style={{ color: "#b3d9c5", fontSize: 9 }}>%</span>
                              <Tag color={pct >= 80 ? "green" : pct >= 60 ? "orange" : "red"} style={{ fontSize: 8, padding: "0 3px", lineHeight: "14px" }}>
                                {pct >= 80 ? "优秀" : pct >= 60 ? "良好" : "待提升"}
                              </Tag>
                            </div>
                          </div>
                          <div style={{ height: 6, background: "#e8f5e9", borderRadius: 3, overflow: "hidden" }}>
                            <div style={{ 
                              width: `${pct}%`, 
                              height: "100%", 
                              background: `linear-gradient(90deg, ${dim.color}80, ${dim.color})`, 
                              borderRadius: 3, 
                              transition: "width 0.8s ease",
                              boxShadow: `0 0 8px ${dim.color}60`
                            }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
              {/* 综合雷达图 */}
              <div style={{ marginTop: 8, display: "flex", justifyContent: "center" }}>
                <ReactECharts
                  option={{
                    tooltip: { trigger: "item", backgroundColor: "rgba(255,255,255,0.97)", borderColor: "#b3d9c5", textStyle: { color: "#1a3628", fontSize: 10 } },
                    radar: {
                      indicator: [
                        { name: "教学多样性", max: 100 },
                        { name: "师生互动", max: 100 },
                        { name: "关注个别", max: 100 },
                        { name: "学生热度", max: 100 },
                        { name: "课堂安静", max: 100 },
                      ],
                      radius: "55%",
                      center: ["50%", "50%"],
                      axisName: { color: "#3f7054", fontSize: 9 },
                      splitArea: { areaStyle: { color: ["rgba(63,112,84,0.05)", "rgba(63,112,84,0.1)"] } },
                      splitLine: { lineStyle: { color: "#b3d9c5" } },
                      axisLine: { lineStyle: { color: "#b3d9c5" } },
                    },
                    series: [{
                      type: "radar",
                      data: [{
                        value: [
                          Math.round((aiReport?.teacher_score?.dimensions?.teaching_diversity?.value ?? 0.85) * 100),
                          Math.round((aiReport?.teacher_score?.dimensions?.interaction_rate?.value ?? 0.75) * 100),
                          Math.round((aiReport?.teacher_score?.dimensions?.guidance_rate?.value ?? 0.65) * 100),
                          Math.round((aiReport?.teacher_score?.dimensions?.student_engagement?.value ?? 0.88) * 100),
                          Math.round((aiReport?.teacher_score?.dimensions?.class_discipline?.value ?? 0.90) * 100),
                        ],
                        name: "五维度得分",
                        areaStyle: { color: "rgba(63,112,84,0.3)" },
                        lineStyle: { color: "#3f7054", width: 2 },
                        itemStyle: { color: "#3f7054" },
                      }],
                    }],
                  }}
                  style={{ width: 160, height: 120 }}
                  opts={{ renderer: "svg" }}
                />
              </div>
            </div>

            {/* 综合评估与教学建议 */}
            <div style={{ height: 1, background: "linear-gradient(90deg, transparent, #b3d9c5, transparent)" }} />
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <BulbOutlined style={{ color: "#3f7054", fontSize: 12 }} />
                <span style={{ color: "#3f7054", fontSize: 11, fontWeight: 600 }}>综合评估与教学建议</span>
              </div>
              <div style={{ padding: "6px 8px", background: "#f2f7f3", borderRadius: 6, border: "1px solid #b3d9c5", marginBottom: 4 }}>
                <div style={{ color: "#1a3628", fontSize: 10, lineHeight: 1.6 }}>
                  学生整体专注度较高（{aiReport?.student_score?.positive_rate ?? 89.8}%正面行为），课堂互动活跃，情感倾向以{voiceEmotion.primary === 'joyful' ? '高兴' : voiceEmotion.primary === 'serious' ? '专注' : '中性'}为主。
                  {voiceEmotion.sensitiveCount > 0 ? <span style={{ color: "#ff4d4f" }}> ⚠️ 检测到{voiceEmotion.sensitiveCount}处敏感词，请注意审查。</span> : ' 未检测到敏感词，语音内容合规。'}
                  建议增加互动环节，关注后排学生参与度。
                </div>
              </div>
              {(aiReport?.suggestions?.length ?? 0) > 0 && aiReport?.suggestions?.slice(0, 3).map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 4, alignItems: "flex-start", marginBottom: 3, padding: "3px 6px", background: "#fffbe6", borderRadius: 4, borderLeft: "2px solid #faad14" }}>
                  <span style={{ color: "#faad14", fontSize: 9, flexShrink: 0 }}>💡</span>
                  <span style={{ color: "#1a3628", fontSize: 10, lineHeight: 1.4 }}>{s}</span>
                </div>
              ))}
              <div style={{ marginTop: 4, textAlign: "right" }}>
                <Button type="link" size="small" style={{ fontSize: 10, color: "#3f7054", padding: 0 }} onClick={() => navigate('/voice-emotion')}>
                  <EyeOutlined /> 详细分析 →
                </Button>
              </div>
            </div>
          </Card>

        </Col>
      </Row>

      <div className="alert-bar" style={{ flexShrink: 0, background: "#ffffff", borderTop: "2px solid #ff4d4f", borderRadius: "8px 8px 0 0", padding: "0", zIndex: 100, boxShadow: "0 -2px 8px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", alignItems: "stretch", height: 44 }}>
          {/* 左侧标签 */}
          <div style={{ display: "flex", alignItems: "center", padding: "0 16px", background: "#fff1f0", borderRight: "1px solid #ffccc7", flexShrink: 0, gap: 8 }}>
            <SoundOutlined style={{ color: "#ff4d4f", fontSize: 18, animation: "pulse 1s infinite" }} />
            <span style={{ color: "#ff4d4f", fontWeight: 700, fontSize: 14, letterSpacing: 2 }}>系统预警</span>
          </div>
          {/* 中间滚动区 */}
          <div style={{ flex: 1, overflow: "hidden", display: "flex", alignItems: "center", position: "relative" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 30, background: "linear-gradient(90deg, rgba(255,255,255,0.98), transparent)", zIndex: 2 }} />
            <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 30, background: "linear-gradient(270deg, rgba(255,255,255,0.98), transparent)", zIndex: 2 }} />
            <div key={alertIndex} className="alert-item-active" style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 20px", width: "100%" }}>
              {(() => {
                const alert = alertMessages[alertIndex];
                const levelColor = alert.level === "high" ? "#ff4d4f" : alert.level === "medium" ? "#faad14" : "#52c41a";
                const levelBg = alert.level === "high" ? "rgba(255,77,79,0.15)" : alert.level === "medium" ? "rgba(250,173,20,0.15)" : "rgba(82,196,26,0.15)";
                return (
                  <>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: levelColor, boxShadow: `0 0 10px ${levelColor}`, flexShrink: 0, animation: "pulse 1.5s infinite" }} />
                    <Tag color={alert.level === "high" ? "red" : alert.level === "medium" ? "orange" : "green"} icon={alert.icon} style={{ margin: 0, fontWeight: 600, boxShadow: `0 0 8px ${levelColor}40` }}>
                      {alert.level === "high" ? "紧急" : alert.level === "medium" ? "提醒" : "通知"}
                    </Tag>
                    <span style={{ color: "#1a3628", fontSize: 14, fontWeight: 500, flex: 1 }}>{alert.content}</span>
                    <span style={{ color: "#b3d9c5", fontSize: 12, flexShrink: 0, padding: "2px 8px", background: "rgba(255,255,255,0.05)", borderRadius: 4 }}><ClockCircleOutlined style={{ marginRight: 4 }} />{alert.time}</span>
                  </>
                );
              })()}
            </div>
          </div>
          {/* 右侧进度指示器 */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 16px", borderLeft: "1px solid rgba(255,255,255,0.1)", flexShrink: 0 }}>
            {alertMessages.map((a, idx) => {
              const c = a.level === "high" ? "#ff4d4f" : a.level === "medium" ? "#faad14" : "#52c41a";
              return <span key={idx} style={{ width: idx === alertIndex ? 16 : 6, height: 6, borderRadius: 3, background: idx === alertIndex ? c : "#b3d9c5", transition: "all 0.4s ease", boxShadow: idx === alertIndex ? "0 0 4px " + c : "none" }} />;
            })}
            <span style={{ color: "#b3d9c5", fontSize: 11, marginLeft: 6 }}>{alertIndex + 1}/{alertMessages.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BigScreen;

