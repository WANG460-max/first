import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { Card, Row, Col, Table, Tag, Button, Input, Modal, Form, Select, message, Avatar, Descriptions, Space, Statistic, Badge, Tooltip, Rate, Progress, Tabs, Timeline, Spin } from 'antd';
import {
  UserOutlined, PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  PhoneOutlined, MailOutlined, TrophyOutlined, TeamOutlined, FileTextOutlined,
  CheckCircleOutlined, EyeOutlined, BarChartOutlined, FireOutlined, StarOutlined,
  BookOutlined, RiseOutlined, ExclamationCircleOutlined, RobotOutlined, BulbOutlined,
  AlertOutlined, SafetyCertificateOutlined, FallOutlined, AudioOutlined,
  RadarChartOutlined, ExperimentOutlined, DashboardOutlined,
} from '@ant-design/icons';
import { getTeacherLatestVoiceAnalysis } from '../services/voiceService';
import type { VoiceAnalysisResult } from '../mock/voiceMock';
import EmotionDashboard from '../components/EmotionDashboard';
import SevenSourceAnalysis from '../components/SevenSourceAnalysis';
import { getTeacherSevenSourceData } from '../mock/sevenSourceMock';
import AIDiagnosis from './AIDiagnosis';
import Detection from './Detection';
import VoiceEmotion from './VoiceEmotion';

