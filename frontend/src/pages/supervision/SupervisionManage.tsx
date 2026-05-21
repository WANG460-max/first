import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Card, Row, Col, Button, Tag, Table, Modal, Select, DatePicker, message,
  Statistic, Progress, Space, Popconfirm, Descriptions, Radio, Divider, Empty, Spin
} from 'antd';
import {
  FileTextOutlined, TrophyOutlined, WarningOutlined, EditOutlined,
  HistoryOutlined, EyeOutlined, DeleteOutlined, BarChartOutlined,
  PieChartOutlined, DownloadOutlined, CloseCircleOutlined,
  CheckCircleOutlined, RiseOutlined,
  FilePdfOutlined, FileWordOutlined, SettingOutlined, ReloadOutlined,
} from '@ant-design/icons';
import {
  getAllClassRooms, getCollegeSummaries, getSchoolSummary,
  getExcellentCases, getProblemCases, getScoreTrend,
  getBehaviorDistribution, getAvgScore, getGrade,
  generateBriefContent, loadBriefHistory, saveBriefToHistory,
  deleteBriefFromHistory, initDemoBriefs,
  DIMENSION_LABELS, COLLEGE_LIST, TIME_RANGES,
  ClassRoomData, CollegeSummary, BriefRecord, BriefGenerateConfig,
} from '../../services/sevenSourceData';

const { RangePicker } = DatePicker;

// ============================================================
// 主组件
// ============================================================

