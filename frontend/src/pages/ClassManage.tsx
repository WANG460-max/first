import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { Card, Table, Row, Col, Tag, Input, Select, Statistic, Progress, Avatar, Badge, Tabs, Descriptions, Modal, Tooltip, Button } from 'antd';
import { TeamOutlined, SearchOutlined, BookOutlined, RiseOutlined, WarningOutlined, TrophyOutlined, FireOutlined, BarChartOutlined, CalendarOutlined, ScheduleOutlined, ClockCircleOutlined, EnvironmentOutlined, UserOutlined, RadarChartOutlined, EyeOutlined, BulbOutlined } from '@ant-design/icons';
import SevenSourceAnalysis from '../components/SevenSourceAnalysis';
import { getClassSevenSourceData } from '../mock/sevenSourceMock';

interface ClassData {
  id: string;
  className: string;
  grade: string;
  major: string;
  studentCount: number;
  teacher: string;
  avgAttention: number;
  avgParticipation: number;
  attendanceRate: number;
  handRaiseRate: number;
  totalLessons: number;
  status: string;
  currentCourse: string;
  behaviors: { positive: number; negative: number; interaction: number; teacherGuide: number };
  profile: { avgScore: number; activeLevel: string; riskLevel: string };
  suggestions: string[];
}

