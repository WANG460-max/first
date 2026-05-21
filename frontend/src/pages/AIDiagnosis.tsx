import React, { useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  Card, Row, Col, Tag, Select, Statistic, Progress, Tabs, Descriptions,
  Table, Timeline, Button, Spin, Divider, Alert, Badge, Rate, Tooltip,
} from 'antd';
import {
  RobotOutlined, FileTextOutlined, UserOutlined, TeamOutlined,
  BookOutlined, RiseOutlined, FallOutlined, WarningOutlined,
  CheckCircleOutlined, ClockCircleOutlined, ThunderboltOutlined,
  PrinterOutlined, BulbOutlined, SafetyCertificateOutlined,
  BarChartOutlined, RadarChartOutlined, LineChartOutlined,
  ExperimentOutlined, TrophyOutlined, FireOutlined,
  CalendarOutlined, AimOutlined, AlertOutlined,
} from '@ant-design/icons';

// AI诊断报告类型
type ReportType = 'classroom' | 'course' | 'teacher' | 'supervision';
type TimeDimension = 'day' | 'week' | 'month' | 'semester';

// 模拟AI生成延迟
const useAIGenerate = () => {
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const generate = () => {
    setLoading(true);
    setGenerated(false);
    setTimeout(() => { setLoading(false); setGenerated(true); }, 1800);
  };
  return { loading, generated, generate };
};