const TeacherManage: React.FC = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);
  const [voiceData, setVoiceData] = useState<VoiceAnalysisResult | null>(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedClassDate, setSelectedClassDate] = useState<string | null>(null);
  const [form] = Form.useForm();

  const teacherList = [
    {
      id: '1', name: '王建华', gender: '男', age: 42, title: '教授', degree: '博士',
      dept: '计算机学院', phone: '138****1001', email: 'wjh@edu.cn',
      courses: ['数据结构', '算法设计'], isNew: false,
      status: 'active', joinDate: '2015-09-01',
      totalClasses: 256, thisTermClasses: 48, avgAttention: 91.2, avgParticipation: 84.5,
      rating: 4.8, studentCount: 180,
      profile: { teaching: 92, interaction: 85, innovation: 88, research: 90, management: 86 },
      aiComment: '王建华教授教学经验丰富，班级节奏把控优秀，学生专注度持续保持高位。数据结构课程讲解深入浅出，善于用实际案例引导学生思考。',
      aiSuggestion: '建议适当增加班级互动环节，可引入翻转班级模式进一步提升学生参与度。',
      recentEvals: [
        { date: '2026-01-28', course: '数据结构', attention: 93, participation: 86, result: '优秀' },
        { date: '2026-01-25', course: '算法设计', attention: 89, participation: 82, result: '良好' },
        { date: '2026-01-22', course: '数据结构', attention: 92, participation: 85, result: '优秀' },
      ],
    },
    {
      id: '2', name: '李雪梅', gender: '女', age: 38, title: '副教授', degree: '博士',
      dept: '计算机学院', phone: '139****2002', email: 'lxm@edu.cn',
      courses: ['操作系统', '计算机组成原理'], isNew: false,
      status: 'active', joinDate: '2018-03-15',
      totalClasses: 189, thisTermClasses: 42, avgAttention: 88.5, avgParticipation: 79.8,
      rating: 4.5, studentCount: 150,
      profile: { teaching: 88, interaction: 80, innovation: 82, research: 86, management: 84 },
      aiComment: '李雪梅副教授班级教学扎实，操作系统课程内容体系完善。班级管理规范，学生行为表现良好。',
      aiSuggestion: '参与度有提升空间，建议增加随堂练习和小组讨论环节，课件可融入更多可视化内容。',
      recentEvals: [
        { date: '2026-01-29', course: '操作系统', attention: 87, participation: 78, result: '良好' },
        { date: '2026-01-26', course: '计算机组成原理', attention: 90, participation: 81, result: '优秀' },
      ],
    },
    {
      id: '3', name: '张明远', gender: '男', age: 35, title: '副教授', degree: '博士',
      dept: '软件学院', phone: '137****3003', email: 'zmy@edu.cn',
      courses: ['软件工程', 'Web开发'], isNew: false,
      status: 'active', joinDate: '2019-09-01',
      totalClasses: 156, thisTermClasses: 38, avgAttention: 92.8, avgParticipation: 88.2,
      rating: 4.9, studentCount: 160,
      profile: { teaching: 94, interaction: 92, innovation: 95, research: 85, management: 88 },
      aiComment: '张明远副教授教学创新能力突出，班级互动设计精巧，学生参与度全院最高。善于结合工程实践，项目驱动教学效果显著。',
      aiSuggestion: '教学表现全面优秀，建议分享教学经验，担任青年教师导师。可考虑申报教学成果奖。',
      recentEvals: [
        { date: '2026-01-28', course: '软件工程', attention: 94, participation: 90, result: '优秀' },
        { date: '2026-01-25', course: 'Web开发', attention: 91, participation: 86, result: '优秀' },
        { date: '2026-01-22', course: '软件工程', attention: 93, participation: 89, result: '优秀' },
      ],
    },
    {
      id: '4', name: '赵丽娜', gender: '女', age: 40, title: '教授', degree: '博士',
      dept: '人工智能学院', phone: '136****4004', email: 'zln@edu.cn',
      courses: ['机器学习', '深度学习'], isNew: false,
      status: 'active', joinDate: '2017-03-01',
      totalClasses: 212, thisTermClasses: 44, avgAttention: 94.1, avgParticipation: 86.7,
      rating: 4.7, studentCount: 140,
      profile: { teaching: 93, interaction: 87, innovation: 91, research: 96, management: 85 },
      aiComment: '赵丽娜教授专业功底深厚，班级专注度全校最高。机器学习课程前沿性强，学生学习兴趣浓厚。科研能力突出。',
      aiSuggestion: '建议在班级管理方面进一步精细化，可增设课后答疑时间以提升学生满意度。',
      recentEvals: [
        { date: '2026-01-29', course: '机器学习', attention: 95, participation: 88, result: '优秀' },
        { date: '2026-01-26', course: '深度学习', attention: 93, participation: 85, result: '优秀' },
      ],
    },
    {
      id: '5', name: '陈伟东', gender: '男', age: 45, title: '教授', degree: '博士',
      dept: '数据科学学院', phone: '135****5005', email: 'cwd@edu.cn',
      courses: ['概率论', '数据挖掘'], isNew: false,
      status: 'active', joinDate: '2014-09-01',
      totalClasses: 298, thisTermClasses: 46, avgAttention: 86.5, avgParticipation: 75.2,
      rating: 4.3, studentCount: 170, warning: true,
      profile: { teaching: 85, interaction: 72, innovation: 75, research: 88, management: 82 },
      aiComment: '陈伟东教授教学经验丰富但班级互动偏少，概率论课程理论性强，部分学生反馈难以跟上节奏。参与度指标低于校均值。',
      aiSuggestion: '⚠️ 需重点关注：1）增加班级互动频次，每15分钟设置一次互动环节；2）简化理论推导过程，增加直观案例；3）建议参加教学方法培训。',
      recentEvals: [
        { date: '2026-01-28', course: '概率论', attention: 85, participation: 73, result: '良好' },
        { date: '2026-01-25', course: '数据挖掘', attention: 88, participation: 77, result: '良好' },
      ],
    },
    {
      id: '6', name: '刘芳', gender: '女', age: 27, title: '讲师', degree: '硕士',
      dept: '计算机学院', phone: '133****6006', email: 'lf@edu.cn',
      courses: ['C语言程序设计', '数据库原理'], isNew: true,
      status: 'active', joinDate: '2024-09-01',
      totalClasses: 48, thisTermClasses: 36, avgAttention: 83.2, avgParticipation: 72.5,
      rating: 4.1, studentCount: 200, warning: true,
      profile: { teaching: 78, interaction: 70, innovation: 72, research: 68, management: 75 },
      aiComment: '刘芳老师为新进教师，教学热情高但经验不足。班级控场能力有待加强，学生专注度和参与度均低于校均值。部分课程内容组织需优化。',
      aiSuggestion: '⚠️ 新进教师培养建议：1）安排王建华教授为教学导师，每周听课1次；2）参加教师教学能力提升培训；3）优化课件设计，增加互动环节；4）建立定期教学反思机制。',
      trainingSuggestions: [
        { phase: '第1-4周', task: '跟随导师听课学习', detail: '每周旁听王建华教授《数据结构》课程1次，学习班级管理和教学方法' },
        { phase: '第5-8周', task: '教学方法培训', detail: '参加学校组织的"新教师教学能力提升"系列培训，重点学习互动式教学设计' },
        { phase: '第9-12周', task: '课件与教案优化', detail: '在导师指导下重新设计C语言课程教案，增加可视化内容和随堂练习' },
        { phase: '第13-16周', task: '教学实践与反馈', detail: '独立授课并录制教学视频，由导师组进行评价和改进建议' },
      ],
      recentEvals: [
        { date: '2026-01-29', course: 'C语言程序设计', attention: 82, participation: 70, result: '一般' },
        { date: '2026-01-26', course: '数据库原理', attention: 84, participation: 74, result: '良好' },
      ],
    },
    {
      id: '7', name: '孙浩然', gender: '男', age: 29, title: '讲师', degree: '博士',
      dept: '人工智能学院', phone: '132****8008', email: 'shr@edu.cn',
      courses: ['Python程序设计', '计算机视觉'], isNew: true,
      status: 'active', joinDate: '2025-03-01',
      totalClasses: 24, thisTermClasses: 24, avgAttention: 85.6, avgParticipation: 78.3,
      rating: 4.2, studentCount: 120,
      profile: { teaching: 80, interaction: 78, innovation: 82, research: 85, management: 72 },
      aiComment: '孙浩然老师科研背景较强，Python课程与前沿技术结合较好。作为新教师，教学组织能力正在快速提升，但班级管理仍需加强。',
      aiSuggestion: '新进教师培养建议：1）安排赵丽娜教授为教学导师；2）发挥科研优势，将研究成果融入教学；3）加强时间管理和班级节奏把控。',
      trainingSuggestions: [
        { phase: '第1-4周', task: '导师指导听课', detail: '每周旁听赵丽娜教授《机器学习》课程，学习班级组织和时间管理' },
        { phase: '第5-8周', task: '教学技能提升', detail: '参加微格教学训练，录制5分钟教学片段并接受点评' },
        { phase: '第9-12周', task: '科研融入教学', detail: '将计算机视觉科研成果转化为教学案例，提升课程前沿性' },
        { phase: '第13-16周', task: '独立教学评估', detail: '完成一轮完整教学周期，进行学生满意度调查和教学效果评估' },
      ],
      recentEvals: [
        { date: '2026-01-28', course: 'Python程序设计', attention: 86, participation: 79, result: '良好' },
        { date: '2026-01-25', course: '计算机视觉', attention: 85, participation: 77, result: '良好' },
      ],
    },
  ];

  const filteredList = teacherList.filter(t =>
    t.name.includes(searchText) || t.dept.includes(searchText) || t.courses.some(c => c.includes(searchText))
  );

  const activeTeachers = teacherList.filter(t => t.status === 'active');
  const warningTeachers = teacherList.filter(t => (t as any).warning);
  const newTeachers = teacherList.filter(t => t.isNew);

  const getCompositeScore = (t: any) => +(t.avgAttention * 0.3 + t.avgParticipation * 0.25 + t.rating * 20 * 0.25 + (t.profile?.teaching || 80) * 0.2).toFixed(1);

  const showDetail = (record: any) => {
    setSelectedTeacher(record);
    setDetailModalVisible(true);
    setVoiceData(null);
    setVoiceLoading(true);
    setSelectedCourse(null);
    setSelectedClassDate(null);
    getTeacherLatestVoiceAnalysis(record.id)
      .then(setVoiceData)
      .catch(() => {})
      .finally(() => setVoiceLoading(false));
  };

  const handleAdd = () => {
    form.validateFields().then(() => {
      message.success('教师添加成功');
      setAddModalVisible(false);
      form.resetFields();
    });
  };

  const columns = [
    {
      title: '教师信息', key: 'info', width: 200,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar size={36} style={{ background: record.gender === '男' ? '#3f7054' : '#eb2f96', flexShrink: 0 }}>
            {record.name.charAt(0)}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600 }}>
              {record.name}
              {record.isNew && <Tag color="orange" style={{ marginLeft: 4, fontSize: 10 }}>新进</Tag>}
              {(record as any).warning && <Tag color="red" style={{ marginLeft: 4, fontSize: 10 }}>预警</Tag>}
            </div>
            <div style={{ fontSize: 12, color: '#999' }}>{record.title} · {record.dept}</div>
          </div>
        </div>
      ),
    },
    { title: '授课课程', dataIndex: 'courses', width: 180, render: (v: string[]) => v.map(c => <Tag key={c} color="blue" style={{ marginBottom: 2 }}>{c}</Tag>) },
    { title: '综合得分', key: 'composite', width: 100, sorter: (a: any, b: any) => getCompositeScore(a) - getCompositeScore(b), defaultSortOrder: 'descend' as const,
      render: (_: any, record: any) => {
        const s = getCompositeScore(record);
        return <Tag color={s >= 88 ? 'green' : s >= 82 ? 'blue' : 'orange'} style={{ fontWeight: 700 }}>{s}分</Tag>;
      },
    },
    { title: '专注度', dataIndex: 'avgAttention', width: 120, sorter: (a: any, b: any) => a.avgAttention - b.avgAttention,
      render: (v: number) => <Progress percent={v} size="small" format={p => `${p}%`} strokeColor={v >= 90 ? '#52c41a' : v >= 80 ? '#3f7054' : '#faad14'} style={{ width: 100 }} />,
    },
    { title: '评分', dataIndex: 'rating', width: 80, render: (v: number) => <span style={{ color: '#faad14', fontWeight: 600 }}>{v}</span> },
    { title: '状态', dataIndex: 'status', width: 80, filters: [{ text: '在任', value: 'active' }, { text: '离任', value: 'inactive' }], onFilter: (value: any, record: any) => record.status === value,
      render: (v: string) => <Badge status={v === 'active' ? 'success' : 'default'} text={v === 'active' ? '在任' : '离任'} />,
    },
    { title: '操作', key: 'action', width: 100,
      render: (_: any, record: any) => (
        <Space>
          <Tooltip title="查看详情"><Button type="link" size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>详情</Button></Tooltip>
          <Tooltip title="编辑"><Button type="link" size="small" icon={<EditOutlined />} /></Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}><UserOutlined style={{ marginRight: 8, color: '#3f7054' }} />教师管理</h2>

      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '教师总数', value: teacherList.length, suffix: '人', icon: <TeamOutlined />, color: '#3f7054', bg: '#f2f7f3' },
          { title: '在任教师', value: activeTeachers.length, suffix: '人', icon: <CheckCircleOutlined />, color: '#52c41a', bg: '#f6ffed' },
          { title: '预警教师', value: warningTeachers.length, suffix: '人', icon: <AlertOutlined />, color: '#ff4d4f', bg: '#fff1f0' },
          { title: '新进教师', value: newTeachers.length, suffix: '人', icon: <StarOutlined />, color: '#faad14', bg: '#fffbe6' },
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

      <Tabs defaultActiveKey="list" items={[
        {
          key: 'list',
          label: <><TeamOutlined /> 教师列表</>,
          children: (
            <>
              <Card size="small" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Input placeholder="搜索教师姓名、学院或课程..." prefix={<SearchOutlined />} style={{ width: 320 }} value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalVisible(true)}>添加教师</Button>
                </div>
              </Card>
              <Card size="small">
                <Table dataSource={filteredList} columns={columns} rowKey="id" size="middle" pagination={{ pageSize: 10, showTotal: total => `共 ${total} 位教师` }} />
              </Card>
            </>
          ),
        },
        {
          key: 'ranking',
          label: <><TrophyOutlined /> 综合排名</>,
          children: (
            <Row gutter={16}>
              <Col span={14}>
                <Card title={<><TrophyOutlined /> 教师综合排名（多维度评分）</>} size="small" style={{ marginBottom: 16 }}>
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                      legend: { data: ['专注度(30%)', '参与度(25%)', '教学评分(25%)', '教学能力(20%)'], top: 0, textStyle: { fontSize: 10 } },
                      grid: { left: 80, right: 20, top: 40, bottom: 10 },
                      xAxis: { type: 'value', max: 100 },
                      yAxis: { type: 'category', data: [...activeTeachers].sort((a, b) => getCompositeScore(a) - getCompositeScore(b)).map(t => t.name) },
                      series: [
                        { name: '专注度(30%)', type: 'bar', stack: 'total', data: [...activeTeachers].sort((a, b) => getCompositeScore(a) - getCompositeScore(b)).map(t => +(t.avgAttention * 0.3).toFixed(1)), barWidth: 18, itemStyle: { color: '#3f7054' } },
                        { name: '参与度(25%)', type: 'bar', stack: 'total', data: [...activeTeachers].sort((a, b) => getCompositeScore(a) - getCompositeScore(b)).map(t => +(t.avgParticipation * 0.25).toFixed(1)), itemStyle: { color: '#52c41a' } },
                        { name: '教学评分(25%)', type: 'bar', stack: 'total', data: [...activeTeachers].sort((a, b) => getCompositeScore(a) - getCompositeScore(b)).map(t => +(t.rating * 20 * 0.25).toFixed(1)), itemStyle: { color: '#faad14' } },
                        { name: '教学能力(20%)', type: 'bar', stack: 'total', data: [...activeTeachers].sort((a, b) => getCompositeScore(a) - getCompositeScore(b)).map(t => +((t.profile?.teaching || 80) * 0.2).toFixed(1)), itemStyle: { color: '#722ed1', borderRadius: [0, 4, 4, 0] } },
                      ],
                    }}
                    style={{ height: 300 }}
                  />
                </Card>
                <Card title={<><RiseOutlined /> 教师专注度趋势（近4周）</>} size="small">
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis' },
                      legend: { data: activeTeachers.slice(0, 4).map(t => t.name), top: 0 },
                      grid: { left: 45, right: 15, top: 35, bottom: 25 },
                      xAxis: { type: 'category', data: ['第5周', '第6周', '第7周', '第8周'], boundaryGap: false },
                      yAxis: { type: 'value', min: 75, max: 100, axisLabel: { formatter: '{value}%' } },
                      series: [
                        { name: '王建华', type: 'line', smooth: true, data: [89, 90, 91, 91.2], lineStyle: { width: 2 }, itemStyle: { color: '#3f7054' } },
                        { name: '李雪梅', type: 'line', smooth: true, data: [86, 87, 88, 88.5], lineStyle: { width: 2 }, itemStyle: { color: '#52c41a' } },
                        { name: '张明远', type: 'line', smooth: true, data: [90, 91, 92, 92.8], lineStyle: { width: 2 }, itemStyle: { color: '#faad14' } },
                        { name: '赵丽娜', type: 'line', smooth: true, data: [92, 93, 94, 94.1], lineStyle: { width: 2 }, itemStyle: { color: '#722ed1' } },
                      ],
                    }}
                    style={{ height: 220 }}
                  />
                </Card>
              </Col>
              <Col span={10}>
                <Card title={<><TrophyOutlined /> 综合排名榜</>} size="small" style={{ marginBottom: 16 }}>
                  <Table size="small" pagination={false} dataSource={[...activeTeachers].sort((a, b) => getCompositeScore(b) - getCompositeScore(a))} rowKey="id"
                    columns={[
                      { title: '排名', key: 'rank', width: 50, render: (_: any, __: any, idx: number) => (
                        <span style={{ fontWeight: 700, color: idx < 3 ? '#faad14' : '#999' }}>{idx < 3 ? ['🥇','🥈','🥉'][idx] : idx + 1}</span>
                      )},
                      { title: '教师', dataIndex: 'name', render: (v: string, r: any) => <><span>{v}</span>{r.isNew && <Tag color="orange" style={{ marginLeft: 4, fontSize: 9 }}>新</Tag>}</> },
                      { title: '综合得分', key: 'score', render: (_: any, r: any) => <Tag color={getCompositeScore(r) >= 88 ? 'green' : 'blue'}>{getCompositeScore(r)}</Tag> },
                      { title: '操作', key: 'act', width: 60, render: (_: any, r: any) => <Button type="link" size="small" onClick={() => showDetail(r)}>详情</Button> },
                    ]}
                  />
                </Card>
                <Card title={<><BookOutlined /> 学院教师分布</>} size="small">
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
                      series: [{ type: 'pie', radius: ['35%', '60%'], center: ['50%', '50%'], label: { formatter: '{b}\n{c}人', fontSize: 11 },
                        data: (() => { const m: Record<string, number> = {}; teacherList.forEach(t => { m[t.dept] = (m[t.dept] || 0) + 1; }); const c = ['#3f7054', '#52c41a', '#faad14', '#722ed1']; return Object.entries(m).map(([n, v], i) => ({ value: v, name: n, itemStyle: { color: c[i % c.length] } })); })(),
                      }],
                    }}
                    style={{ height: 200 }}
                  />
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'warning',
          label: <><AlertOutlined /> 预警教师</>,
          children: (
            <Row gutter={16}>
              {warningTeachers.map(t => (
                <Col span={12} key={t.id}>
                  <Card size="small" style={{ marginBottom: 16, borderLeft: '3px solid #ff4d4f', background: '#fffbf0' }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                      <Avatar size={48} style={{ background: t.gender === '男' ? '#3f7054' : '#eb2f96', flexShrink: 0 }}>{t.name.charAt(0)}</Avatar>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
                          {t.name} <Tag color="red"><ExclamationCircleOutlined /> 教学预警</Tag>
                          {t.isNew && <Tag color="orange">新进教师</Tag>}
                        </div>
                        <div style={{ color: '#999', fontSize: 12, marginBottom: 8 }}>{t.title} · {t.dept} · 入职{t.joinDate}</div>
                        <Row gutter={8} style={{ marginBottom: 8 }}>
                          <Col span={8}><div style={{ background: '#fff1f0', padding: '4px 8px', borderRadius: 4, textAlign: 'center' }}><div style={{ fontSize: 16, fontWeight: 700, color: '#ff4d4f' }}>{t.avgAttention}%</div><div style={{ fontSize: 10, color: '#999' }}>专注度</div></div></Col>
                          <Col span={8}><div style={{ background: '#fff1f0', padding: '4px 8px', borderRadius: 4, textAlign: 'center' }}><div style={{ fontSize: 16, fontWeight: 700, color: '#ff4d4f' }}>{t.avgParticipation}%</div><div style={{ fontSize: 10, color: '#999' }}>参与度</div></div></Col>
                          <Col span={8}><div style={{ background: '#fffbe6', padding: '4px 8px', borderRadius: 4, textAlign: 'center' }}><div style={{ fontSize: 16, fontWeight: 700, color: '#faad14' }}>{t.rating}</div><div style={{ fontSize: 10, color: '#999' }}>评分</div></div></Col>
                        </Row>
                        <div style={{ background: '#fff', padding: '8px 12px', borderRadius: 4, borderLeft: '3px solid #ff4d4f', marginBottom: 8 }}>
                          <div style={{ fontSize: 12, color: '#666' }}><RobotOutlined style={{ color: '#3f7054', marginRight: 4 }} /><strong>AI评价：</strong>{t.aiComment}</div>
                        </div>
                        <div style={{ background: '#fff', padding: '8px 12px', borderRadius: 4, borderLeft: '3px solid #faad14' }}>
                          <div style={{ fontSize: 12, color: '#666' }}><BulbOutlined style={{ color: '#faad14', marginRight: 4 }} /><strong>改进建议：</strong>{t.aiSuggestion}</div>
                        </div>
                        <div style={{ marginTop: 8, textAlign: 'right' }}>
                          <Button type="primary" size="small" icon={<EyeOutlined />} onClick={() => showDetail(t)}>查看完整画像</Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          ),
        },
        {
          key: 'newTeacher',
          label: <><StarOutlined /> 新进教师培养</>,
          children: (
            <Row gutter={16}>
              {newTeachers.map(t => (
                <Col span={24} key={t.id} style={{ marginBottom: 16 }}>
                  <Card size="small" style={{ borderLeft: '3px solid #faad14' }}>
                    <Row gutter={16}>
                      <Col span={6}>
                        <div style={{ textAlign: 'center', padding: '12px 0' }}>
                          <Avatar size={64} style={{ background: t.gender === '男' ? 'linear-gradient(135deg, #3f7054, #2d5240)' : 'linear-gradient(135deg, #eb2f96, #c41d7f)', fontSize: 24, marginBottom: 8 }}>{t.name.charAt(0)}</Avatar>
                          <div style={{ fontWeight: 600, fontSize: 15 }}>{t.name} <Tag color="orange">新进</Tag></div>
                          <div style={{ color: '#999', fontSize: 12 }}>{t.title} · {t.dept}</div>
                          <div style={{ color: '#999', fontSize: 11, marginTop: 4 }}>入职时间：{t.joinDate}</div>
                          <div style={{ marginTop: 8 }}>
                            {t.courses.map(c => <Tag key={c} color="blue" style={{ marginBottom: 2 }}>{c}</Tag>)}
                          </div>
                          <div style={{ marginTop: 8 }}>
                            <Button type="primary" size="small" ghost icon={<EyeOutlined />} onClick={() => showDetail(t)}>个人画像</Button>
                          </div>
                        </div>
                      </Col>
                      <Col span={8}>
                        <div style={{ fontWeight: 600, marginBottom: 8 }}><RobotOutlined style={{ color: '#3f7054' }} /> AI教学诊断</div>
                        <div style={{ background: '#f2f7f3', padding: 10, borderRadius: 4, borderLeft: '3px solid #3f7054', marginBottom: 8, fontSize: 12, color: '#666' }}>{t.aiComment}</div>
                        <div style={{ background: '#fffbe6', padding: 10, borderRadius: 4, borderLeft: '3px solid #faad14', fontSize: 12, color: '#666' }}><BulbOutlined style={{ color: '#faad14' }} /> {t.aiSuggestion}</div>
                      </Col>
                      <Col span={10}>
                        <div style={{ fontWeight: 600, marginBottom: 8 }}><SafetyCertificateOutlined style={{ color: '#52c41a' }} /> 培养计划</div>
                        <Timeline items={(t.trainingSuggestions || []).map((s: any) => ({
                          color: 'blue',
                          children: (
                            <div>
                              <Tag color="blue" style={{ marginBottom: 2 }}>{s.phase}</Tag>
                              <span style={{ fontWeight: 600, fontSize: 12 }}>{s.task}</span>
                              <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>{s.detail}</div>
                            </div>
                          ),
                        }))} />
                      </Col>
                    </Row>
                  </Card>
                </Col>
              ))}
            </Row>
          ),
        },
        {
          key: 'sevenSource',
          label: <><RadarChartOutlined /> 七源数据与教师画像</>,
          children: (
            <div>
              <SevenSourceAnalysis data={getTeacherSevenSourceData(activeTeachers[0]?.name || '王建华')} title="教师七源数据融合分析" />
              <Card title={<><UserOutlined /> 教师个人能力画像对比</>} size="small" style={{ marginTop: 16 }}>
                <ReactECharts
                  option={{
                    tooltip: {},
                    legend: { data: activeTeachers.slice(0, 4).map(t => t.name), top: 0 },
                    radar: {
                      indicator: [
                        { name: '教学能力', max: 100 }, { name: '互动设计', max: 100 },
                        { name: '教学创新', max: 100 }, { name: '科研水平', max: 100 },
                        { name: '班级管理', max: 100 },
                      ],
                      radius: '60%',
                    },
                    series: [{
                      type: 'radar',
                      data: activeTeachers.slice(0, 4).map((t, i) => ({
                        value: [t.profile?.teaching || 80, t.profile?.interaction || 75, t.profile?.innovation || 75, t.profile?.research || 80, t.profile?.management || 78],
                        name: t.name,
                        areaStyle: { color: ['rgba(63,112,84,0.12)', 'rgba(82,196,26,0.12)', 'rgba(250,173,20,0.12)', 'rgba(114,46,209,0.12)'][i] },
                        lineStyle: { color: ['#3f7054', '#52c41a', '#faad14', '#722ed1'][i], width: 2 },
                        itemStyle: { color: ['#3f7054', '#52c41a', '#faad14', '#722ed1'][i] },
                      })),
                    }],
                  }}
                  style={{ height: 350 }}
                />
              </Card>
            </div>
          ),
        },
        {
          key: 'aiDiagnosis',
          label: <><RobotOutlined /> AI教学诊断</>,
          children: <AIDiagnosis />,
        },
        {
          key: 'aiDetection',
          label: <><ExperimentOutlined /> AI检测演示</>,
          children: <Detection />,
        },
        {
          key: 'voiceEmotion',
          label: <><AudioOutlined /> 语音情感分析</>,
          children: <VoiceEmotion />,
        },
      ]} />

      <Modal title="添加教师" open={addModalVisible} onCancel={() => { setAddModalVisible(false); form.resetFields(); }} onOk={handleAdd} okText="确认添加" cancelText="取消" width={600}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="name" label="姓名" rules={[{ required: true }]}><Input placeholder="请输入姓名" /></Form.Item></Col>
            <Col span={8}><Form.Item name="gender" label="性别" rules={[{ required: true }]}><Select placeholder="请选择" options={[{ value: '男', label: '男' }, { value: '女', label: '女' }]} /></Form.Item></Col>
            <Col span={8}><Form.Item name="age" label="年龄"><Input type="number" placeholder="年龄" /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="title" label="职称" rules={[{ required: true }]}><Select placeholder="请选择" options={[{ value: '教授' }, { value: '副教授' }, { value: '讲师' }, { value: '助教' }]} /></Form.Item></Col>
            <Col span={8}><Form.Item name="degree" label="学历"><Select placeholder="请选择" options={[{ value: '博士' }, { value: '硕士' }, { value: '本科' }]} /></Form.Item></Col>
            <Col span={8}><Form.Item name="dept" label="学院" rules={[{ required: true }]}><Select placeholder="请选择" options={[{ value: '计算机学院' }, { value: '软件学院' }, { value: '人工智能学院' }, { value: '数据科学学院' }]} /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="phone" label="电话"><Input placeholder="电话" /></Form.Item></Col>
            <Col span={12}><Form.Item name="email" label="邮箱"><Input placeholder="邮箱" /></Form.Item></Col>
          </Row>
          <Form.Item name="courses" label="授课课程">
            <Select mode="tags" placeholder="请输入或选择" options={[{ value: '数据结构' }, { value: '操作系统' }, { value: '计算机网络' }, { value: '软件工程' }, { value: '数据库原理' }, { value: '机器学习' }, { value: 'C语言程序设计' }, { value: 'Web开发' }]} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title={null} open={detailModalVisible} onCancel={() => setDetailModalVisible(false)} footer={null} width={860}>
        {selectedTeacher && (
          <Tabs defaultActiveKey="profile" items={[
            {
              key: 'profile',
              label: <><UserOutlined /> 教师画像</>,
              children: (
                <div>
                  <div style={{ display: 'flex', gap: 20, alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #f0f0f0', marginBottom: 16 }}>
                    <Avatar size={72} style={{ background: selectedTeacher.gender === '男' ? 'linear-gradient(135deg, #3f7054, #2d5240)' : 'linear-gradient(135deg, #eb2f96, #c41d7f)', fontSize: 28, flexShrink: 0 }}>{selectedTeacher.name.charAt(0)}</Avatar>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>
                        {selectedTeacher.name}
                        <Tag color="blue" style={{ marginLeft: 8 }}>{selectedTeacher.title}</Tag>
                        {selectedTeacher.isNew && <Tag color="orange" style={{ marginLeft: 4 }}>新进教师</Tag>}
                        {(selectedTeacher as any).warning && <Tag color="red" style={{ marginLeft: 4 }}>预警</Tag>}
                      </div>
                      <div style={{ color: '#999', fontSize: 13 }}>{selectedTeacher.dept} · {selectedTeacher.degree} · 入职{selectedTeacher.joinDate}</div>
                      <div style={{ marginTop: 6 }}>{selectedTeacher.courses.map((c: string) => <Tag key={c} color="blue">{c}</Tag>)}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: '#999' }}>综合得分</div>
                      <div style={{ fontSize: 28, fontWeight: 700, color: getCompositeScore(selectedTeacher) >= 88 ? '#52c41a' : '#faad14' }}>{getCompositeScore(selectedTeacher)}</div>
                      <Rate disabled value={Math.round(selectedTeacher.rating)} style={{ fontSize: 12 }} />
                    </div>
                  </div>

                  <Row gutter={12} style={{ marginBottom: 16 }}>
                    {[
                      { label: '累计授课', value: selectedTeacher.totalClasses + '节', color: '#3f7054', bg: '#f2f7f3' },
                      { label: '平均专注度', value: selectedTeacher.avgAttention + '%', color: '#52c41a', bg: '#f6ffed' },
                      { label: '平均参与度', value: selectedTeacher.avgParticipation + '%', color: '#faad14', bg: '#fffbe6' },
                      { label: '授课学生', value: selectedTeacher.studentCount + '人', color: '#722ed1', bg: '#f9f0ff' },
                    ].map((item, i) => (
                      <Col span={6} key={i}>
                        <Card size="small" style={{ textAlign: 'center', background: item.bg, borderLeft: `3px solid ${item.color}` }}>
                          <div style={{ fontSize: 20, fontWeight: 700, color: item.color }}>{item.value}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>{item.label}</div>
                        </Card>
                      </Col>
                    ))}
                  </Row>

                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col span={12}>
                      <Card title={<><UserOutlined /> 个人能力画像</>} size="small">
                        <ReactECharts
                          option={{
                            radar: { indicator: [{ name: '教学能力', max: 100 }, { name: '互动设计', max: 100 }, { name: '教学创新', max: 100 }, { name: '科研水平', max: 100 }, { name: '班级管理', max: 100 }], radius: '62%' },
                            series: [{ type: 'radar', data: [{
                              value: [selectedTeacher.profile?.teaching || 80, selectedTeacher.profile?.interaction || 75, selectedTeacher.profile?.innovation || 75, selectedTeacher.profile?.research || 80, selectedTeacher.profile?.management || 78],
                              name: selectedTeacher.name,
                              areaStyle: { color: 'rgba(63,112,84,0.2)' }, lineStyle: { color: '#3f7054', width: 2 }, itemStyle: { color: '#3f7054' },
                            }] }],
                          }}
                          style={{ height: 230 }}
                        />
                      </Card>
                    </Col>
                    <Col span={12}>
                      <Card title={<><RobotOutlined style={{ color: '#3f7054' }} /> AI评价与建议</>} size="small">
                        <div style={{ background: '#f2f7f3', padding: 12, borderRadius: 6, borderLeft: '3px solid #3f7054', marginBottom: 10 }}>
                          <div style={{ fontWeight: 600, fontSize: 12, color: '#3f7054', marginBottom: 4 }}><RobotOutlined /> AI综合评价</div>
                          <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>{selectedTeacher.aiComment}</div>
                        </div>
                        <div style={{ background: '#fffbe6', padding: 12, borderRadius: 6, borderLeft: '3px solid #faad14' }}>
                          <div style={{ fontWeight: 600, fontSize: 12, color: '#faad14', marginBottom: 4 }}><BulbOutlined /> 改进建议</div>
                          <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>{selectedTeacher.aiSuggestion}</div>
                        </div>
                      </Card>
                    </Col>
                  </Row>

                  <Card title="近期授课评价" size="small">
                    {selectedTeacher.recentEvals.length > 0 ? (
                      <Table size="small" pagination={false} dataSource={selectedTeacher.recentEvals} rowKey="date"
                        columns={[
                          { title: '日期', dataIndex: 'date', width: 110 },
                          { title: '课程', dataIndex: 'course' },
                          { title: '专注度', dataIndex: 'attention', render: (v: number) => <span style={{ color: v >= 90 ? '#52c41a' : '#3f7054', fontWeight: 600 }}>{v}%</span> },
                          { title: '参与度', dataIndex: 'participation', render: (v: number) => <span style={{ color: v >= 85 ? '#52c41a' : '#3f7054', fontWeight: 600 }}>{v}%</span> },
                          { title: '评价', dataIndex: 'result', render: (v: string) => <Tag color={v === '优秀' ? 'green' : v === '良好' ? 'blue' : 'orange'}>{v}</Tag> },
                        ]} />
                    ) : <div style={{ textAlign: 'center', padding: 24, color: '#999' }}>暂无近期授课记录</div>}
                  </Card>

                  <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <Button type="primary" icon={<RobotOutlined />} size="large"
                      style={{ background: 'linear-gradient(135deg, #3f7054, #2d5240)', borderColor: '#3f7054', borderRadius: 8, fontWeight: 600, padding: '0 32px', height: 42, boxShadow: '0 4px 12px rgba(63,112,84,0.35)' }}
                      onClick={() => { setDetailModalVisible(false); navigate(`/ai-diagnosis?type=teacher&target=${encodeURIComponent(selectedTeacher.name)}`); }}>
                      生成AI教师成长诊断报告
                    </Button>
                  </div>
                </div>
              ),
            },
            {
              key: 'course-detail',
              label: <><BookOutlined /> 课堂详情</>,
              children: (
                <div>
                  <Card size="small" style={{ marginBottom: 16 }}>
                    <Row gutter={16}>
                      <Col span={10}>
                        <span style={{ fontWeight: 500, marginRight: 8 }}>选择课程：</span>
                        <Select style={{ width: 200 }} placeholder="选择课程"
                          value={selectedCourse} onChange={v => { setSelectedCourse(v); setSelectedClassDate(null); }}
                          options={selectedTeacher.courses.map((c: string) => ({ value: c, label: c }))} />
                      </Col>
                      <Col span={10}>
                        <span style={{ fontWeight: 500, marginRight: 8 }}>选择日期：</span>
                        <Select style={{ width: 200 }} placeholder="选择授课日期"
                          value={selectedClassDate} onChange={setSelectedClassDate}
                          options={selectedTeacher.recentEvals
                            .filter((e: any) => !selectedCourse || e.course === selectedCourse)
                            .map((e: any) => ({ value: e.date, label: `${e.date} · ${e.course}` }))} />
                      </Col>
                    </Row>
                  </Card>

                  {/* 选中的课程/日期对应的七源数据 */}
                  <SevenSourceAnalysis
                    data={getTeacherSevenSourceData(selectedTeacher.name)}
                    title={`${selectedTeacher.name} · ${selectedCourse || selectedTeacher.courses[0]} 七源数据`}
                    compact
                  />

                  {/* 课程级学生状态分析 */}
                  <Row gutter={16} style={{ marginTop: 8 }}>
                    <Col span={12}>
                      <Card title={<><EyeOutlined style={{ color: '#3f7054' }} /> 学生状态分析（本堂课）</>} size="small">
                        {(() => {
                          const evalData = selectedClassDate
                            ? selectedTeacher.recentEvals.find((e: any) => e.date === selectedClassDate)
                            : selectedTeacher.recentEvals[0];
                          return (
                            <>
                              <Descriptions column={2} size="small" style={{ marginBottom: 12 }}>
                                <Descriptions.Item label="课堂专注度">
                                  <span style={{ color: '#52c41a', fontWeight: 600 }}>{evalData?.attention ?? selectedTeacher.avgAttention}%</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="参与度">
                                  <span style={{ color: '#3f7054', fontWeight: 600 }}>{evalData?.participation ?? selectedTeacher.avgParticipation}%</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="评价等级">
                                  <Tag color={evalData?.result === '优秀' ? 'green' : evalData?.result === '良好' ? 'blue' : 'orange'}>{evalData?.result ?? '良好'}</Tag>
                                </Descriptions.Item>
                                <Descriptions.Item label="日期">
                                  {evalData?.date ?? '最新记录'}
                                </Descriptions.Item>
                              </Descriptions>
                              <div style={{ marginBottom: 8 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                                  <span style={{ fontSize: 12 }}>专注度</span>
                                  <span style={{ fontSize: 12, fontWeight: 600, color: '#52c41a' }}>{evalData?.attention ?? selectedTeacher.avgAttention}%</span>
                                </div>
                                <Progress percent={evalData?.attention ?? selectedTeacher.avgAttention} size="small" strokeColor="#52c41a" showInfo={false} />
                              </div>
                              <div style={{ marginBottom: 8 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                                  <span style={{ fontSize: 12 }}>参与度</span>
                                  <span style={{ fontSize: 12, fontWeight: 600, color: '#3f7054' }}>{evalData?.participation ?? selectedTeacher.avgParticipation}%</span>
                                </div>
                                <Progress percent={evalData?.participation ?? selectedTeacher.avgParticipation} size="small" strokeColor="#3f7054" showInfo={false} />
                              </div>
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                                  <span style={{ fontSize: 12 }}>综合评分</span>
                                  <span style={{ fontSize: 12, fontWeight: 600, color: '#faad14' }}>{getCompositeScore(selectedTeacher)}分</span>
                                </div>
                                <Progress percent={getCompositeScore(selectedTeacher)} size="small" strokeColor="#faad14" showInfo={false} />
                              </div>
                            </>
                          );
                        })()}
                      </Card>
                    </Col>
                    <Col span={12}>
                      <Card title={<><BulbOutlined style={{ color: '#faad14' }} /> 教学改进建议</>} size="small">
                        <div style={{ background: '#fffbe6', padding: 12, borderRadius: 6, borderLeft: '3px solid #faad14', marginBottom: 8 }}>
                          <div style={{ fontWeight: 600, fontSize: 12, color: '#faad14', marginBottom: 4 }}>
                            <RobotOutlined /> AI针对性建议
                          </div>
                          <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>{selectedTeacher.aiSuggestion}</div>
                        </div>
                        {(selectedTeacher as any).warning && (
                          <div style={{ background: '#fff1f0', padding: 12, borderRadius: 6, borderLeft: '3px solid #ff4d4f', marginBottom: 8 }}>
                            <div style={{ fontWeight: 600, fontSize: 12, color: '#ff4d4f', marginBottom: 4 }}>
                              <AlertOutlined /> 预警提示
                            </div>
                            <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>
                              该教师在{selectedCourse || selectedTeacher.courses[0]}课程中的部分指标低于校均值，建议重点关注教学互动和课堂管理。
                            </div>
                          </div>
                        )}
                        <div style={{ fontSize: 12, color: '#555', lineHeight: 1.8 }}>
                          <strong>改进方向：</strong>
                          <ul style={{ paddingLeft: 20, margin: '4px 0 0' }}>
                            <li>增加课堂互动频次，每15分钟设置一次互动环节</li>
                            <li>关注后排学生听课状态，必要时走下讲台巡回指导</li>
                            <li>优化课件设计，增加可视化内容以提升学生参与度</li>
                            <li>定期与学生沟通，了解学习困难点</li>
                          </ul>
                        </div>
                      </Card>
                    </Col>
                  </Row>
                </div>
              ),
            },
            {
              key: 'voice',
              label: <><AudioOutlined /> 语音情感分析</>,
              children: (
                <div>
                  {voiceLoading ? (
                    <div style={{ textAlign: 'center', padding: 60 }}><Spin size="large" tip="加载语音分析数据..." /></div>
                  ) : voiceData ? (
                    <EmotionDashboard
                      emotion={voiceData.emotion}
                      ideological={voiceData.ideological}
                      compact
                    />
                  ) : (
                    <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>
                      <AudioOutlined style={{ fontSize: 36, color: '#d9d9d9', marginBottom: 12 }} />
                      <div>暂无该教师的语音情感分析数据</div>
                      <div style={{ fontSize: 12, marginTop: 4 }}>请在"语音情感分析"页面上传该教师的课堂录音进行分析</div>
                    </div>
                  )}
                </div>
              ),
            },
          ]} />
        )}
      </Modal>
    </div>
  );
};

export default TeacherManage;