const SupervisionManage: React.FC = () => {
  // 时间范围
  const [timeRange, setTimeRange] = useState<string>('week');
  // 数据状态
  const [classrooms, setClassrooms] = useState<ClassRoomData[]>([]);
  const [loading, setLoading] = useState(false);

  // 简报配置面板
  const [configVisible, setConfigVisible] = useState(false);
  const [briefScope, setBriefScope] = useState<'college' | 'school'>('school');
  const [briefCollege, setBriefCollege] = useState<string>(COLLEGE_LIST[0]);
  const [briefTimeMode, setBriefTimeMode] = useState<'day' | 'week' | 'month'>('week');
  const [briefDateRange, setBriefDateRange] = useState<[string, string] | null>(null);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'word'>('pdf');

  // 简报预览
  const [briefVisible, setBriefVisible] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [generating, setGenerating] = useState(false);

  // 历史简报
  const [briefHistory, setBriefHistory] = useState<BriefRecord[]>([]);
  const [historyViewVisible, setHistoryViewVisible] = useState(false);
  const [viewingBrief, setViewingBrief] = useState<BriefRecord | null>(null);

  // 学院排行详情
  const [collegeDetailVisible, setCollegeDetailVisible] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState<CollegeSummary | null>(null);

  // 图表 refs —— 用于导出时截图
  const trendChartRef = useRef<any>(null);
  const collegeBarRef = useRef<any>(null);
  const radarChartRef = useRef<any>(null);
  // 存储导出的图表图片
  const [chartImages, setChartImages] = useState<{ trend?: string; collegeBar?: string; radar?: string }>({});

  // 截取图表为 base64 图片
  const captureChartImages = useCallback((): Promise<{ trend?: string; collegeBar?: string; radar?: string }> => {
    return new Promise((resolve) => {
      const images: { trend?: string; collegeBar?: string; radar?: string } = {};
      try {
        const trendInst = trendChartRef.current?.getEchartsInstance?.();
        if (trendInst) images.trend = trendInst.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' });
      } catch (e) { /* ignore */ }
      try {
        const barInst = collegeBarRef.current?.getEchartsInstance?.();
        if (barInst) images.collegeBar = barInst.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' });
      } catch (e) { /* ignore */ }
      try {
        const radarInst = radarChartRef.current?.getEchartsInstance?.();
        if (radarInst) images.radar = radarInst.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' });
      } catch (e) { /* ignore */ }
      resolve(images);
    });
  }, []);

  // 初始化数据
  useEffect(() => {
    initDemoBriefs();
    setBriefHistory(loadBriefHistory());
  }, []);

  const loadClassroomData = useCallback(() => {
    setLoading(true);
    // 模拟异步加载
    setTimeout(() => {
      const weekOffset = timeRange === 'today' ? 0 : timeRange === 'week' ? 0 : timeRange === 'month' ? 2 : 4;
      setClassrooms(getAllClassRooms(weekOffset));
      setLoading(false);
    }, 300);
  }, [timeRange]);

  useEffect(() => {
    loadClassroomData();
  }, [loadClassroomData]);

  // 派生数据
  const collegeSummaries = useMemo(() => getCollegeSummaries(classrooms), [classrooms]);
  const schoolSummary = useMemo(() => getSchoolSummary(collegeSummaries), [collegeSummaries]);
  const excellentCases = useMemo(() => getExcellentCases(classrooms, 3), [classrooms]);
  const problemCases = useMemo(() => getProblemCases(classrooms, 3), [classrooms]);
  const rankedColleges = useMemo(() =>
    [...collegeSummaries].sort((a, b) => b.avgScore - a.avgScore),
    [collegeSummaries]
  );

  // 全校平均行为分布
  const behaviorDist = useMemo(() => getBehaviorDistribution(classrooms), [classrooms]);

  // 全校思政达标率 & 师德合规率
  const ideologicalRate = useMemo(() =>
    classrooms.length > 0 ? +(classrooms.reduce((s, c) => s + c.ideologicalRate, 0) / classrooms.length).toFixed(1) : 0,
    [classrooms]
  );
  const ethicsRate = useMemo(() =>
    classrooms.length > 0 ? +(classrooms.reduce((s, c) => s + c.ethicsRate, 0) / classrooms.length).toFixed(1) : 0,
    [classrooms]
  );

  // 趋势图数据
  const trendDays = timeRange === 'today' ? 7 : timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 120;
  const trendData = useMemo(() => getScoreTrend(trendDays), [trendDays]);

  // 获取时间范围显示文本
  const getTimeLabel = () => {
    const t = TIME_RANGES.find(t => t.key === timeRange);
    return t ? t.label : '本周';
  };

  // 获取简报日期范围显示
  const getBriefDateLabel = (): string => {
    if (briefDateRange) return `${briefDateRange[0]} ~ ${briefDateRange[1]}`;
    const now = new Date();
    if (briefTimeMode === 'day') return `${now.getMonth() + 1}月${now.getDate()}日`;
    if (briefTimeMode === 'week') {
      const d = new Date(now);
      d.setDate(d.getDate() - d.getDay() + 1);
      const end = new Date(d);
      end.setDate(end.getDate() + 6);
      return `${d.getMonth() + 1}月${d.getDate()}日-${end.getMonth() + 1}月${end.getDate()}日`;
    }
    return `${now.getMonth() + 1}月`;
  };

  // 生成简报
  const handleGenerate = async () => {
    setGenerating(true);
    // 先截取当前图表
    const images = await captureChartImages();
    setChartImages(images);
    setTimeout(() => {
      const config: BriefGenerateConfig = {
        scope: briefScope,
        collegeName: briefScope === 'college' ? briefCollege : undefined,
        timeMode: briefTimeMode,
        dateRange: getBriefDateLabel(),
        exportFormat,
      };
      const content = generateBriefContent(config, classrooms);
      setGeneratedContent(content);
      setGenerating(false);
      setConfigVisible(false);
      setBriefVisible(true);
      message.success('简报生成成功');
    }, 500);
  };

  // 保存简报
  const handleSaveBrief = () => {
    const record: BriefRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString().slice(0, 10),
      title: `${briefScope === 'school' ? '全校' : briefCollege}${getBriefDateLabel()}督导简报`,
      scope: briefScope,
      collegeName: briefScope === 'college' ? briefCollege : undefined,
      timeRange: getBriefDateLabel(),
      content: generatedContent,
    };
    saveBriefToHistory(record);
    setBriefHistory(loadBriefHistory());
    setBriefVisible(false);
    message.success('简报已保存到历史记录');
  };

  // 将简报 Markdown 转为格式化 HTML（含图表图片）
  const buildBriefHTML = (content: string, images?: { trend?: string; collegeBar?: string; radar?: string }): string => {
    let html = content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // 处理图表占位符
    if (images) {
      let chartHTML = '<div style="text-align:center;margin:20px 0;">';
      if (images.trend) {
        chartHTML += `<div style="margin-bottom:24px;"><h3 style="font-size:15px;color:#333;margin-bottom:8px;">图表1：七源评分趋势折线图</h3><img src="${images.trend}" style="max-width:100%;border:1px solid #eee;border-radius:4px;" /></div>`;
      }
      if (images.collegeBar) {
        chartHTML += `<div style="margin-bottom:24px;"><h3 style="font-size:15px;color:#333;margin-bottom:8px;">图表2：学院综合评分对比柱状图</h3><img src="${images.collegeBar}" style="max-width:100%;border:1px solid #eee;border-radius:4px;" /></div>`;
      }
      if (images.radar) {
        chartHTML += `<div style="margin-bottom:24px;"><h3 style="font-size:15px;color:#333;margin-bottom:8px;">图表3：优秀与问题班级七维雷达对比图</h3><img src="${images.radar}" style="max-width:100%;border:1px solid #eee;border-radius:4px;" /></div>`;
      }
      chartHTML += '</div>';
      html = html.replace('&lt;!-- CHART_PLACEHOLDER --&gt;', chartHTML);
    }

    // Markdown → HTML
    html = html
      .replace(/^### (.+)$/gm, '<h3 style="font-size:15px;margin-top:16px;">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 style="font-size:17px;border-left:4px solid #3f7054;padding-left:10px;margin-top:20px;">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 style="text-align:center;font-size:20px;border-bottom:2px solid #3f7054;padding-bottom:8px;">$1</h1>')
      .replace(/^#### (.+)$/gm, '<h4 style="font-size:14px;text-align:center;color:#555;">$1</h4>')
      .replace(/^---$/gm, '<hr style="border:none;border-top:1px dashed #ccc;margin:16px 0;" />')
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');

    return `<p>${html}</p>`;
  };

  // 导出 PDF（浏览器打印）
  const handleExportPDF = async () => {
    // 确保有最新的图表图片
    const images = chartImages.trend ? chartImages : await captureChartImages();
    const bodyHTML = buildBriefHTML(generatedContent, images);

    const printWindow = window.open('', '_blank');
    if (!printWindow) { message.error('请允许弹出窗口'); return; }
    printWindow.document.write(`
      <html><head><meta charset="utf-8"><title>督导简报</title>
      <style>
        @page { size: A4; margin: 2cm; }
        body { font-family: 'SimSun', 'Microsoft YaHei', 'PingFang SC', serif; padding: 20px; line-height: 2; color: #333; font-size: 13px; }
        h1 { text-align: center; font-size: 20px; border-bottom: 2px solid #3f7054; padding-bottom: 10px; margin-bottom: 6px; }
        h2 { font-size: 16px; margin-top: 22px; border-left: 4px solid #3f7054; padding-left: 10px; }
        h3 { font-size: 14px; margin-top: 14px; }
        h4 { font-size: 13px; text-align: center; color: #555; margin: 2px 0; }
        p { margin: 4px 0; }
        li { margin: 2px 0; }
        hr { border: none; border-top: 1px dashed #ccc; margin: 12px 0; }
        strong { color: #1a3628; }
        table { border-collapse: collapse; width: 100%; margin: 12px 0; }
        th, td { border: 1px solid #ddd; padding: 6px 10px; text-align: left; font-size: 12px; }
        th { background: #f2f7f3; font-weight: 600; }
        img { max-width: 100%; page-break-inside: avoid; }
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
      </style></head>
      <body>${bodyHTML}</body></html>
    `);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 800);
  };

  // 导出 Word（下载 HTML 为 .doc）
  const handleExportWord = async () => {
    const images = chartImages.trend ? chartImages : await captureChartImages();
    const bodyHTML = buildBriefHTML(generatedContent, images);

    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml>
      <style>
        @page { size: A4; margin: 2cm; }
        body{font-family:'SimSun','Microsoft YaHei',serif;line-height:2;padding:20px;font-size:13px;color:#333;}
        h1{font-size:20px;text-align:center;border-bottom:2px solid #3f7054;padding-bottom:10px;}
        h2{font-size:16px;border-left:4px solid #3f7054;padding-left:10px;margin-top:20px;}
        h3{font-size:14px;margin-top:14px;}
        h4{font-size:13px;text-align:center;color:#555;}
        table{border-collapse:collapse;width:100%;}
        th,td{border:1px solid #333;padding:6px 10px;text-align:left;}
        th{background:#f2f7f3;}
        img{max-width:100%;}
      </style></head>
      <body>${bodyHTML}</body></html>`;
    const blob = new Blob(['﻿' + html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `督导简报_${getBriefDateLabel()}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('Word 文档下载成功');
  };

  // 查看历史简报
  const handleViewHistory = (record: BriefRecord) => {
    setViewingBrief(record);
    setGeneratedContent(record.content);
    setHistoryViewVisible(true);
  };

  // ============================================================
  // 图表配置
  // ============================================================

  // 七源评分趋势折线图
  const trendChartOption = useMemo(() => ({
    tooltip: { trigger: 'axis' },
    legend: { data: DIMENSION_LABELS.map(d => d.label), top: 0, textStyle: { fontSize: 10 } },
    grid: { left: 45, right: 15, top: 40, bottom: 25 },
    xAxis: { type: 'category', data: trendData.map(d => d.date), boundaryGap: false, axisLabel: { fontSize: 10 } },
    yAxis: { type: 'value', min: 60, max: 100, axisLabel: { formatter: '{value}分', fontSize: 10 } },
    series: DIMENSION_LABELS.map(d => ({
      name: d.label,
      type: 'line',
      smooth: true,
      data: trendData.map(t => t[d.key]),
      lineStyle: { width: 2 },
      itemStyle: { color: d.color },
      symbol: 'none',
    })),
  }), [trendData]);

  // 问题行为分布饼图
  const pieChartOption = useMemo(() => ({
    tooltip: { trigger: 'item', formatter: '{b}: {c}次 ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['50%', '55%'],
      label: { formatter: '{b}\n{d}%', fontSize: 11 },
      data: behaviorDist.map(d => ({
        value: d.count,
        name: d.category,
        itemStyle: {
          color: d.category === '玩手机' ? '#ff4d4f' : d.category === '低头' ? '#faad14' : '#722ed1'
        },
      })),
    }],
  }), [behaviorDist]);

  // 学院评分对比柱状图（校级报告时）
  const collegeBarOption = useMemo(() => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['综合评分', '行为评分', '语音评分'], top: 0, textStyle: { fontSize: 10 } },
    grid: { left: 100, right: 20, top: 40, bottom: 10 },
    xAxis: { type: 'value', max: 100, axisLabel: { fontSize: 10 } },
    yAxis: { type: 'category', data: rankedColleges.slice(0, 8).map(c => c.name), axisLabel: { fontSize: 10 } },
    series: [
      { name: '综合评分', type: 'bar', data: rankedColleges.slice(0, 8).map(c => c.avgScore), barWidth: 10, itemStyle: { color: '#3f7054', borderRadius: [0, 4, 4, 0] } },
      { name: '行为评分', type: 'bar', data: rankedColleges.slice(0, 8).map(c => c.scores.behavior), barWidth: 10, itemStyle: { color: '#1890ff', borderRadius: [0, 4, 4, 0] } },
      { name: '语音评分', type: 'bar', data: rankedColleges.slice(0, 8).map(c => c.scores.voice), barWidth: 10, itemStyle: { color: '#fa8c16', borderRadius: [0, 4, 4, 0] } },
    ],
  }), [rankedColleges]);

  // 七源雷达图（展示优秀/问题班级）
  const radarOption = useMemo(() => {
    const top3 = excellentCases.slice(0, 3);
    const bottom3 = problemCases.slice(0, 2);
    const all = [...top3, ...bottom3];
    return {
      tooltip: {},
      legend: { data: all.map(c => c.className), top: 0, textStyle: { fontSize: 9 } },
      radar: {
        indicator: DIMENSION_LABELS.map(d => ({ name: d.label, max: 100 })),
        radius: '60%',
      },
      series: [{
        type: 'radar',
        data: all.map((c, i) => ({
          value: DIMENSION_LABELS.map(d => c.scores[d.key]),
          name: c.className,
          lineStyle: { color: i < 3 ? '#52c41a' : '#ff4d4f', width: 2 },
          itemStyle: { color: i < 3 ? '#52c41a' : '#ff4d4f' },
        })),
      }],
    };
  }, [excellentCases, problemCases]);

  // ============================================================
  // 渲染
  // ============================================================

  return (
    <div style={{ background: '#f5f7fa', margin: -20, padding: '0 0 24px 0', minHeight: '100vh' }}>
      {/* ========== 顶部标题区 ========== */}
      <div style={{
        background: 'linear-gradient(135deg, #1a3628 0%, #2d5240 40%, #3f7054 100%)',
        padding: '20px 32px',
        color: '#fff',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FileTextOutlined style={{ fontSize: 24, color: '#a3d9b1' }} />
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>全局监控</h1>
            <div style={{ display: 'flex', gap: 6, marginLeft: 16 }}>
              {TIME_RANGES.map(t => (
                <Button
                  key={t.key}
                  type={timeRange === t.key ? 'primary' : 'default'}
                  size="small"
                  ghost={timeRange === t.key}
                  style={{
                    borderRadius: 16,
                    borderColor: timeRange === t.key ? '#a3d9b1' : 'rgba(255,255,255,0.3)',
                    color: timeRange === t.key ? '#1a3628' : 'rgba(255,255,255,0.8)',
                    background: timeRange === t.key ? '#a3d9b1' : 'transparent',
                  }}
                  onClick={() => setTimeRange(t.key)}
                >
                  {t.label}
                </Button>
              ))}
            </div>
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', letterSpacing: 1 }}>
            七源数据融合 · 多维评价溯源 · 智能简报生成
          </div>
        </div>
      </div>

      {/* ========== 内容区 ========== */}
      <div style={{ padding: '16px 24px' }}>
        <Row gutter={16}>
          {/* ========== 左侧：主内容区（约65%） ========== */}
          <Col xs={24} lg={16}>
            {/* 快捷统计卡片 */}
            <Row gutter={12} style={{ marginBottom: 12 }}>
              {[
                { title: '全校综合评分', value: schoolSummary.totalAvg, suffix: '分', color: '#3f7054', bg: '#f2f7f3', icon: <TrophyOutlined /> },
                { title: '覆盖学院', value: schoolSummary.totalColleges, suffix: '个', color: '#1890ff', bg: '#e6f7ff', icon: <BarChartOutlined /> },
                { title: '优秀学院(≥85)', value: schoolSummary.excellentColleges, suffix: '个', color: '#52c41a', bg: '#f6ffed', icon: <RiseOutlined /> },
                { title: '需关注(<75)', value: schoolSummary.problemColleges, suffix: '个', color: '#ff4d4f', bg: '#fff1f0', icon: <WarningOutlined /> },
              ].map((item, i) => (
                <Col span={6} key={i}>
                  <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: item.bg, borderRadius: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Statistic title={item.title} value={item.value} suffix={item.suffix} valueStyle={{ color: item.color, fontSize: 22 }} />
                      <div style={{ fontSize: 24, color: item.color, opacity: 0.2 }}>{item.icon}</div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* 快捷统计第二行 */}
            <Row gutter={12} style={{ marginBottom: 12 }}>
              {[
                { title: '思政达标率', value: ideologicalRate, suffix: '%', color: '#722ed1', bg: '#f9f0ff' },
                { title: '师德合规率', value: ethicsRate, suffix: '%', color: '#13c2c2', bg: '#e6fffb' },
                { title: '覆盖班级', value: schoolSummary.totalClasses, suffix: '个', color: '#fa8c16', bg: '#fff7e6' },
                { title: '当前时间', value: getTimeLabel(), suffix: '', color: '#595959', bg: '#fafafa' },
              ].map((item, i) => (
                <Col span={6} key={i}>
                  <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: item.bg, borderRadius: 8 }}>
                    <Statistic title={item.title} value={item.value} suffix={item.suffix} valueStyle={{ color: item.color, fontSize: 22 }} />
                  </Card>
                </Col>
              ))}
            </Row>

            {/* 学院教学质量排行 */}
            <Card
              title={<><TrophyOutlined style={{ color: '#faad14' }} /> 学院教学质量排行</>}
              size="small"
              style={{ marginBottom: 12, borderRadius: 8 }}
              extra={<span style={{ fontSize: 11, color: '#999' }}>按综合评分降序</span>}
            >
              <Table
                dataSource={rankedColleges}
                rowKey="name"
                size="small"
                pagination={false}
                columns={[
                  {
                    title: '排名', key: 'rank', width: 60,
                    render: (_: any, __: any, idx: number) => {
                      const colors = ['#faad14', '#8c8c8c', '#cd7f32'];
                      return <span style={{ fontWeight: 700, color: idx < 3 ? colors[idx] : '#999' }}>
                        {idx < 3 ? ['🥇', '🥈', '🥉'][idx] : idx + 1}
                      </span>;
                    },
                  },
                  { title: '学院', dataIndex: 'name', key: 'name' },
                  {
                    title: '综合评分', dataIndex: 'avgScore', key: 'avgScore', width: 100,
                    render: (v: number) => <Progress percent={v} size="small" strokeColor={v >= 85 ? '#52c41a' : v >= 80 ? '#3f7054' : '#faad14'} format={p => `${p?.toFixed(1)}分`} />,
                  },
                  {
                    title: '评级', key: 'grade', width: 70,
                    render: (_: any, r: CollegeSummary) => {
                      const g = getGrade(r.avgScore);
                      return <Tag color={g.color}>{g.text}</Tag>;
                    },
                  },
                  {
                    title: '详情', key: 'detail', width: 60,
                    render: (_: any, r: CollegeSummary) => (
                      <Button type="link" size="small" icon={<EyeOutlined />}
                        onClick={() => { setSelectedCollege(r); setCollegeDetailVisible(true); }} />
                    ),
                  },
                ]}
              />
            </Card>

            {/* 图表区：趋势图 + 问题分布 */}
            <Row gutter={12} style={{ marginBottom: 12 }}>
              <Col span={14}>
                <Card
                  title={<><BarChartOutlined style={{ color: '#3f7054' }} /> 七源评分趋势（{getTimeLabel()}）</>}
                  size="small"
                  style={{ borderRadius: 8 }}
                >
                  <ReactECharts ref={trendChartRef} option={trendChartOption} style={{ height: 280 }} />
                </Card>
              </Col>
              <Col span={10}>
                <Card
                  title={<><PieChartOutlined style={{ color: '#ff4d4f' }} /> 课堂风险问题统计</>}
                  size="small"
                  style={{ borderRadius: 8 }}
                >
                  <ReactECharts option={pieChartOption} style={{ height: 280 }} />
                </Card>
              </Col>
            </Row>

            {/* 优秀典型案例 & 不良问题案例 */}
            <Row gutter={12} style={{ marginBottom: 12 }}>
              <Col span={12}>
                <Card
                  title={<><CheckCircleOutlined style={{ color: '#52c41a' }} /> 优秀典型案例</>}
                  size="small"
                  style={{ borderRadius: 8, borderTop: '3px solid #52c41a' }}
                >
                  {excellentCases.length > 0 ? excellentCases.map((c, i) => {
                    const avg = getAvgScore(c.scores);
                    return (
                      <div key={c.id} style={{
                        marginBottom: i < excellentCases.length - 1 ? 12 : 0,
                        padding: '10px 14px', background: '#f6ffed', borderRadius: 8,
                        borderLeft: '3px solid #52c41a',
                      }}>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
                          {c.college} · {c.className}
                          <Tag color="green" style={{ marginLeft: 8 }}>{avg}分</Tag>
                        </div>
                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                          {c.teacherName} · {c.courseName} · {c.building}{c.room}教室
                        </div>
                        <div style={{ fontSize: 12, color: '#333' }}>
                          亮点：{c.highlights.join('；')}。语音专注率{c.voiceFocusRate}%，互动积极。
                        </div>
                      </div>
                    );
                  }) : <Empty description="暂无优秀案例" />}
                </Card>
              </Col>
              <Col span={12}>
                <Card
                  title={<><CloseCircleOutlined style={{ color: '#ff4d4f' }} /> 不良问题案例</>}
                  size="small"
                  style={{ borderRadius: 8, borderTop: '3px solid #ff4d4f' }}
                >
                  {problemCases.length > 0 ? problemCases.map((c, i) => {
                    const avg = getAvgScore(c.scores);
                    const worst = [...c.behaviorDetails].sort((a, b) => b.count - a.count)[0];
                    return (
                      <div key={c.id} style={{
                        marginBottom: i < problemCases.length - 1 ? 12 : 0,
                        padding: '10px 14px', background: '#fff1f0', borderRadius: 8,
                        borderLeft: '3px solid #ff4d4f',
                      }}>
                        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
                          {c.college} · {c.className}
                          <Tag color="red" style={{ marginLeft: 8 }}>{avg}分</Tag>
                        </div>
                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                          {c.teacherName} · {c.courseName} · {c.building}{c.room}教室
                        </div>
                        <div style={{ fontSize: 12, color: '#333' }}>
                          问题：{c.issues.join('；')}。其中"{worst?.category}"行为出现{worst?.count}次（占比{worst?.ratio}%）。
                        </div>
                      </div>
                    );
                  }) : <Empty description="暂无问题案例" />}
                </Card>
              </Col>
            </Row>

            {/* 督导整改意见 + 学院评分对比 */}
            <Row gutter={12}>
              <Col span={12}>
                <Card
                  title={<><EditOutlined style={{ color: '#fa8c16' }} /> 督导整改意见</>}
                  size="small"
                  style={{ borderRadius: 8, borderTop: '3px solid #fa8c16' }}
                >
                  {problemCases.length > 0 ? (
                    <div style={{ fontSize: 13, lineHeight: 2 }}>
                      {problemCases.map((p, i) => (
                        <div key={p.id} style={{ marginBottom: 8 }}>
                          <strong>{i + 1}. {p.college} {p.className}：</strong>
                          {p.issues.map((issue, j) => {
                            if (issue.includes('纪律')) return '需加强课堂纪律管理，减少非学习行为。';
                            if (issue.includes('互动') || issue.includes('参与')) return '建议增加课堂互动环节，提升学生参与度。';
                            if (issue.includes('语音') || issue.includes('表达')) return '建议优化教学语言表达，提升课堂感染力。';
                            if (issue.includes('前排') || issue.includes('就坐')) return '应加强前排就坐率管理，营造良好氛围。';
                            return '建议针对该问题制定专项改进措施。';
                          }).join(' ')}
                        </div>
                      ))}
                      <Divider style={{ margin: '8px 0' }} />
                      <div style={{ color: '#3f7054', fontWeight: 500 }}>
                        📋 总结建议：各学院应充分利用七源数据做好教学质量监控，对评分较低的班级建立诊改追踪机制，定期反馈整改情况。
                      </div>
                    </div>
                  ) : (
                    <Empty description="暂无需要整改的问题" />
                  )}
                </Card>
              </Col>
              <Col span={12}>
                <Card
                  title={<><BarChartOutlined style={{ color: '#1890ff' }} /> 学院评分对比</>}
                  size="small"
                  style={{ borderRadius: 8 }}
                >
                  <ReactECharts ref={collegeBarRef} option={collegeBarOption} style={{ height: 250 }} />
                </Card>
              </Col>
            </Row>
          </Col>

          {/* ========== 右侧：简报操作区（约35%） ========== */}
          <Col xs={24} lg={8}>
            {/* 一键生成简报按钮 */}
            <Card style={{
              marginBottom: 12, borderRadius: 8,
              background: 'linear-gradient(135deg, #1a3628 0%, #3f7054 100%)',
              border: 'none',
            }}>
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <FileTextOutlined style={{ fontSize: 40, color: '#a3d9b1', marginBottom: 12 }} />
                <h3 style={{ color: '#fff', marginBottom: 4, fontSize: 16 }}>一键生成标准化官方督导简报</h3>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 16 }}>
                  基于七源数据融合分析，自动生成专业督导报告
                </p>
                <Button
                  type="primary"
                  size="large"
                  icon={<FileTextOutlined />}
                  onClick={() => setConfigVisible(true)}
                  style={{
                    background: '#a3d9b1', borderColor: '#a3d9b1', color: '#1a3628',
                    fontWeight: 600, borderRadius: 20, height: 40, padding: '0 28px',
                    boxShadow: '0 4px 12px rgba(163,217,177,0.4)',
                  }}
                >
                  生成简报
                </Button>
              </div>
            </Card>

            {/* 教学情况概述 */}
            <Card
              title="总体教学情况概述"
              size="small"
              style={{ marginBottom: 12, borderRadius: 8 }}
              extra={<Tag color={getGrade(schoolSummary.totalAvg).color}>{getGrade(schoolSummary.totalAvg).text}</Tag>}
            >
              <Spin spinning={loading}>
                <div style={{ fontSize: 13, color: '#555', lineHeight: 2 }}>
                  <p>
                    {getTimeLabel()}全校综合教学评分为<strong style={{ color: '#3f7054', fontSize: 16 }}>{schoolSummary.totalAvg}分</strong>，
                    覆盖<strong>{schoolSummary.totalColleges}</strong>个学院、<strong>{schoolSummary.totalClasses}</strong>个班级。
                  </p>
                  <p>
                    优秀学院（≥85分）<Tag color="green">{schoolSummary.excellentColleges}个</Tag>，
                    需关注学院（&lt;75分）<Tag color="red">{schoolSummary.problemColleges}个</Tag>。
                  </p>
                  <Divider style={{ margin: '8px 0' }} />
                  <p style={{ fontSize: 12, color: '#999' }}>
                    七源数据说明：综合课堂行为识别、语音分析、学生评课、同行评课、督导打分、信息员评价、导师评价七个维度进行数据融合分析。
                  </p>
                </div>
              </Spin>
            </Card>

            {/* 雷达图——优秀/问题班级对比 */}
            <Card
              title="优秀 vs 问题班级雷达对比"
              size="small"
              style={{ marginBottom: 12, borderRadius: 8 }}
            >
              <ReactECharts ref={radarChartRef} option={radarOption} style={{ height: 260 }} />
            </Card>

            {/* 历史简报列表 */}
            <Card
              title={<><HistoryOutlined style={{ color: '#3f7054' }} /> 历史简报</>}
              size="small"
              style={{ borderRadius: 8 }}
              extra={
                <Button size="small" type="link" icon={<ReloadOutlined />}
                  onClick={() => setBriefHistory(loadBriefHistory())}>
                  刷新
                </Button>
              }
            >
              {briefHistory.length > 0 ? (
                <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                  {briefHistory.map((b) => (
                    <div key={b.id} style={{
                      padding: '10px 12px', marginBottom: 8, borderRadius: 6,
                      border: '1px solid #f0f0f0', background: '#fafafa',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      transition: 'all 0.2s',
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 2 }}>{b.title}</div>
                        <div style={{ fontSize: 11, color: '#999' }}>
                          {b.date} · {b.scope === 'school' ? '校级' : '院级'} · {b.timeRange}
                        </div>
                      </div>
                      <Space>
                        <Button type="link" size="small" icon={<EyeOutlined />}
                          onClick={() => handleViewHistory(b)} />
                        <Popconfirm title="确定删除？" onConfirm={() => {
                          deleteBriefFromHistory(b.id);
                          setBriefHistory(loadBriefHistory());
                          message.success('已删除');
                        }}>
                          <Button type="link" size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </Space>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty description="暂无历史简报" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </Card>
          </Col>
        </Row>
      </div>

      {/* ========== 简报生成配置面板 Modal ========== */}
      <Modal
        title={<><SettingOutlined /> 简报生成配置</>}
        open={configVisible}
        onCancel={() => setConfigVisible(false)}
        onOk={handleGenerate}
        okText="生成简报"
        cancelText="取消"
        confirmLoading={generating}
        width={560}
      >
        <div style={{ padding: '8px 0' }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>报告范围</div>
            <Radio.Group value={briefScope} onChange={e => setBriefScope(e.target.value)} buttonStyle="solid">
              <Radio.Button value="school">校级</Radio.Button>
              <Radio.Button value="college">院级</Radio.Button>
            </Radio.Group>
            {briefScope === 'college' && (
              <Select
                style={{ width: '100%', marginTop: 10 }}
                value={briefCollege}
                onChange={setBriefCollege}
                options={COLLEGE_LIST.map(c => ({ value: c, label: c }))}
              />
            )}
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>时间维度</div>
            <Radio.Group value={briefTimeMode} onChange={e => setBriefTimeMode(e.target.value)} buttonStyle="solid">
              <Radio.Button value="day">天</Radio.Button>
              <Radio.Button value="week">周</Radio.Button>
              <Radio.Button value="month">月</Radio.Button>
            </Radio.Group>
            <div style={{ marginTop: 10 }}>
              <span style={{ fontSize: 12, color: '#999', marginRight: 8 }}>自定义日期范围（可选）：</span>
              <RangePicker
                size="small"
                onChange={(dates) => {
                  if (dates && dates[0] && dates[1]) {
                    setBriefDateRange([dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]);
                  } else {
                    setBriefDateRange(null);
                  }
                }}
              />
            </div>
            <div style={{ marginTop: 4, fontSize: 12, color: '#3f7054' }}>
              当前简报时间：{getBriefDateLabel()}
            </div>
          </div>

          <div style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>导出格式</div>
            <Radio.Group value={exportFormat} onChange={e => setExportFormat(e.target.value)} buttonStyle="solid">
              <Radio.Button value="pdf"><FilePdfOutlined /> PDF（优先）</Radio.Button>
              <Radio.Button value="word"><FileWordOutlined /> Word</Radio.Button>
            </Radio.Group>
          </div>

          <Card size="small" style={{ background: '#f2f7f3', marginTop: 16, borderLeft: '3px solid #3f7054' }}>
            <div style={{ fontSize: 12, color: '#555' }}>
              <strong>简报将包含：</strong>
              <ul style={{ margin: '4px 0 0 16px', padding: 0 }}>
                <li>总体教学情况概述（综合七源数据）</li>
                <li>优秀典型案例（自动从数据中提取）</li>
                <li>不良问题案例（含具体行为数据）</li>
                <li>督导整改意见（根据问题自动生成建议）</li>
                <li>数据统计速览表</li>
              </ul>
            </div>
          </Card>
        </div>
      </Modal>

      {/* ========== 简报预览 Modal ========== */}
      <Modal
        title="督导简报预览"
        open={briefVisible}
        onCancel={() => setBriefVisible(false)}
        width={960}
        footer={[
          <Button key="close" onClick={() => setBriefVisible(false)}>关闭</Button>,
          <Button key="word" icon={<FileWordOutlined />} onClick={handleExportWord}>导出 Word</Button>,
          <Button key="pdf" type="primary" icon={<FilePdfOutlined />} onClick={handleExportPDF}>导出 PDF</Button>,
          <Button key="save" icon={<DownloadOutlined />} onClick={handleSaveBrief}>保存简报</Button>,
        ]}
      >
        <div style={{
          maxHeight: '65vh', overflowY: 'auto', padding: 24,
          background: '#fff', fontFamily: 'SimSun, Microsoft YaHei, PingFang SC, serif',
          lineHeight: 2, fontSize: 13, color: '#333',
          border: '1px solid #eee', borderRadius: 8,
        }}>
          <div dangerouslySetInnerHTML={{ __html: buildBriefHTML(generatedContent, chartImages) }} />
        </div>
      </Modal>

      {/* ========== 历史简报查看 Modal ========== */}
      <Modal
        title={viewingBrief?.title || '历史简报'}
        open={historyViewVisible}
        onCancel={() => setHistoryViewVisible(false)}
        width={960}
        footer={[
          <Button key="close" onClick={() => setHistoryViewVisible(false)}>关闭</Button>,
          <Button key="word" icon={<FileWordOutlined />} onClick={async () => {
            if (viewingBrief) {
              setGeneratedContent(viewingBrief.content);
              setHistoryViewVisible(false);
              setTimeout(() => handleExportWord(), 200);
            }
          }}>重新导出 Word</Button>,
          <Button key="pdf" type="primary" icon={<FilePdfOutlined />} onClick={async () => {
            if (viewingBrief) {
              setGeneratedContent(viewingBrief.content);
              setChartImages({});
              setHistoryViewVisible(false);
              setTimeout(() => handleExportPDF(), 200);
            }
          }}>重新导出 PDF</Button>,
        ]}
      >
        <div style={{
          maxHeight: '65vh', overflowY: 'auto', padding: 24,
          fontFamily: 'SimSun, Microsoft YaHei, PingFang SC, serif',
          lineHeight: 2, fontSize: 13, color: '#333',
          border: '1px solid #eee', borderRadius: 8,
        }}>
          <div dangerouslySetInnerHTML={{ __html: buildBriefHTML(viewingBrief?.content || '') }} />
        </div>
      </Modal>

      {/* ========== 学院详情 Modal ========== */}
      <Modal
        title={selectedCollege ? `${selectedCollege.name} - 详细数据` : ''}
        open={collegeDetailVisible}
        onCancel={() => setCollegeDetailVisible(false)}
        footer={null}
        width={640}
      >
        {selectedCollege && (
          <div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="学院名称">{selectedCollege.name}</Descriptions.Item>
              <Descriptions.Item label="综合评分">
                <Tag color={getGrade(selectedCollege.avgScore).color} style={{ fontWeight: 700 }}>
                  {selectedCollege.avgScore}分
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="覆盖班级">{selectedCollege.classCount}个</Descriptions.Item>
              <Descriptions.Item label="评级">
                <Tag color={getGrade(selectedCollege.avgScore).color}>{getGrade(selectedCollege.avgScore).text}</Tag>
              </Descriptions.Item>
            </Descriptions>
            <Card title="七维度评分" size="small" style={{ marginBottom: 12 }}>
              {DIMENSION_LABELS.map(d => {
                const score = selectedCollege.scores[d.key];
                return (
                  <div key={d.key} style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 140, fontSize: 12, fontWeight: 500 }}>{d.label}</span>
                    <Progress percent={score} size="small" strokeColor={d.color} style={{ flex: 1 }} format={p => `${p}分`} />
                  </div>
                );
              })}
            </Card>
            <Card title="综合评述" size="small" style={{ background: '#f2f7f3', borderLeft: '3px solid #3f7054' }}>
              <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>{selectedCollege.summary}</div>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SupervisionManage;