const AIDiagnosis: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initType = (searchParams.get('type') as ReportType) || 'classroom';
  const initTarget = searchParams.get('target') || '';

  const [reportType, setReportType] = useState<ReportType>(initType);
  const [timeDim, setTimeDim] = useState<TimeDimension>('week');
  const [targetFilter, setTargetFilter] = useState<string>(initTarget || 'all');
  const reportRef = useRef<HTMLDivElement>(null);
  const ai = useAIGenerate();

  const reportTypeConfig: Record<ReportType, { label: string; icon: React.ReactNode; color: string; desc: string }> = {
    classroom: { label: '班级赋分诊断', icon: <AimOutlined />, color: '#3f7054', desc: '基于班级行为数据的AI赋分与诊断分析' },
    course: { label: '课程质量诊断', icon: <BookOutlined />, color: '#52c41a', desc: '课程维度的教学质量AI评估与优化建议' },
    teacher: { label: '教师成长诊断', icon: <UserOutlined />, color: '#722ed1', desc: '教师教学能力AI画像与成长路径规划' },
    supervision: { label: '督导评教诊断', icon: <SafetyCertificateOutlined />, color: '#faad14', desc: '督导评教数据的AI深度分析与归因诊断' },
  };

  const timeDimConfig: Record<TimeDimension, string> = { day: '日报', week: '周报', month: '月报', semester: '学期报' };

  const targetOptions: Record<ReportType, { value: string; label: string }[]> = {
    classroom: [
      { value: 'all', label: '全部班级' }, { value: '计算机2301班-数据结构', label: '计算机2301班 · 数据结构' },
      { value: '人工智能2201班-机器学习', label: '人工智能2201班 · 机器学习' }, { value: '软件工程2301班-Web开发', label: '软件工程2301班 · Web开发' },
    ],
    course: [
      { value: 'all', label: '全部课程' }, { value: '数据结构', label: '数据结构' },
      { value: '机器学习', label: '机器学习' }, { value: 'Web开发', label: 'Web开发' }, { value: '操作系统', label: '操作系统' },
    ],
    teacher: [
      { value: 'all', label: '全部教师' }, { value: '张明华', label: '张明华' },
      { value: '赵丽娜', label: '赵丽娜' }, { value: '王建国', label: '王建国' }, { value: '李雪梅', label: '李雪梅' },
    ],
    supervision: [
      { value: 'all', label: '全部督导' }, { value: '第12周', label: '第12周督导' }, { value: '第11周', label: '第11周督导' },
    ],
  };

  // ==================== 班级赋分诊断数据 ====================
  const classroomData = {
    score: 87.5,
    attention: 89.2,
    interaction: 78.6,
    attendance: 95.3,
    behavior: 82.4,
    trend: [82, 84, 83, 86, 85, 87, 87.5],
    weekLabels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    behaviorDist: [
      { name: '专注听讲', value: 42 },
      { name: '记笔记', value: 18 },
      { name: '互动讨论', value: 15 },
      { name: '举手发言', value: 8 },
      { name: '低头/走神', value: 12 },
      { name: '其他', value: 5 },
    ],
    aiSummary: '本周班级整体表现良好，综合赋分87.5分（较上周提升1.5分）。学生专注度保持在89.2%的较高水平，但班级互动率78.6%仍有提升空间。通过AI行为轨迹分析发现：前排学生专注度（93.1%）显著高于后排（81.4%），建议教师增加对后排区域的关注和互动；周三下午第5-6节班级走神率偏高（18.3%），可能与午后疲倦有关，建议适当增加班级活动环节。',
    aiCauses: ['后排学生座位较远，教师视线覆盖不足', '周三下午时段学生生理性疲倦', '班级互动形式较单一，以教师提问为主'],
    aiSuggestions: ['建议教师每15分钟进行一次后排区域互动', '周三下午课程可引入小组讨论、案例分析等活跃形式', '尝试使用班级投票、即时测验等工具提升参与度', '建立前后排轮换机制，均衡学习体验'],
    riskPoints: [{ item: '后排专注度偏低', level: 'medium', value: '81.4%' }, { item: '周三互动率', level: 'low', value: '72.3%' }],
  };

  // ==================== 课程质量诊断数据 ====================
  const courseData = {
    overallScore: 85.8,
    courses: [
      { name: '机器学习', score: 92.3, trend: 'up', change: '+2.1' },
      { name: '数据结构', score: 88.7, trend: 'up', change: '+1.5' },
      { name: 'Web开发', score: 85.2, trend: 'stable', change: '+0.3' },
      { name: '操作系统', score: 82.4, trend: 'down', change: '-1.2' },
      { name: '数据挖掘', score: 79.6, trend: 'down', change: '-0.8' },
    ],
    dimensions: ['教学内容', '教学方法', '班级氛围', '学生反馈', '作业质量'],
    radarData: [88, 82, 85, 90, 83],
    trendData: { weeks: ['第8周', '第9周', '第10周', '第11周', '第12周'], values: [83.2, 84.1, 84.8, 85.3, 85.8] },
    aiSummary: '本周期课程质量整体评分85.8分，呈稳步上升趋势。"机器学习"课程表现最佳（92.3分），得益于赵丽娜老师丰富的实验教学环节和高互动率。"数据挖掘"课程评分偏低（79.6分），AI归因分析显示主要问题集中在班级互动不足和作业难度偏高。建议对低分课程进行教学方法专项改进，可参考"机器学习"课程的互动教学模式。',
    aiSuggestions: ['推广"机器学习"课程的互动教学经验至其他课程', '降低"数据挖掘"课程作业难度梯度，增加引导性', '"操作系统"课程建议增加实验环节比重', '建立课程间教学方法交流机制'],
  };

  // ==================== 教师成长诊断数据 ====================
  const teacherData = {
    name: targetFilter !== 'all' ? targetFilter : '张明华',
    overallScore: 91.2,
    rank: 2,
    totalTeachers: 28,
    growth: '+3.5',
    dimensions: { teaching: 92, research: 85, feedback: 94, management: 88, innovation: 80 },
    history: { months: ['9月', '10月', '11月', '12月', '1月'], scores: [85.6, 87.2, 88.9, 90.1, 91.2] },
    aiEvaluation: '该教师综合评分91.2分，排名第2/28位，近5个月持续上升（+5.6分），成长势头显著。核心优势在于教学能力（92分）和学生反馈（94分），学生满意度高，班级专注度始终保持在90%以上。AI分析发现其创新能力维度（80分）为短板，教学方法以传统讲授为主，建议引入翻转班级、项目式学习等新型教学模式。科研产出（85分）有提升空间，建议参与校级教改项目以促进教研融合。',
    milestones: [
      { time: '2025年1月', event: '综合评分突破90分', type: 'success' },
      { time: '2024年12月', event: '获评"教学优秀奖"', type: 'success' },
      { time: '2024年11月', event: '学生满意度排名第1', type: 'success' },
      { time: '2024年10月', event: '参加教学方法研修', type: 'info' },
    ],
    aiSuggestions: ['建议参与"翻转班级"教学改革项目，提升创新能力', '推荐申报校级教改课题，将教学经验转化为科研成果', '建议担任新教师导师，以教促学，巩固教学优势', '可尝试混合式教学（线上+线下），拓展教学形式'],
    predictScore: [91.2, 92.0, 92.6, 93.1, 93.5],
    predictMonths: ['1月', '2月(预)', '3月(预)', '4月(预)', '5月(预)'],
  };

  // ==================== 督导评教诊断数据 ====================
  const supervisionData = {
    totalRounds: 12,
    avgScore: 86.7,
    coverRate: 92.5,
    expertCount: 8,
    scoreDistribution: [
      { range: '90-100', count: 15, color: '#52c41a' },
      { range: '80-89', count: 28, color: '#3f7054' },
      { range: '70-79', count: 8, color: '#faad14' },
      { range: '<70', count: 3, color: '#ff4d4f' },
    ],
    trendData: { weeks: ['第8周', '第9周', '第10周', '第11周', '第12周'], scores: [84.2, 85.1, 85.8, 86.3, 86.7] },
    weightDist: [
      { name: '班级教学', value: 35 },
      { name: '学生反馈', value: 25 },
      { name: '作业批改', value: 15 },
      { name: '教学创新', value: 15 },
      { name: '师德师风', value: 10 },
    ],
    aiSummary: '本学期已完成12轮督导评教，覆盖率92.5%，整体评分86.7分（较上学期提升2.3分）。AI分析发现：评分优秀（90+）的教师占比27.8%，较上学期提升5.2个百分点；仍有3位教师评分低于70分，需重点关注。督导专家评分一致性较好（标准差4.2），但"教学创新"维度评分离散度较大，建议统一评分标准。诊改追踪显示，上轮提出的12项整改建议已落实9项（75%），3项仍在推进中。',
    aiRisks: [
      { teacher: '周某某', score: 65.3, issue: '连续3次评分低于70', level: 'high' },
      { teacher: '孙某某', score: 68.7, issue: '班级互动维度持续下降', level: 'high' },
      { teacher: '钱某某', score: 72.1, issue: '学生反馈满意度偏低', level: 'medium' },
    ],
    aiSuggestions: ['对3位低分教师实施"一对一"教学帮扶计划', '统一"教学创新"维度的评分细则和标准', '推动未完成的3项整改建议加速落实', '建议增加随堂听课频次，提高督导覆盖面'],
  };

  const handlePrint = () => {
    window.print();
  };

  const currentConfig = reportTypeConfig[reportType];

  // ==================== 渲染各类报告 ====================
  const renderClassroomReport = () => (
    <>
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '综合赋分', value: classroomData.score, suffix: '分', color: '#3f7054', icon: <AimOutlined /> },
          { title: '专注度', value: classroomData.attention, suffix: '%', color: '#52c41a', icon: <CheckCircleOutlined /> },
          { title: '互动率', value: classroomData.interaction, suffix: '%', color: '#faad14', icon: <ThunderboltOutlined /> },
          { title: '到课率', value: classroomData.attendance, suffix: '%', color: '#722ed1', icon: <TeamOutlined /> },
        ].map((item, i) => (
          <Col span={6} key={i}>
            <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: `${item.color}06` }}>
              <Statistic title={<span style={{ fontSize: 12 }}>{item.title}</span>} value={item.value} suffix={item.suffix}
                prefix={<span style={{ color: item.color }}>{item.icon}</span>}
                valueStyle={{ color: item.color, fontSize: 22, fontWeight: 700 }} />
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={14}>
          <Card title={<><LineChartOutlined /> 班级赋分趋势</>} size="small">
            <ReactECharts option={{
              tooltip: { trigger: 'axis' },
              grid: { left: 40, right: 20, top: 20, bottom: 25 },
              xAxis: { type: 'category', data: classroomData.weekLabels },
              yAxis: { type: 'value', min: 75, max: 100, axisLabel: { formatter: '{value}分' } },
              series: [{
                type: 'line', data: classroomData.trend, smooth: true, symbol: 'circle', symbolSize: 6,
                lineStyle: { color: '#3f7054', width: 3 },
                areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(63,112,84,0.25)' }, { offset: 1, color: 'rgba(63,112,84,0.02)' }] } },
                itemStyle: { color: '#3f7054' },
                markLine: { data: [{ type: 'average', name: '平均值' }], lineStyle: { color: '#ff4d4f', type: 'dashed' }, label: { formatter: '均值: {c}分' } },
              }],
            }} style={{ height: 220 }} />
          </Card>
        </Col>
        <Col span={10}>
          <Card title={<><BarChartOutlined /> 行为分布</>} size="small">
            <ReactECharts option={{
              tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
              series: [{
                type: 'pie', radius: ['35%', '65%'], center: ['50%', '50%'],
                label: { fontSize: 11, formatter: '{b}\n{d}%' },
                data: classroomData.behaviorDist.map(d => ({
                  ...d, itemStyle: { color: ['#3f7054', '#52c41a', '#faad14', '#722ed1', '#ff4d4f', '#999'][classroomData.behaviorDist.indexOf(d)] },
                })),
              }],
            }} style={{ height: 220 }} />
          </Card>
        </Col>
      </Row>
      {renderAISection(classroomData.aiSummary, classroomData.aiCauses, classroomData.aiSuggestions, classroomData.riskPoints)}
    </>
  );

  const renderCourseReport = () => (
    <>
      <Row gutter={12} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small" style={{ borderLeft: '3px solid #52c41a', background: '#f6ffed' }}>
            <Statistic title="课程整体评分" value={courseData.overallScore} suffix="分" prefix={<BookOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a', fontSize: 22, fontWeight: 700 }} />
          </Card>
        </Col>
        {courseData.courses.slice(0, 3).map((c, i) => (
          <Col span={6} key={i}>
            <Card size="small" style={{ borderLeft: `3px solid ${c.trend === 'up' ? '#52c41a' : c.trend === 'down' ? '#ff4d4f' : '#3f7054'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Statistic title={c.name} value={c.score} suffix="分" valueStyle={{ fontSize: 20, fontWeight: 600 }} />
                <Tag color={c.trend === 'up' ? 'green' : c.trend === 'down' ? 'red' : 'blue'}>
                  {c.trend === 'up' ? <RiseOutlined /> : c.trend === 'down' ? <FallOutlined /> : null} {c.change}
                </Tag>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card title={<><RadarChartOutlined /> 课程质量雷达</>} size="small">
            <ReactECharts option={{
              radar: { indicator: courseData.dimensions.map(d => ({ name: d, max: 100 })), radius: '65%' },
              series: [{ type: 'radar', data: [{ value: courseData.radarData, name: '当前周期', areaStyle: { color: 'rgba(82,196,26,0.2)' }, lineStyle: { color: '#52c41a', width: 2 }, itemStyle: { color: '#52c41a' } }] }],
            }} style={{ height: 240 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<><LineChartOutlined /> 质量趋势</>} size="small">
            <ReactECharts option={{
              grid: { left: 40, right: 20, top: 15, bottom: 25 },
              xAxis: { type: 'category', data: courseData.trendData.weeks },
              yAxis: { type: 'value', min: 80, max: 90 },
              series: [{ type: 'line', data: courseData.trendData.values, smooth: true, lineStyle: { color: '#52c41a', width: 2.5 }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(82,196,26,0.2)' }, { offset: 1, color: 'rgba(82,196,26,0.02)' }] } }, itemStyle: { color: '#52c41a' } }],
            }} style={{ height: 240 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<><TrophyOutlined /> 课程排名</>} size="small">
            <Table size="small" pagination={false} dataSource={courseData.courses} rowKey="name" columns={[
              { title: '排名', key: 'rank', width: 50, render: (_: unknown, __: unknown, i: number) => <span style={{ fontWeight: 700, color: i < 3 ? '#faad14' : '#999' }}>{i < 3 ? ['🥇','🥈','🥉'][i] : i + 1}</span> },
              { title: '课程', dataIndex: 'name' },
              { title: '评分', dataIndex: 'score', render: (v: number) => <span style={{ fontWeight: 600, color: v >= 85 ? '#52c41a' : '#faad14' }}>{v}</span> },
              { title: '变化', dataIndex: 'change', render: (v: string) => <Tag color={v.startsWith('+') ? 'green' : 'red'}>{v}</Tag> },
            ]} />
          </Card>
        </Col>
      </Row>
      {renderAISection(courseData.aiSummary, undefined, courseData.aiSuggestions)}
    </>
  );

  const renderTeacherReport = () => (
    <>
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '综合评分', value: teacherData.overallScore, suffix: '分', color: '#722ed1' },
          { title: '全校排名', value: `${teacherData.rank}/${teacherData.totalTeachers}`, suffix: '位', color: '#3f7054' },
          { title: '成长幅度', value: teacherData.growth, suffix: '分', color: '#52c41a' },
          { title: '教学评级', value: 'A', suffix: '级', color: '#faad14' },
        ].map((item, i) => (
          <Col span={6} key={i}>
            <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: `${item.color}06` }}>
              <Statistic title={item.title} value={item.value} suffix={item.suffix} valueStyle={{ color: item.color, fontSize: 22, fontWeight: 700 }} />
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card title={<><RadarChartOutlined /> 能力画像</>} size="small">
            <ReactECharts option={{
              radar: { indicator: [{ name: '教学能力', max: 100 }, { name: '科研水平', max: 100 }, { name: '学生评价', max: 100 }, { name: '班级管理', max: 100 }, { name: '创新能力', max: 100 }], radius: '65%' },
              series: [{ type: 'radar', data: [{ value: [teacherData.dimensions.teaching, teacherData.dimensions.research, teacherData.dimensions.feedback, teacherData.dimensions.management, teacherData.dimensions.innovation], name: teacherData.name, areaStyle: { color: 'rgba(114,46,209,0.2)' }, lineStyle: { color: '#722ed1', width: 2 }, itemStyle: { color: '#722ed1' } }] }],
            }} style={{ height: 240 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<><LineChartOutlined /> 成长曲线与AI预测</>} size="small">
            <ReactECharts option={{
              grid: { left: 40, right: 20, top: 15, bottom: 25 },
              xAxis: { type: 'category', data: teacherData.predictMonths },
              yAxis: { type: 'value', min: 83, max: 96 },
              series: [
                { type: 'line', data: teacherData.history.scores, smooth: true, lineStyle: { color: '#722ed1', width: 2.5 }, itemStyle: { color: '#722ed1' }, name: '实际评分' },
                { type: 'line', data: teacherData.predictScore, smooth: true, lineStyle: { color: '#722ed1', width: 2, type: 'dashed' }, itemStyle: { color: '#722ed150' }, name: 'AI预测', areaStyle: { color: 'rgba(114,46,209,0.08)' } },
              ],
              legend: { data: ['实际评分', 'AI预测'], top: 0 },
            }} style={{ height: 240 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<><CalendarOutlined /> 成长里程碑</>} size="small">
            <Timeline style={{ marginTop: 8 }} items={teacherData.milestones.map(m => ({
              color: m.type === 'success' ? 'green' : 'blue',
              children: <><Tag color={m.type === 'success' ? 'green' : 'blue'}>{m.time}</Tag><span style={{ fontSize: 13 }}>{m.event}</span></>,
            }))} />
          </Card>
        </Col>
      </Row>
      {renderAISection(teacherData.aiEvaluation, undefined, teacherData.aiSuggestions)}
    </>
  );

  const renderSupervisionReport = () => (
    <>
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '督导轮次', value: supervisionData.totalRounds, suffix: '轮', color: '#faad14', icon: <SafetyCertificateOutlined /> },
          { title: '平均评分', value: supervisionData.avgScore, suffix: '分', color: '#3f7054', icon: <BarChartOutlined /> },
          { title: '覆盖率', value: supervisionData.coverRate, suffix: '%', color: '#52c41a', icon: <CheckCircleOutlined /> },
          { title: '督导专家', value: supervisionData.expertCount, suffix: '人', color: '#722ed1', icon: <UserOutlined /> },
        ].map((item, i) => (
          <Col span={6} key={i}>
            <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: `${item.color}06` }}>
              <Statistic title={<span style={{ fontSize: 12 }}>{item.title}</span>} value={item.value} suffix={item.suffix}
                prefix={<span style={{ color: item.color }}>{item.icon}</span>}
                valueStyle={{ color: item.color, fontSize: 22, fontWeight: 700 }} />
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card title={<><BarChartOutlined /> 评分分布</>} size="small">
            <ReactECharts option={{
              grid: { left: 50, right: 20, top: 15, bottom: 30 },
              xAxis: { type: 'category', data: supervisionData.scoreDistribution.map(d => d.range) },
              yAxis: { type: 'value' },
              series: [{ type: 'bar', data: supervisionData.scoreDistribution.map(d => ({ value: d.count, itemStyle: { color: d.color, borderRadius: [4, 4, 0, 0] } })), barWidth: 36, label: { show: true, position: 'top', formatter: '{c}人' } }],
            }} style={{ height: 220 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<><LineChartOutlined /> 督导评分趋势</>} size="small">
            <ReactECharts option={{
              grid: { left: 40, right: 20, top: 15, bottom: 25 },
              xAxis: { type: 'category', data: supervisionData.trendData.weeks },
              yAxis: { type: 'value', min: 82, max: 90 },
              series: [{ type: 'line', data: supervisionData.trendData.scores, smooth: true, lineStyle: { color: '#faad14', width: 2.5 }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(250,173,20,0.2)' }, { offset: 1, color: 'rgba(250,173,20,0.02)' }] } }, itemStyle: { color: '#faad14' } }],
            }} style={{ height: 220 }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<><AlertOutlined style={{ color: '#ff4d4f' }} /> AI风险预警</>} size="small">
            {supervisionData.aiRisks.map((r, i) => (
              <div key={i} style={{ marginBottom: 8, padding: '8px 12px', borderRadius: 6, background: r.level === 'high' ? '#fff1f0' : '#fffbe6', borderLeft: `3px solid ${r.level === 'high' ? '#ff4d4f' : '#faad14'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600 }}>{r.teacher}</span>
                  <Tag color={r.level === 'high' ? 'red' : 'orange'}>{r.score}分</Tag>
                </div>
                <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>{r.issue}</div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
      {renderAISection(supervisionData.aiSummary, undefined, supervisionData.aiSuggestions)}
    </>
  );

  // ==================== AI诊断区域渲染 ====================
  const renderAISection = (summary: string, causes?: string[], suggestions?: string[], risks?: { item: string; level: string; value: string }[]) => (
    <Card
      title={<span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><RobotOutlined style={{ color: currentConfig.color, fontSize: 18 }} /><span style={{ fontWeight: 700 }}>AI 智能诊断分析</span><Tag color={currentConfig.color}>Powered by AI</Tag></span>}
      size="small"
      style={{ background: `${currentConfig.color}03`, border: `1px solid ${currentConfig.color}20` }}
    >
      {ai.loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" />
          <div style={{ marginTop: 16, color: '#666' }}>
            <RobotOutlined style={{ marginRight: 8 }} />AI正在深度分析数据，生成诊断报告...
          </div>
        </div>
      ) : !ai.generated ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <RobotOutlined style={{ fontSize: 48, color: '#ddd', marginBottom: 16 }} />
          <div style={{ color: '#999', marginBottom: 16 }}>点击"生成AI诊断"按钮启动智能分析</div>
        </div>
      ) : (
        <div>
          <Alert type="info" showIcon icon={<BulbOutlined />}
            message={<span style={{ fontWeight: 600 }}>AI诊断总结</span>}
            description={<span style={{ lineHeight: 1.8 }}>{summary}</span>}
            style={{ marginBottom: 16 }} />

          {causes && causes.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <Divider orientation="left" style={{ fontSize: 13 }}><ExperimentOutlined /> AI归因分析</Divider>
              {causes.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, padding: '8px 12px', background: '#fff7e6', borderRadius: 6 }}>
                  <WarningOutlined style={{ color: '#faad14', marginTop: 2 }} />
                  <span style={{ fontSize: 13 }}>{c}</span>
                </div>
              ))}
            </div>
          )}

          {risks && risks.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <Divider orientation="left" style={{ fontSize: 13 }}><AlertOutlined style={{ color: '#ff4d4f' }} /> AI风险识别</Divider>
              <Row gutter={12}>
                {risks.map((r, i) => (
                  <Col span={12} key={i}>
                    <div style={{ padding: '8px 12px', background: r.level === 'high' ? '#fff1f0' : r.level === 'medium' ? '#fffbe6' : '#f6ffed', borderRadius: 6, borderLeft: `3px solid ${r.level === 'high' ? '#ff4d4f' : r.level === 'medium' ? '#faad14' : '#52c41a'}`, marginBottom: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{r.item}</div>
                      <div style={{ fontSize: 12, color: '#999' }}>当前值: {r.value}</div>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {suggestions && suggestions.length > 0 && (
            <div>
              <Divider orientation="left" style={{ fontSize: 13 }}><BulbOutlined style={{ color: '#52c41a' }} /> AI改进建议</Divider>
              {suggestions.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8, padding: '8px 12px', background: '#f6ffed', borderRadius: 6 }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginTop: 2 }} />
                  <span style={{ fontSize: 13 }}>{s}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );

  const reportRenderers: Record<ReportType, () => React.ReactNode> = {
    classroom: renderClassroomReport,
    course: renderCourseReport,
    teacher: renderTeacherReport,
    supervision: renderSupervisionReport,
  };

  return (
    <div>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .ant-layout-sider, .ant-layout-header, nav { display: none !important; }
        }
      `}</style>

      <h2 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
        <RobotOutlined style={{ color: '#3f7054' }} /> AI教学诊断
        <Tag color="blue" style={{ fontWeight: 400, fontSize: 12 }}>智能分析 · 精准诊断 · AI赋能</Tag>
      </h2>

      {/* 报告类型选择 */}
      <Row gutter={12} style={{ marginBottom: 16 }} className="no-print">
        {(Object.keys(reportTypeConfig) as ReportType[]).map(key => {
          const cfg = reportTypeConfig[key];
          const isActive = reportType === key;
          return (
            <Col span={6} key={key}>
              <Card
                size="small"
                hoverable
                onClick={() => { setReportType(key); setTargetFilter('all'); }}
                style={{
                  cursor: 'pointer',
                  borderColor: isActive ? cfg.color : '#f0f0f0',
                  borderWidth: isActive ? 2 : 1,
                  background: isActive ? `${cfg.color}06` : '#fff',
                  transition: 'all 0.3s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: isActive ? cfg.color : `${cfg.color}15`,
                    color: isActive ? '#fff' : cfg.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                    transition: 'all 0.3s',
                  }}>{cfg.icon}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: isActive ? cfg.color : '#333' }}>{cfg.label}</div>
                    <div style={{ fontSize: 11, color: '#999' }}>{cfg.desc}</div>
                  </div>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* 筛选栏 */}
      <Card size="small" style={{ marginBottom: 16 }} className="no-print">
        <Row gutter={16} align="middle">
          <Col>
            <span style={{ marginRight: 6, fontWeight: 500 }}>时间维度：</span>
            <Select style={{ width: 120 }} value={timeDim} onChange={setTimeDim}
              options={Object.entries(timeDimConfig).map(([k, v]) => ({ value: k, label: v }))} />
          </Col>
          <Col>
            <span style={{ marginRight: 6, fontWeight: 500 }}>诊断对象：</span>
            <Select style={{ width: 240 }} value={targetFilter} onChange={setTargetFilter}
              options={targetOptions[reportType]} />
          </Col>
          <Col style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <Button type="primary" icon={<RobotOutlined />} onClick={ai.generate} loading={ai.loading}
              style={{ background: currentConfig.color, borderColor: currentConfig.color }}>
              生成AI诊断
            </Button>
            <Button icon={<PrinterOutlined />} onClick={handlePrint}>导出/打印</Button>
          </Col>
        </Row>
      </Card>

      {/* 报告头部 */}
      <div ref={reportRef}>
        <Card size="small" style={{ marginBottom: 16, background: `linear-gradient(135deg, ${currentConfig.color}08, ${currentConfig.color}03)`, borderColor: `${currentConfig.color}30` }}>
          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: currentConfig.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                  {currentConfig.icon}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18 }}>{currentConfig.label}报告</h3>
                  <div style={{ color: '#888', fontSize: 12 }}>
                    {timeDimConfig[timeDim]} · {targetFilter === 'all' ? `全部${reportType === 'teacher' ? '教师' : reportType === 'course' ? '课程' : reportType === 'supervision' ? '督导' : '班级'}` : targetFilter}
                    · 生成时间：{new Date().toLocaleString('zh-CN')}
                  </div>
                </div>
              </div>
            </Col>
            <Col>
              <Tag icon={<RobotOutlined />} color={currentConfig.color} style={{ fontSize: 13, padding: '4px 12px' }}>
                AI赋能诊断
              </Tag>
            </Col>
          </Row>
        </Card>

        {/* 报告内容 - key forces remount on type switch to avoid ECharts merge errors */}
        <div key={reportType}>
          {reportRenderers[reportType]()}
        </div>
      </div>
    </div>
  );
};

export default AIDiagnosis;