const ClassManage: React.FC = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  const classes: ClassData[] = [
    {
      id: '1', className: '计算机2301班', grade: '2023级', major: '计算机科学与技术',
      studentCount: 45, teacher: '张明华', avgAttention: 92.5, avgParticipation: 85.3,
      attendanceRate: 95.6, handRaiseRate: 23.5, totalLessons: 156,
      status: '上课中', currentCourse: '数据结构',
      behaviors: { positive: 72, negative: 8, interaction: 25, teacherGuide: 18 },
      profile: { avgScore: 82.5, activeLevel: 'A', riskLevel: '低' },
      suggestions: ['班级互动可进一步提升', '后排学生专注度偏低'],
    },
    {
      id: '2', className: '计算机2302班', grade: '2023级', major: '计算机科学与技术',
      studentCount: 42, teacher: '李雪梅', avgAttention: 88.2, avgParticipation: 79.6,
      attendanceRate: 93.2, handRaiseRate: 18.2, totalLessons: 156,
      status: '课间', currentCourse: '-',
      behaviors: { positive: 0, negative: 0, interaction: 0, teacherGuide: 0 },
      profile: { avgScore: 78.3, activeLevel: 'B', riskLevel: '中' },
      suggestions: ['建议加强课前预习', '可增加小组讨论环节'],
    },
    {
      id: '3', className: '软件工程2301班', grade: '2023级', major: '软件工程',
      studentCount: 48, teacher: '王建国', avgAttention: 90.8, avgParticipation: 82.1,
      attendanceRate: 94.5, handRaiseRate: 21.5, totalLessons: 148,
      status: '上课中', currentCourse: 'Web开发',
      behaviors: { positive: 68, negative: 12, interaction: 20, teacherGuide: 15 },
      profile: { avgScore: 80.2, activeLevel: 'A', riskLevel: '低' },
      suggestions: ['建议增加实践环节', '学生参与度有待提高'],
    },
    {
      id: '4', className: '人工智能2201班', grade: '2022级', major: '人工智能',
      studentCount: 38, teacher: '赵丽娜', avgAttention: 94.1, avgParticipation: 88.7,
      attendanceRate: 97.8, handRaiseRate: 28.3, totalLessons: 312,
      status: '上课中', currentCourse: '机器学习',
      behaviors: { positive: 82, negative: 5, interaction: 32, teacherGuide: 22 },
      profile: { avgScore: 85.6, activeLevel: 'A', riskLevel: '低' },
      suggestions: ['整体表现优秀', '可作为示范班级'],
    },
    {
      id: '5', className: '数据科学2202班', grade: '2022级', major: '数据科学与大数据技术',
      studentCount: 40, teacher: '陈伟东', avgAttention: 86.5, avgParticipation: 75.2,
      attendanceRate: 91.3, handRaiseRate: 15.8, totalLessons: 298,
      status: '课间', currentCourse: '-',
      behaviors: { positive: 0, negative: 0, interaction: 0, teacherGuide: 0 },
      profile: { avgScore: 76.8, activeLevel: 'B', riskLevel: '中' },
      suggestions: ['班级互动需加强', '部分学生出勤不稳定'],
    },
  ];

  const warningClasses = [
    { name: '网络工程2302班', issue: 'AI检测正面行为率仅62%，低头/转头行为频繁', level: 'high' },
    { name: '数据科学2201班', issue: '师生互动率持续下降，教师巡回指导不足', level: 'medium' },
    { name: '物联网2301班', issue: '举手回答率偏低，课堂参与积极性不足', level: 'low' },
  ];

  const classRanking = [
    { rank: 1, name: '人工智能2201班', positiveRate: 92.3, interactionRate: 68.5, teachingDiversity: 95.0 },
    { rank: 2, name: '计算机2301班', positiveRate: 89.8, interactionRate: 58.3, teachingDiversity: 88.0 },
    { rank: 3, name: '软件工程2301班', positiveRate: 87.5, interactionRate: 55.0, teachingDiversity: 82.0 },
    { rank: 4, name: '计算机2302班', positiveRate: 83.2, interactionRate: 48.6, teachingDiversity: 78.0 },
    { rank: 5, name: '数据科学2202班', positiveRate: 80.1, interactionRate: 42.0, teachingDiversity: 72.0 },
  ];

  // 课表数据
  interface ScheduleItem {
    course: string;
    teacher: string;
    className: string;
    room: string;
    type: string; // 理论/实验/实践
    weeks: string;
  }

  const weekDays = ['周一', '周二', '周三', '周四', '周五'];
  const periods = [
    { label: '第1-2节', time: '08:00-09:40' },
    { label: '第3-4节', time: '10:00-11:40' },
    { label: '第5-6节', time: '14:00-15:40' },
    { label: '第7-8节', time: '16:00-17:40' },
    { label: '第9-10节', time: '19:00-20:40' },
  ];

  const scheduleData: Record<string, Record<string, ScheduleItem | null>> = {
    '周一': {
      '第1-2节': { course: '数据结构', teacher: '张明华', className: '计算机2301班', room: '教学楼A-301', type: '理论', weeks: '1-16周' },
      '第3-4节': { course: '机器学习', teacher: '赵丽娜', className: '人工智能2201班', room: '实验楼B-205', type: '理论', weeks: '1-16周' },
      '第5-6节': { course: 'Web开发', teacher: '王建国', className: '软件工程2301班', room: '机房C-102', type: '实验', weeks: '1-14周' },
      '第7-8节': null,
      '第9-10节': null,
    },
    '周二': {
      '第1-2节': { course: '高等数学', teacher: '刘芳芳', className: '计算机2302班', room: '教学楼A-201', type: '理论', weeks: '1-18周' },
      '第3-4节': { course: '数据挖掘', teacher: '陈伟东', className: '数据科学2202班', room: '教学楼A-401', type: '理论', weeks: '1-16周' },
      '第5-6节': { course: '计算机网络', teacher: '张明华', className: '计算机2301班', room: '教学楼A-305', type: '理论', weeks: '3-16周' },
      '第7-8节': { course: '深度学习实验', teacher: '赵丽娜', className: '人工智能2201班', room: '实验楼B-301', type: '实验', weeks: '1-14周' },
      '第9-10节': null,
    },
    '周三': {
      '第1-2节': { course: '操作系统', teacher: '李雪梅', className: '计算机2302班', room: '教学楼A-303', type: '理论', weeks: '1-16周' },
      '第3-4节': { course: '软件工程导论', teacher: '王建国', className: '软件工程2301班', room: '教学楼A-502', type: '理论', weeks: '1-16周' },
      '第5-6节': null,
      '第7-8节': { course: '大数据技术', teacher: '陈伟东', className: '数据科学2202班', room: '机房C-201', type: '实验', weeks: '3-14周' },
      '第9-10节': null,
    },
    '周四': {
      '第1-2节': { course: '数据结构实验', teacher: '张明华', className: '计算机2301班', room: '机房C-101', type: '实验', weeks: '1-14周' },
      '第3-4节': { course: '计算机视觉', teacher: '赵丽娜', className: '人工智能2201班', room: '教学楼A-401', type: '理论', weeks: '1-16周' },
      '第5-6节': { course: 'Python程序设计', teacher: '李雪梅', className: '计算机2302班', room: '机房C-103', type: '实验', weeks: '1-16周' },
      '第7-8节': null,
      '第9-10节': { course: '创新创业讲座', teacher: '王建国', className: '软件工程2301班', room: '报告厅', type: '实践', weeks: '5,8,11,14周' },
    },
    '周五': {
      '第1-2节': { course: '线性代数', teacher: '刘芳芳', className: '人工智能2201班', room: '教学楼A-201', type: '理论', weeks: '1-18周' },
      '第3-4节': { course: '数据库原理', teacher: '张明华', className: '软件工程2301班', room: '教学楼A-306', type: '理论', weeks: '1-16周' },
      '第5-6节': { course: '统计学基础', teacher: '陈伟东', className: '数据科学2202班', room: '教学楼A-405', type: '理论', weeks: '1-16周' },
      '第7-8节': null,
      '第9-10节': null,
    },
  };

  const [scheduleDetail, setScheduleDetail] = useState<{ item: ScheduleItem; period: string; day: string } | null>(null);
  const [scheduleFilter, setScheduleFilter] = useState<string>('all');

  const typeColor: Record<string, string> = { '理论': '#3f7054', '实验': '#52c41a', '实践': '#722ed1' };

  const grades = ['all', '2023级', '2022级', '2021级'];

  const filteredClasses = classes.filter(c => {
    const matchSearch = c.className.includes(searchText) || c.major.includes(searchText) || c.teacher.includes(searchText);
    const matchGrade = selectedGrade === 'all' || c.grade === selectedGrade;
    return matchSearch && matchGrade;
  });

  const currentClass = selectedClass ? classes.find(c => c.id === selectedClass) : null;

  const columns = [
    {
      title: '班级',
      key: 'class',
      render: (_: unknown, record: ClassData) => (
        <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => setSelectedClass(record.id)}>
          <Avatar icon={<TeamOutlined />} style={{ marginRight: 8, backgroundColor: '#3f7054' }} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.className}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{record.major}</div>
          </div>
        </div>
      ),
    },
    { title: '年级', dataIndex: 'grade', key: 'grade', render: (v: string) => <Tag color="blue">{v}</Tag> },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (v: string) => <Tag color={v === '上课中' ? 'green' : 'default'}>{v}</Tag>,
    },
    { title: '人数', dataIndex: 'studentCount', key: 'studentCount', render: (v: number) => `${v}人` },
    { title: '班主任', dataIndex: 'teacher', key: 'teacher' },
    {
      title: '平均专注度',
      dataIndex: 'avgAttention',
      key: 'avgAttention',
      sorter: (a: ClassData, b: ClassData) => a.avgAttention - b.avgAttention,
      render: (v: number) => (
        <Progress percent={v} size="small" format={p => `${p}%`}
          strokeColor={v >= 90 ? '#52c41a' : v >= 80 ? '#3f7054' : '#faad14'} />
      ),
    },
    {
      title: '到课率',
      dataIndex: 'attendanceRate',
      key: 'attendanceRate',
      render: (v: number) => <span style={{ color: v >= 95 ? '#52c41a' : '#3f7054' }}>{v}%</span>,
    },
  ];

  const stats = {
    total: classes.length,
    totalStudents: classes.reduce((sum, c) => sum + c.studentCount, 0),
    avgAttention: (classes.reduce((sum, c) => sum + c.avgAttention, 0) / classes.length).toFixed(1),
    teaching: classes.filter(c => c.status === '上课中').length,
    topClass: classes.reduce((prev, curr) => prev.avgAttention > curr.avgAttention ? prev : curr),
  };

  return (
    <div>
      <h2 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <TeamOutlined style={{ color: '#3f7054' }} /> 班级管理
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 4 }}>班级信息、课表查询与教学数据分析</span>
      </h2>

      <Tabs defaultActiveKey="list" items={[
        {
          key: 'list',
          label: '班级列表',
          children: (
            <>
              <Row gutter={12} style={{ marginBottom: 16 }}>
                {[
                  { title: '班级总数', value: stats.total, suffix: '个', icon: <TeamOutlined />, color: '#3f7054', bg: '#f2f7f3' },
                  { title: '学生总数', value: stats.totalStudents, suffix: '人', icon: <BookOutlined />, color: '#722ed1', bg: '#f9f0ff' },
                  { title: '正在上课', value: stats.teaching, suffix: '个班', icon: <FireOutlined />, color: '#52c41a', bg: '#f6ffed' },
                  { title: '平均专注度', value: stats.avgAttention, suffix: '%', icon: <RiseOutlined />, color: '#faad14', bg: '#fffbe6' },
                ].map((item, i) => (
                  <Col span={6} key={i}>
                    <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: item.bg }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Statistic title={item.title} value={item.value} suffix={item.suffix} valueStyle={{ color: item.color, fontSize: 24 }} />
                        <div style={{ fontSize: 28, color: item.color, opacity: 0.3 }}>{item.icon}</div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>

              <Card style={{ marginBottom: 16 }}>
                <Row gutter={16}>
                  <Col span={8}>
                    <Input placeholder="搜索班级名称、专业或教师" prefix={<SearchOutlined />}
                      value={searchText} onChange={e => setSearchText(e.target.value)} />
                  </Col>
                  <Col span={6}>
                    <Select style={{ width: '100%' }} value={selectedGrade} onChange={setSelectedGrade}
                      options={grades.map(g => ({ value: g, label: g === 'all' ? '全部年级' : g }))} />
                  </Col>
                </Row>
              </Card>

              <Card>
                <Table columns={columns} dataSource={filteredClasses} rowKey="id" pagination={{ pageSize: 10 }} />
              </Card>
            </>
          ),
        },
        {
          key: 'detail',
          label: '班级详情',
          children: (
            <div>
              <Card size="small" style={{ marginBottom: 16 }}>
                <span style={{ fontWeight: 500, marginRight: 8 }}>选择班级：</span>
                <Select style={{ width: 280 }} placeholder="选择查看班级详情"
                  value={selectedClass} onChange={setSelectedClass}
                  options={classes.map(c => ({ value: c.id, label: `${c.className} - ${c.grade}` }))} />
              </Card>
              {currentClass && (
                <>
                  {/* 基本信息 + 状态 */}
                  <Row gutter={12} style={{ marginBottom: 16 }}>
                    <Col span={6}>
                      <Card size="small" style={{ borderLeft: '3px solid #3f7054', background: '#f2f7f3' }}>
                        <Statistic title="班级" value={currentClass.className} valueStyle={{ fontSize: 18, color: '#3f7054' }} />
                        <div style={{ marginTop: 4 }}><Tag color="blue">{currentClass.grade}</Tag><Tag>{currentClass.major}</Tag></div>
                      </Card>
                    </Col>
                    {[
                      { label: '学生人数', value: currentClass.studentCount, suffix: '人', color: '#722ed1' },
                      { label: '到课率', value: currentClass.attendanceRate, suffix: '%', color: '#52c41a' },
                      { label: '抬头率', value: currentClass.avgAttention, suffix: '%', color: '#3f7054' },
                      { label: '举手率', value: currentClass.handRaiseRate, suffix: '%', color: '#faad14' },
                      { label: '参与率', value: currentClass.avgParticipation, suffix: '%', color: '#1890ff' },
                    ].map((item, i) => (
                      <Col span={3} key={i}>
                        <Card size="small" style={{ textAlign: 'center', borderLeft: `3px solid ${item.color}` }}>
                          <div style={{ fontSize: 20, fontWeight: 700, color: item.color }}>{item.value}{item.suffix}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>{item.label}</div>
                        </Card>
                      </Col>
                    ))}
                    <Col span={3}>
                      <Card size="small" style={{ textAlign: 'center', borderLeft: `3px solid ${currentClass.profile.riskLevel === '低' ? '#52c41a' : '#faad14'}` }}>
                        <div style={{ fontSize: 20, fontWeight: 700, color: currentClass.profile.riskLevel === '低' ? '#52c41a' : '#faad14' }}>{currentClass.profile.riskLevel}风险</div>
                        <div style={{ fontSize: 11, color: '#999' }}>风险等级</div>
                      </Card>
                    </Col>
                  </Row>

                  {/* 七源数据 */}
                  <Card title={<><RadarChartOutlined style={{ color: '#3f7054' }} /> 七源数据分析</>} size="small" style={{ marginBottom: 16 }}>
                    <SevenSourceAnalysis data={getClassSevenSourceData(currentClass.className)} title="" compact />
                  </Card>

                  {/* 学生状态分析 */}
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={12}>
                      <Card title={<><EyeOutlined style={{ color: '#3f7054' }} /> 学生状态分析（摄像头行为数据）</>} size="small">
                        <Row gutter={8}>
                          {[
                            { label: '正面行为', value: currentClass.behaviors.positive, color: '#52c41a' },
                            { label: '负面行为', value: currentClass.behaviors.negative, color: '#ff4d4f' },
                            { label: '师生互动', value: currentClass.behaviors.interaction, color: '#3f7054' },
                            { label: '教师指导', value: currentClass.behaviors.teacherGuide, color: '#faad14' },
                          ].map(b => (
                            <Col span={12} key={b.label}>
                              <div style={{ marginBottom: 12 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                  <span style={{ fontSize: 12 }}>{b.label}</span>
                                  <span style={{ fontWeight: 600, color: b.color }}>{b.value}%</span>
                                </div>
                                <Progress percent={b.value} size="small" strokeColor={b.color} showInfo={false} />
                              </div>
                            </Col>
                          ))}
                        </Row>
                        <Descriptions column={2} size="small" style={{ marginTop: 8 }}>
                          <Descriptions.Item label="出勤率">{currentClass.attendanceRate}%</Descriptions.Item>
                          <Descriptions.Item label="抬头率">{currentClass.avgAttention}%</Descriptions.Item>
                          <Descriptions.Item label="举手次数">{(currentClass.handRaiseRate * currentClass.studentCount / 100).toFixed(1)}次/课</Descriptions.Item>
                          <Descriptions.Item label="活跃等级"><Tag color="blue">{currentClass.profile.activeLevel}</Tag></Descriptions.Item>
                        </Descriptions>
                      </Card>
                    </Col>
                    <Col span={12}>
                      <Card title={<><BulbOutlined style={{ color: '#faad14' }} /> 教师管理建议</>} size="small">
                        {currentClass.suggestions.map((s, i) => (
                          <div key={i} style={{
                            marginBottom: 8, padding: '8px 12px', borderRadius: 6,
                            background: i === 0 ? '#fffbe6' : '#f2f7f3',
                            borderLeft: `3px solid ${i === 0 ? '#faad14' : '#3f7054'}`,
                            fontSize: 13, color: '#555', lineHeight: 1.6,
                          }}>
                            <strong>{i === 0 ? '⚠️ 重点关注：' : `建议${i + 1}：`}</strong>{s}
                          </div>
                        ))}
                        {currentClass.behaviors.negative > 10 && (
                          <div style={{
                            marginTop: 8, padding: '8px 12px', borderRadius: 6,
                            background: '#fff1f0', borderLeft: '3px solid #ff4d4f',
                            fontSize: 13, color: '#555', lineHeight: 1.6,
                          }}>
                            <strong>🚨 预警：</strong>该班级近一周负面行为率（{currentClass.behaviors.negative}%）偏高，建议加强课堂纪律管理，关注后排学生状态。
                          </div>
                        )}
                        <div style={{ marginTop: 12, textAlign: 'center' }}>
                          <Button type="primary" icon={<BarChartOutlined />} size="large"
                            style={{ background: 'linear-gradient(135deg, #3f7054, #2d5240)', borderColor: '#3f7054', borderRadius: 8, fontWeight: 600, height: 42, boxShadow: '0 4px 12px rgba(63,112,84,0.35)' }}
                            onClick={() => navigate(`/ai-diagnosis?type=classroom&target=${encodeURIComponent(currentClass.className)}`)}>
                            生成AI班级赋分诊断报告
                          </Button>
                        </div>
                      </Card>
                    </Col>
                  </Row>
                </>
              )}
              {!currentClass && (
                <Card style={{ textAlign: 'center', padding: 60, color: '#999' }}>
                  <TeamOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 12 }} />
                  <div style={{ fontSize: 16, marginBottom: 4 }}>请选择班级查看详情</div>
                  <div>选择班级后将展示七源数据、学生状态分析与管理建议</div>
                </Card>
              )}
            </div>
          ),
        },
        {
          key: 'ranking',
          label: <><TrophyOutlined /> 排名与预警</>,
          children: (
            <Row gutter={16}>
              <Col span={14}>
                <Card title={<><BarChartOutlined /> 班级教学质量排名 TOP5</>} size="small" style={{ marginBottom: 16 }}>
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                      legend: { data: ['正面行为率', '师生互动率', '教学多样性'], top: 0 },
                      grid: { left: 120, right: 30, top: 35, bottom: 10 },
                      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
                      yAxis: { type: 'category', data: [...classRanking].reverse().map(c => c.name), axisLabel: { fontSize: 12 } },
                      series: [
                        { name: '正面行为率', type: 'bar', data: [...classRanking].reverse().map(c => c.positiveRate), barWidth: 12, itemStyle: { color: '#3f7054', borderRadius: [0, 4, 4, 0] } },
                        { name: '师生互动率', type: 'bar', data: [...classRanking].reverse().map(c => c.interactionRate), barWidth: 12, itemStyle: { color: '#52c41a', borderRadius: [0, 4, 4, 0] } },
                        { name: '教学多样性', type: 'bar', data: [...classRanking].reverse().map(c => c.teachingDiversity), barWidth: 12, itemStyle: { color: '#faad14', borderRadius: [0, 4, 4, 0] } },
                      ],
                    }}
                    style={{ height: 240 }}
                  />
                </Card>
                <Card title={<><BarChartOutlined /> 各班级综合能力雷达对比</>} size="small">
                  <ReactECharts
                    option={{
                      tooltip: {},
                      legend: { data: ['人工智能2201班', '计算机2301班', '软件工程2301班'], top: 0 },
                      radar: {
                        indicator: [
                          { name: '正面行为率', max: 100 }, { name: '阅读书写率', max: 100 },
                          { name: '举手回答率', max: 100 }, { name: '课堂纪律度', max: 100 },
                          { name: '师生互动率', max: 100 }, { name: '教学指导率', max: 100 },
                        ],
                        radius: '60%',
                      },
                      series: [{
                        type: 'radar',
                        data: [
                          { value: [92.3, 85.6, 78.5, 95.2, 68.5, 45.0], name: '人工智能2201班', areaStyle: { color: 'rgba(63,112,84,0.15)' }, lineStyle: { color: '#3f7054' }, itemStyle: { color: '#3f7054' } },
                          { value: [89.8, 82.3, 72.0, 92.0, 58.3, 38.0], name: '计算机2301班', areaStyle: { color: 'rgba(82,196,26,0.15)' }, lineStyle: { color: '#52c41a' }, itemStyle: { color: '#52c41a' } },
                          { value: [87.5, 80.1, 68.5, 90.0, 55.0, 32.0], name: '软件工程2301班', areaStyle: { color: 'rgba(250,173,20,0.15)' }, lineStyle: { color: '#faad14' }, itemStyle: { color: '#faad14' } },
                        ],
                      }],
                    }}
                    style={{ height: 280 }}
                  />
                </Card>
              </Col>
              <Col span={10}>
                <Card title={<><WarningOutlined style={{ color: '#ff4d4f' }} /> 预警班级</>} size="small" style={{ marginBottom: 16 }}>
                  {warningClasses.map((w, i) => (
                    <div key={i} style={{
                      marginBottom: 10, padding: '10px 12px', borderRadius: 6,
                      background: w.level === 'high' ? '#fff1f0' : w.level === 'medium' ? '#fffbe6' : '#f6ffed',
                      borderLeft: `3px solid ${w.level === 'high' ? '#ff4d4f' : w.level === 'medium' ? '#faad14' : '#52c41a'}`,
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600 }}>{w.name}</span>
                        <Tag color={w.level === 'high' ? 'red' : w.level === 'medium' ? 'orange' : 'green'}>
                          {w.level === 'high' ? '高危' : w.level === 'medium' ? '中危' : '低危'}
                        </Tag>
                      </div>
                      <div style={{ color: '#666', fontSize: 12, marginTop: 4 }}>{w.issue}</div>
                    </div>
                  ))}
                </Card>
                <Card title={<><TrophyOutlined style={{ color: '#faad14' }} /> 排名明细</>} size="small">
                  <Table size="small" pagination={false} dataSource={classRanking} rowKey="rank"
                    columns={[
                      { title: '排名', dataIndex: 'rank', width: 50, render: (v: number) => (
                        <span style={{ fontWeight: 700, color: v <= 3 ? '#faad14' : '#999' }}>{v <= 3 ? ['🥇','🥈','🥉'][v-1] : v}</span>
                      )},
                      { title: '班级', dataIndex: 'name' },
                      { title: '正面行为率', dataIndex: 'positiveRate', render: (v: number) => <span style={{ color: v >= 90 ? '#52c41a' : '#3f7054', fontWeight: 600 }}>{v}%</span> },
                      { title: '互动率', dataIndex: 'interactionRate', render: (v: number) => <span style={{ color: v >= 60 ? '#52c41a' : '#3f7054', fontWeight: 600 }}>{v}%</span> },
                    ]} />
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'schedule',
          label: <><CalendarOutlined /> 课表查询</>,
          children: (
            <>
              <Card size="small" style={{ marginBottom: 16 }}>
                <Row gutter={16} align="middle">
                  <Col>
                    <span style={{ marginRight: 8, fontWeight: 500 }}>按班级筛选：</span>
                    <Select style={{ width: 200 }} value={scheduleFilter} onChange={setScheduleFilter}
                      options={[
                        { value: 'all', label: '全部班级' },
                        ...classes.map(c => ({ value: c.className, label: c.className })),
                      ]} />
                  </Col>
                  <Col>
                    <Tag icon={<ScheduleOutlined />} color="blue" style={{ fontSize: 13, padding: '2px 12px' }}>
                      点击课程单元格查看详细信息
                    </Tag>
                  </Col>
                  <Col style={{ marginLeft: 'auto' }}>
                    <Tag color="#3f7054">理论课</Tag>
                    <Tag color="#52c41a">实验课</Tag>
                    <Tag color="#722ed1">实践课</Tag>
                  </Col>
                </Row>
              </Card>

              <Card bodyStyle={{ padding: 0, overflow: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                  <thead>
                    <tr>
                      <th style={{ width: 100, padding: '12px 8px', background: '#fafafa', borderBottom: '2px solid #f0f0f0', fontWeight: 600, textAlign: 'center', color: '#333' }}>
                        <ClockCircleOutlined style={{ marginRight: 4 }} />时间
                      </th>
                      {weekDays.map(day => (
                        <th key={day} style={{ padding: '12px 8px', background: '#fafafa', borderBottom: '2px solid #f0f0f0', fontWeight: 600, textAlign: 'center', color: '#333' }}>
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {periods.map((period, pIdx) => (
                      <tr key={period.label}>
                        <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0', textAlign: 'center', background: '#fafafa', verticalAlign: 'middle' }}>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{period.label}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>{period.time}</div>
                        </td>
                        {weekDays.map(day => {
                          const item = scheduleData[day]?.[period.label];
                          const show = item && (scheduleFilter === 'all' || item.className === scheduleFilter);
                          return (
                            <td key={day} style={{ padding: 4, borderBottom: '1px solid #f0f0f0', borderLeft: '1px solid #f5f5f5', verticalAlign: 'top', height: 90 }}>
                              {show ? (
                                <Tooltip title="点击查看详情">
                                  <div
                                    onClick={() => setScheduleDetail({ item, period: period.label, day })}
                                    style={{
                                      background: `${typeColor[item.type]}08`,
                                      border: `1px solid ${typeColor[item.type]}30`,
                                      borderLeft: `3px solid ${typeColor[item.type]}`,
                                      borderRadius: 6,
                                      padding: '8px 10px',
                                      cursor: 'pointer',
                                      height: '100%',
                                      transition: 'all 0.2s',
                                      position: 'relative',
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 2px 8px ${typeColor[item.type]}25`; e.currentTarget.style.background = `${typeColor[item.type]}12`; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.background = `${typeColor[item.type]}08`; }}
                                  >
                                    <div style={{ fontWeight: 600, fontSize: 13, color: '#333', marginBottom: 4 }}>{item.course}</div>
                                    <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>
                                      <UserOutlined style={{ fontSize: 10, marginRight: 3 }} />{item.teacher}
                                    </div>
                                    <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>
                                      <TeamOutlined style={{ fontSize: 10, marginRight: 3 }} />{item.className}
                                    </div>
                                    <div style={{ fontSize: 10, color: '#aaa' }}>
                                      <EnvironmentOutlined style={{ fontSize: 10, marginRight: 3 }} />{item.room}
                                    </div>
                                    <Tag color={typeColor[item.type]} style={{ position: 'absolute', top: 4, right: 4, fontSize: 10, lineHeight: '16px', padding: '0 4px', margin: 0 }}>
                                      {item.type}
                                    </Tag>
                                  </div>
                                </Tooltip>
                              ) : (
                                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e0e0e0', fontSize: 12 }}>
                                  {item && scheduleFilter !== 'all' ? '' : (item ? '' : '—')}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>

              <Modal
                title={<><ScheduleOutlined style={{ color: '#3f7054', marginRight: 8 }} />课程详细信息</>}
                open={!!scheduleDetail}
                onCancel={() => setScheduleDetail(null)}
                footer={null}
                width={480}
              >
                {scheduleDetail && (
                  <div>
                    <div style={{ background: `${typeColor[scheduleDetail.item.type]}08`, borderRadius: 8, padding: 20, marginBottom: 16, borderLeft: `4px solid ${typeColor[scheduleDetail.item.type]}` }}>
                      <h3 style={{ margin: 0, fontSize: 20, color: '#333' }}>{scheduleDetail.item.course}</h3>
                      <Tag color={typeColor[scheduleDetail.item.type]} style={{ marginTop: 8 }}>{scheduleDetail.item.type}课</Tag>
                    </div>
                    <Descriptions column={1} bordered size="small" labelStyle={{ width: 100, fontWeight: 500 }}>
                      <Descriptions.Item label={<><CalendarOutlined /> 上课时间</>}>
                        {scheduleDetail.day} {scheduleDetail.period}（{periods.find(p => p.label === scheduleDetail.period)?.time}）
                      </Descriptions.Item>
                      <Descriptions.Item label={<><UserOutlined /> 授课教师</>}>
                        {scheduleDetail.item.teacher}
                      </Descriptions.Item>
                      <Descriptions.Item label={<><TeamOutlined /> 上课班级</>}>
                        {scheduleDetail.item.className}
                      </Descriptions.Item>
                      <Descriptions.Item label={<><EnvironmentOutlined /> 教室地点</>}>
                        {scheduleDetail.item.room}
                      </Descriptions.Item>
                      <Descriptions.Item label={<><ClockCircleOutlined /> 教学周次</>}>
                        {scheduleDetail.item.weeks}
                      </Descriptions.Item>
                      <Descriptions.Item label={<><BookOutlined /> 课程类型</>}>
                        <Tag color={typeColor[scheduleDetail.item.type]}>{scheduleDetail.item.type}课</Tag>
                      </Descriptions.Item>
                    </Descriptions>
                    <div style={{ marginTop: 20, textAlign: 'center' }}>
                      <div
                        onClick={() => { setScheduleDetail(null); navigate(`/classroom-monitor?class=${encodeURIComponent(scheduleDetail.item.className)}&course=${encodeURIComponent(scheduleDetail.item.course)}`); }}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 8,
                          padding: '10px 24px', borderRadius: 8, cursor: 'pointer',
                          background: 'linear-gradient(135deg, #3f7054, #2d5240)',
                          color: '#fff', fontWeight: 600, fontSize: 14,
                          boxShadow: '0 4px 12px rgba(63,112,84,0.35)',
                          transition: 'all 0.3s',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(63,112,84,0.5)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(63,112,84,0.35)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                      >
                        <BarChartOutlined /> 查看本班班级教学质量监控
                      </div>
                    </div>
                  </div>
                )}
              </Modal>
            </>
          ),
        },
      ]} />
    </div>
  );
};

export default ClassManage;
