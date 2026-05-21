import React, { useState } from 'react';
import { Card, Table, Row, Col, Avatar, Tag, Input, Select, Statistic, Progress, Badge, Tabs, Descriptions, Modal, Button, Divider, Timeline, Alert } from 'antd';
import { 
  UserOutlined, SearchOutlined, TrophyOutlined, WarningOutlined, RadarChartOutlined,
  RobotOutlined, BulbOutlined, StarOutlined, FireOutlined, RocketOutlined, 
  HeartOutlined, BookOutlined, TeamOutlined, CheckCircleOutlined, ClockCircleOutlined,
  ExclamationCircleOutlined, RiseOutlined, FallOutlined, ThunderboltOutlined,
  CrownOutlined, SafetyCertificateOutlined, SolutionOutlined, EyeOutlined
} from '@ant-design/icons';

interface TeacherData {
  id: string;
  name: string;
  department: string;
  title: string;
  courses: string[];
  classCount: number;
  avgAttention: number;
  avgParticipation: number;
  totalLessons: number;
  rating: number;
  status: string;
  currentClass: string;
  currentCourse: string;
  isNewTeacher?: boolean;  // 是否为新进教师
  profile: {
    experience: number;
    style: string;
    specialty: string;
  };
  suggestions: string[];
  // 多维度评价体系（参考竞业达）
  evaluation: {
    attitude: number;      // 教学态度
    content: number;       // 课程内容
    method: number;        // 教学方法
    interaction: number;   // 班级互动
    courseware: number;    // 课件质量
    effect: number;        // 教学效果
  };
  // AI评价
  aiEvaluation?: {
    summary: string;
    strengths: string[];
    improvements: string[];
    prediction: string;
  };
  // 综合排名数据
  ranking?: {
    overall: number;
    attention: number;
    interaction: number;
    satisfaction: number;
  };
}

interface WarningTeacher {
  id: string;
  name: string;
  department: string;
  issue: string;
  level: 'high' | 'medium' | 'low';
  details: {
    currentScore: number;
    previousScore: number;
    trend: 'down' | 'stable' | 'up';
    weeks: number;
  };
  aiSuggestions: string[];
  improvementPlan: string[];
}

const Teacher: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>(null);
  const [warningModalVisible, setWarningModalVisible] = useState(false);
  const [selectedWarningTeacher, setSelectedWarningTeacher] = useState<WarningTeacher | null>(null);

  const teachers: TeacherData[] = [
    {
      id: '1', name: '张明华', department: '计算机学院', title: '教授',
      courses: ['数据结构', '算法设计'], classCount: 3,
      avgAttention: 92.5, avgParticipation: 85.3, totalLessons: 156, rating: 4.8,
      status: '授课中', currentClass: '计算机2301班', currentCourse: '数据结构',
      profile: { experience: 15, style: '讲授型', specialty: '算法与数据结构' },
      suggestions: ['可适当增加互动环节', '建议使用更多案例教学'],
      evaluation: { attitude: 95, content: 93, method: 88, interaction: 82, courseware: 90, effect: 92 },
      ranking: { overall: 2, attention: 2, interaction: 4, satisfaction: 2 },
      aiEvaluation: {
        summary: '张明华教授是一位经验丰富的资深教师，教学态度严谨，专业知识扎实。在数据结构和算法领域有深厚造诣，深受学生好评。',
        strengths: ['专业知识深厚', '教学经验丰富', '课件质量高', '讲解清晰有条理'],
        improvements: ['可增加班级互动环节', '建议采用更多案例教学', '可适当放慢讲课节奏'],
        prediction: '预计下学期教学质量评分将保持稳定，建议关注班级互动指标的提升。'
      }
    },
    {
      id: '2', name: '李雪梅', department: '计算机学院', title: '副教授',
      courses: ['操作系统', '计算机网络'], classCount: 2,
      avgAttention: 89.2, avgParticipation: 78.6, totalLessons: 128, rating: 4.6,
      status: '空闲', currentClass: '-', currentCourse: '-',
      profile: { experience: 10, style: '互动型', specialty: '系统与网络' },
      suggestions: ['班级节奏把控良好', '可尝试翻转班级模式'],
      evaluation: { attitude: 92, content: 88, method: 90, interaction: 85, courseware: 86, effect: 88 },
      ranking: { overall: 5, attention: 5, interaction: 3, satisfaction: 4 },
      aiEvaluation: {
        summary: '李雪梅副教授教学风格活泼，善于与学生互动，班级氛围活跃。在操作系统和网络领域教学经验丰富。',
        strengths: ['互动能力强', '班级氛围好', '善于调动学生积极性', '教学方法多样'],
        improvements: ['课件可进一步优化', '理论深度可加强', '可增加实验环节'],
        prediction: '建议尝试翻转班级模式，预计互动指标将进一步提升。'
      }
    },
    {
      id: '3', name: '王建国', department: '软件学院', title: '讲师', isNewTeacher: true,
      courses: ['软件工程', 'Web开发'], classCount: 4,
      avgAttention: 87.8, avgParticipation: 82.1, totalLessons: 198, rating: 4.5,
      status: '授课中', currentClass: '软件工程2301班', currentCourse: 'Web开发',
      profile: { experience: 3, style: '实践型', specialty: 'Web与移动开发' },
      suggestions: ['理论讲解可更详细', '学生反馈实践时间充足'],
      evaluation: { attitude: 90, content: 85, method: 92, interaction: 88, courseware: 84, effect: 87 },
      ranking: { overall: 6, attention: 6, interaction: 2, satisfaction: 5 },
      aiEvaluation: {
        summary: '王建国是一位充满活力的新进教师，实践教学能力突出，深受学生喜爱。作为新教师表现优秀，发展潜力大。',
        strengths: ['实践能力强', '与学生沟通顺畅', '对新技术敏感', '班级参与度高'],
        improvements: ['理论教学需加强', '课件制作需提升', '教学经验需积累'],
        prediction: '作为新进教师表现优异，建议参加教学培训，预计1-2年内可成为骨干教师。'
      }
    },
    {
      id: '4', name: '赵丽娜', department: '人工智能学院', title: '教授',
      courses: ['机器学习', '深度学习'], classCount: 2,
      avgAttention: 94.1, avgParticipation: 88.7, totalLessons: 112, rating: 4.9,
      status: '授课中', currentClass: '人工智能2301班', currentCourse: '机器学习',
      profile: { experience: 12, style: '研讨型', specialty: '深度学习与AI' },
      suggestions: ['整体教学效果优秀', '可分享教学经验'],
      evaluation: { attitude: 96, content: 95, method: 94, interaction: 92, courseware: 93, effect: 95 },
      ranking: { overall: 1, attention: 1, interaction: 1, satisfaction: 1 },
      aiEvaluation: {
        summary: '赵丽娜教授是我校AI领域的顶尖教师，教学与科研并重，各项指标均为优秀。是教学标杆和榜样。',
        strengths: ['专业前沿', '教学效果卓越', '科研成果丰富', '学生评价极高'],
        improvements: ['可适当分享教学经验给年轻教师', '可开设更多选修课程'],
        prediction: '预计将持续保持优秀水平，建议担任青年教师导师。'
      }
    },
    {
      id: '5', name: '陈伟东', department: '软件学院', title: '副教授',
      courses: ['数据库原理', '大数据技术'], classCount: 3,
      avgAttention: 86.5, avgParticipation: 75.2, totalLessons: 145, rating: 4.4,
      status: '空闲', currentClass: '-', currentCourse: '-',
      profile: { experience: 9, style: '讲授型', specialty: '数据库与大数据' },
      suggestions: ['建议增加班级提问', '可引入更多实际案例'],
      evaluation: { attitude: 88, content: 86, method: 82, interaction: 75, courseware: 83, effect: 84 },
      ranking: { overall: 8, attention: 7, interaction: 8, satisfaction: 7 },
      aiEvaluation: {
        summary: '陈伟东副教授专业知识扎实，但班级互动有待提升。建议关注教学方法的改进。',
        strengths: ['专业知识扎实', '教学态度认真', '备课充分'],
        improvements: ['班级互动需加强', '教学方法可多样化', '需关注学生反馈'],
        prediction: '建议参加教学方法培训，改善互动指标后综合排名可提升2-3位。'
      }
    },
    {
      id: '6', name: '刘小明', department: '计算机学院', title: '助教', isNewTeacher: true,
      courses: ['程序设计基础'], classCount: 2,
      avgAttention: 82.3, avgParticipation: 79.5, totalLessons: 32, rating: 4.2,
      status: '授课中', currentClass: '计算机2302班', currentCourse: '程序设计基础',
      profile: { experience: 1, style: '实践型', specialty: '程序设计' },
      suggestions: ['需加强班级管理', '理论讲解需更清晰', '建议多向资深教师学习'],
      evaluation: { attitude: 88, content: 78, method: 80, interaction: 82, courseware: 75, effect: 79 },
      ranking: { overall: 12, attention: 10, interaction: 6, satisfaction: 11 },
      aiEvaluation: {
        summary: '刘小明是刚入职1年的新进教师，教学热情高但经验不足，需要系统培养。',
        strengths: ['教学热情高', '与学生年龄接近易于沟通', '接受新事物快'],
        improvements: ['教学经验不足', '课件质量需提升', '班级控制能力待加强', '理论深度需加强'],
        prediction: '建议安排导师一对一指导，预计2年内可达到合格水平。'
      }
    },
  ];

  const warningTeachers: WarningTeacher[] = [
    { 
      id: 'w1', name: '周某某', department: '计算机学院',
      issue: '连续3周班级专注度低于70%', level: 'high',
      details: { currentScore: 65.2, previousScore: 78.5, trend: 'down', weeks: 3 },
      aiSuggestions: [
        '建议进行一对一教学辅导，了解具体困难',
        '可安排资深教师随堂听课并给予反馈',
        '建议参加教学方法培训课程',
        '关注教师身心健康状况'
      ],
      improvementPlan: [
        '第1-2周：安排张明华教授进行一对一指导',
        '第3-4周：参加"班级互动技巧"培训',
        '第5-6周：随堂听课评估改进效果',
        '第7-8周：综合评估并调整后续计划'
      ]
    },
    { 
      id: 'w2', name: '吴某某', department: '软件学院',
      issue: '学生评价持续下降', level: 'medium',
      details: { currentScore: 72.8, previousScore: 82.1, trend: 'down', weeks: 4 },
      aiSuggestions: [
        '建议收集学生匿名反馈，了解具体问题',
        '可尝试调整教学节奏和方法',
        '增加班级互动和案例教学',
        '关注课件质量的提升'
      ],
      improvementPlan: [
        '第1周：收集学生反馈并分析问题',
        '第2-3周：针对性改进教学方法',
        '第4周：中期评估改进效果',
        '第5-6周：持续优化并巩固'
      ]
    },
    { 
      id: 'w3', name: '郑某某', department: '人工智能学院',
      issue: '班级互动率偏低', level: 'low',
      details: { currentScore: 78.5, previousScore: 80.2, trend: 'stable', weeks: 2 },
      aiSuggestions: [
        '建议增加班级提问和讨论环节',
        '可尝试小组讨论和协作学习',
        '使用互动教学工具提升参与度',
        '设置班级互动激励机制'
      ],
      improvementPlan: [
        '第1周：学习互动教学技巧',
        '第2周：在班级中实践新方法',
        '第3周：收集反馈并调整',
        '第4周：评估互动指标变化'
      ]
    },
  ];

  // 综合排名数据（包含多维度）
  const teacherRanking = [
    { rank: 1, name: '赵丽娜', dept: '人工智能学院', attention: 94.1, interaction: 92.5, satisfaction: 4.9, overall: 94.2 },
    { rank: 2, name: '张明华', dept: '计算机学院', attention: 92.5, interaction: 85.3, satisfaction: 4.8, overall: 91.5 },
    { rank: 3, name: '刘志强', dept: '软件学院', attention: 91.8, interaction: 88.2, satisfaction: 4.7, overall: 90.6 },
    { rank: 4, name: '李雪梅', dept: '计算机学院', attention: 89.2, interaction: 85.6, satisfaction: 4.6, overall: 88.5 },
    { rank: 5, name: '王建国', dept: '软件学院', attention: 87.8, interaction: 82.1, satisfaction: 4.5, overall: 86.8 },
  ];

  // 新进教师列表
  const newTeachers = teachers.filter(t => t.isNewTeacher);

  // 打开预警详情弹窗
  const openWarningDetail = (teacher: WarningTeacher) => {
    setSelectedWarningTeacher(teacher);
    setWarningModalVisible(true);
  };

  const departments = ['all', '计算机学院', '软件学院', '人工智能学院'];

  const filteredTeachers = teachers.filter(t => {
    const matchSearch = t.name.includes(searchText) || t.courses.some(c => c.includes(searchText));
    const matchDept = selectedDept === 'all' || t.department === selectedDept;
    return matchSearch && matchDept;
  });

  const currentTeacher = selectedTeacher ? teachers.find(t => t.id === selectedTeacher) : null;

  const columns = [
    {
      title: '教师',
      key: 'teacher',
      render: (_: unknown, record: TeacherData) => (
        <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => setSelectedTeacher(record.id)}>
          <Avatar icon={<UserOutlined />} style={{ marginRight: 8 }} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.name}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{record.title}</div>
          </div>
        </div>
      ),
    },
    { title: '所属学院', dataIndex: 'department', key: 'department' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (v: string) => <Tag color={v === '授课中' ? 'green' : 'default'}>{v}</Tag>,
    },
    { title: '授课班级', dataIndex: 'classCount', key: 'classCount', render: (v: number) => `${v}个班级` },
    {
      title: '平均专注度',
      dataIndex: 'avgAttention',
      key: 'avgAttention',
      sorter: (a: TeacherData, b: TeacherData) => a.avgAttention - b.avgAttention,
      render: (v: number) => (
        <Progress percent={v} size="small" format={p => `${p}%`}
          strokeColor={v >= 90 ? '#52c41a' : v >= 80 ? '#3f7054' : '#faad14'} />
      ),
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      render: (v: number) => <span style={{ color: v >= 4.5 ? '#52c41a' : '#3f7054' }}>⭐ {v}</span>,
    },
  ];

  const stats = {
    total: teachers.length,
    avgAttention: (teachers.reduce((sum, t) => sum + t.avgAttention, 0) / teachers.length).toFixed(1),
    teaching: teachers.filter(t => t.status === '授课中').length,
    topTeacher: teachers.reduce((prev, curr) => prev.avgAttention > curr.avgAttention ? prev : curr),
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>教师管理</h2>

      <Tabs defaultActiveKey="list" items={[
        {
          key: 'list',
          label: '教师列表',
          children: (
            <>
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={6}>
                  <Card><Statistic title="教师总数" value={stats.total} prefix={<UserOutlined />} suffix="人" /></Card>
                </Col>
                <Col span={6}>
                  <Card><Statistic title="正在授课" value={stats.teaching} valueStyle={{ color: '#52c41a' }} suffix="人" /></Card>
                </Col>
                <Col span={6}>
                  <Card><Statistic title="平均专注度" value={stats.avgAttention} suffix="%" valueStyle={{ color: '#3f7054' }} /></Card>
                </Col>
                <Col span={6}>
                  <Card>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <TrophyOutlined style={{ fontSize: 32, color: '#faad14', marginRight: 16 }} />
                      <div>
                        <div style={{ color: '#999', fontSize: 12 }}>本周最佳教师</div>
                        <div style={{ fontSize: 20, fontWeight: 600 }}>{stats.topTeacher.name}</div>
                      </div>
                    </div>
                  </Card>
                </Col>
              </Row>

              <Card style={{ marginBottom: 16 }}>
                <Row gutter={16}>
                  <Col span={8}>
                    <Input placeholder="搜索教师姓名或课程" prefix={<SearchOutlined />}
                      value={searchText} onChange={e => setSearchText(e.target.value)} />
                  </Col>
                  <Col span={6}>
                    <Select style={{ width: '100%' }} value={selectedDept} onChange={setSelectedDept}
                      options={departments.map(d => ({ value: d, label: d === 'all' ? '全部学院' : d }))} />
                  </Col>
                </Row>
              </Card>

              <Card>
                <Table columns={columns} dataSource={filteredTeachers} rowKey="id" pagination={{ pageSize: 10 }} />
              </Card>
            </>
          ),
        },
        {
          key: 'detail',
          label: '教师详情',
          children: (
            <Row gutter={16}>
              <Col span={8}>
                <Card title="选择教师" style={{ marginBottom: 16 }}>
                  <Select style={{ width: '100%' }} placeholder="选择查看教师详情"
                    value={selectedTeacher} onChange={setSelectedTeacher}
                    options={teachers.map(t => ({ value: t.id, label: `${t.name} - ${t.department}` }))} />
                </Card>
                {currentTeacher && (
                  <Card title="授课状态">
                    <p><strong>当前状态：</strong><Tag color={currentTeacher.status === '授课中' ? 'green' : 'default'}>{currentTeacher.status}</Tag></p>
                    <p><strong>当前课程：</strong>{currentTeacher.currentCourse}</p>
                    <p><strong>授课班级：</strong>{currentTeacher.currentClass}</p>
                    <p><strong>平均专注度：</strong><span style={{ color: '#52c41a' }}>{currentTeacher.avgAttention}%</span></p>
                    <p><strong>班级参与率：</strong><span style={{ color: '#3f7054' }}>{currentTeacher.avgParticipation}%</span></p>
                  </Card>
                )}
              </Col>
              <Col span={8}>
                {currentTeacher && (
                  <Card title={<><UserOutlined /> 个人画像</>}>
                    {/* 头像和基本信息 */}
                    <div style={{ textAlign: 'center', marginBottom: 16 }}>
                      <Avatar size={80} icon={<UserOutlined />} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} />
                      <div style={{ fontSize: 20, fontWeight: 600, marginTop: 8 }}>{currentTeacher.name}</div>
                      <div style={{ color: '#666' }}>{currentTeacher.title} · {currentTeacher.department}</div>
                      {currentTeacher.isNewTeacher && <Tag color="blue" style={{ marginTop: 4 }}>新进教师</Tag>}
                    </div>
                    
                    {/* 综合排名展示 */}
                    {currentTeacher.ranking && (
                      <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 700, color: '#faad14' }}>#{currentTeacher.ranking.overall}</div>
                          <div style={{ fontSize: 12, color: '#999' }}>综合排名</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 700, color: '#52c41a' }}>#{currentTeacher.ranking.attention}</div>
                          <div style={{ fontSize: 12, color: '#999' }}>专注度</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 700, color: '#3f7054' }}>#{currentTeacher.ranking.interaction}</div>
                          <div style={{ fontSize: 12, color: '#999' }}>互动率</div>
                        </div>
                      </div>
                    )}

                    <Descriptions column={1} size="small">
                      <Descriptions.Item label={<><ClockCircleOutlined /> 教龄</>}>{currentTeacher.profile.experience}年</Descriptions.Item>
                      <Descriptions.Item label={<><ThunderboltOutlined /> 教学风格</>}><Tag color="purple">{currentTeacher.profile.style}</Tag></Descriptions.Item>
                      <Descriptions.Item label={<><BookOutlined /> 专业方向</>}>{currentTeacher.profile.specialty}</Descriptions.Item>
                      <Descriptions.Item label={<><BookOutlined /> 主讲课程</>}>{currentTeacher.courses.join('、')}</Descriptions.Item>
                      <Descriptions.Item label={<><StarOutlined /> 学生评分</>}>
                        <span style={{ color: '#faad14', fontWeight: 600 }}>⭐ {currentTeacher.rating}</span>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                )}
              </Col>
              <Col span={8}>
                {currentTeacher && (
                  <>
                    <Card title={<><RadarChartOutlined /> 多维度评价</>} style={{ marginBottom: 16 }}>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span>教学态度</span>
                          <span style={{ color: currentTeacher.evaluation.attitude >= 90 ? '#52c41a' : '#3f7054' }}>{currentTeacher.evaluation.attitude}分</span>
                        </div>
                        <Progress percent={currentTeacher.evaluation.attitude} showInfo={false} strokeColor={currentTeacher.evaluation.attitude >= 90 ? '#52c41a' : '#3f7054'} />
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span>课程内容</span>
                          <span style={{ color: currentTeacher.evaluation.content >= 90 ? '#52c41a' : '#3f7054' }}>{currentTeacher.evaluation.content}分</span>
                        </div>
                        <Progress percent={currentTeacher.evaluation.content} showInfo={false} strokeColor={currentTeacher.evaluation.content >= 90 ? '#52c41a' : '#3f7054'} />
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span>教学方法</span>
                          <span style={{ color: currentTeacher.evaluation.method >= 90 ? '#52c41a' : '#3f7054' }}>{currentTeacher.evaluation.method}分</span>
                        </div>
                        <Progress percent={currentTeacher.evaluation.method} showInfo={false} strokeColor={currentTeacher.evaluation.method >= 90 ? '#52c41a' : '#faad14'} />
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span>班级互动</span>
                          <span style={{ color: currentTeacher.evaluation.interaction >= 90 ? '#52c41a' : '#faad14' }}>{currentTeacher.evaluation.interaction}分</span>
                        </div>
                        <Progress percent={currentTeacher.evaluation.interaction} showInfo={false} strokeColor={currentTeacher.evaluation.interaction >= 90 ? '#52c41a' : '#faad14'} />
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span>课件质量</span>
                          <span style={{ color: currentTeacher.evaluation.courseware >= 90 ? '#52c41a' : '#3f7054' }}>{currentTeacher.evaluation.courseware}分</span>
                        </div>
                        <Progress percent={currentTeacher.evaluation.courseware} showInfo={false} strokeColor={currentTeacher.evaluation.courseware >= 90 ? '#52c41a' : '#3f7054'} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span>教学效果</span>
                          <span style={{ color: currentTeacher.evaluation.effect >= 90 ? '#52c41a' : '#3f7054' }}>{currentTeacher.evaluation.effect}分</span>
                        </div>
                        <Progress percent={currentTeacher.evaluation.effect} showInfo={false} strokeColor={currentTeacher.evaluation.effect >= 90 ? '#52c41a' : '#3f7054'} />
                      </div>
                      <div style={{ marginTop: 16, padding: 12, background: '#f6ffed', borderRadius: 4, textAlign: 'center' }}>
                        <span style={{ color: '#666' }}>综合评分：</span>
                        <span style={{ fontSize: 24, fontWeight: 600, color: '#52c41a' }}>
                          {((currentTeacher.evaluation.attitude + currentTeacher.evaluation.content + currentTeacher.evaluation.method + currentTeacher.evaluation.interaction + currentTeacher.evaluation.courseware + currentTeacher.evaluation.effect) / 6).toFixed(1)}
                        </span>
                        <span style={{ color: '#666' }}> 分</span>
                      </div>
                    </Card>
                    <Card title={<><RobotOutlined style={{ color: '#3f7054' }} /> AI评价与建议</>} size="small">
                      {currentTeacher.aiEvaluation && (
                        <>
                          {/* AI总结 */}
                          <div style={{ padding: 12, background: '#f2f7f3', borderRadius: 8, marginBottom: 12, border: '1px solid #91d5ff' }}>
                            <div style={{ fontWeight: 500, marginBottom: 4 }}><RobotOutlined /> AI综合评价</div>
                            <div style={{ color: '#666', fontSize: 13 }}>{currentTeacher.aiEvaluation.summary}</div>
                          </div>
                          
                          <Row gutter={8}>
                            <Col span={12}>
                              <div style={{ padding: 8, background: '#f6ffed', borderRadius: 6, border: '1px solid #b7eb8f' }}>
                                <div style={{ fontWeight: 500, color: '#52c41a', marginBottom: 4 }}><CheckCircleOutlined /> 优势</div>
                                <ul style={{ paddingLeft: 16, margin: 0, fontSize: 12 }}>
                                  {currentTeacher.aiEvaluation.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                </ul>
                              </div>
                            </Col>
                            <Col span={12}>
                              <div style={{ padding: 8, background: '#fffbe6', borderRadius: 6, border: '1px solid #ffe58f' }}>
                                <div style={{ fontWeight: 500, color: '#faad14', marginBottom: 4 }}><BulbOutlined /> 待改进</div>
                                <ul style={{ paddingLeft: 16, margin: 0, fontSize: 12 }}>
                                  {currentTeacher.aiEvaluation.improvements.map((s, i) => <li key={i}>{s}</li>)}
                                </ul>
                              </div>
                            </Col>
                          </Row>
                          
                          {/* AI预测 */}
                          <div style={{ padding: 8, background: '#f0f5ff', borderRadius: 6, marginTop: 12, border: '1px solid #adc6ff' }}>
                            <div style={{ fontWeight: 500, color: '#2f54eb', marginBottom: 4 }}><ThunderboltOutlined /> AI预测</div>
                            <div style={{ fontSize: 12, color: '#666' }}>{currentTeacher.aiEvaluation.prediction}</div>
                          </div>
                        </>
                      )}
                    </Card>
                  </>
                )}
              </Col>
            </Row>
          ),
        },
        {
          key: 'ranking',
          label: '排名与预警',
          children: (
            <Row gutter={16}>
              {/* 综合排名 */}
              <Col span={14}>
                <Card title={<><TrophyOutlined style={{ marginRight: 8, color: '#faad14' }} />教师综合排名 TOP5</>} style={{ marginBottom: 16 }}>
                  <Table size="small" pagination={false} dataSource={teacherRanking} rowKey="rank"
                    columns={[
                      { title: '排名', dataIndex: 'rank', width: 60, render: (v: number) => (
                        <span style={{ 
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          width: 28, height: 28, borderRadius: '50%',
                          background: v === 1 ? '#faad14' : v === 2 ? '#bfbfbf' : v === 3 ? '#d48806' : '#f0f0f0',
                          color: v <= 3 ? '#fff' : '#666', fontWeight: 600
                        }}>
                          {v === 1 ? <CrownOutlined /> : v}
                        </span>
                      )},
                      { title: '教师', dataIndex: 'name', render: (v: string, r: any) => (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar size="small" icon={<UserOutlined />} style={{ marginRight: 8 }} />
                          <span style={{ fontWeight: 500 }}>{v}</span>
                        </div>
                      )},
                      { title: '学院', dataIndex: 'dept', render: (v: string) => <Tag>{v}</Tag> },
                      { title: '专注度', dataIndex: 'attention', render: (v: number) => <span style={{ color: '#52c41a' }}><EyeOutlined /> {v}%</span> },
                      { title: '互动率', dataIndex: 'interaction', render: (v: number) => <span style={{ color: '#3f7054' }}><TeamOutlined /> {v}%</span> },
                      { title: '满意度', dataIndex: 'satisfaction', render: (v: number) => <span style={{ color: '#faad14' }}><StarOutlined /> {v}</span> },
                      { title: '综合分', dataIndex: 'overall', render: (v: number) => <Tag color="green" style={{ fontWeight: 600 }}>{v}</Tag> },
                    ]} />
                </Card>

                {/* 新进教师培养 */}
                <Card title={<><RocketOutlined style={{ marginRight: 8, color: '#3f7054' }} />新进教师培养</>}>
                  {newTeachers.map(t => (
                    <div key={t.id} style={{ marginBottom: 16, padding: 16, background: '#f6ffed', borderRadius: 8, border: '1px solid #b7eb8f' }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                        <Avatar size={48} icon={<UserOutlined />} style={{ background: '#3f7054' }} />
                        <div style={{ marginLeft: 12, flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 16 }}>{t.name} <Tag color="blue">新进教师</Tag></div>
                          <div style={{ color: '#666', fontSize: 12 }}>{t.department} · {t.title} · 教龄{t.profile.experience}年</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ color: '#52c41a', fontSize: 24, fontWeight: 600 }}>{t.rating}</div>
                          <div style={{ color: '#999', fontSize: 12 }}>当前评分</div>
                        </div>
                      </div>
                      <Divider style={{ margin: '12px 0' }} />
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontWeight: 500, marginBottom: 8 }}><RobotOutlined style={{ color: '#3f7054', marginRight: 8 }} />AI培养建议</div>
                        <div style={{ color: '#666', marginBottom: 8 }}>{t.aiEvaluation?.prediction}</div>
                      </div>
                      <Row gutter={16}>
                        <Col span={12}>
                          <div style={{ fontWeight: 500, marginBottom: 8, color: '#52c41a' }}><CheckCircleOutlined /> 优势</div>
                          <ul style={{ paddingLeft: 20, margin: 0, color: '#666' }}>
                            {t.aiEvaluation?.strengths.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </Col>
                        <Col span={12}>
                          <div style={{ fontWeight: 500, marginBottom: 8, color: '#faad14' }}><BulbOutlined /> 待提升</div>
                          <ul style={{ paddingLeft: 20, margin: 0, color: '#666' }}>
                            {t.aiEvaluation?.improvements.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </Col>
                      </Row>
                    </div>
                  ))}
                </Card>
              </Col>

              {/* 预警教师 */}
              <Col span={10}>
                <Card title={<><WarningOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />预警教师</>} 
                  extra={<Tag color="red">{warningTeachers.length}人</Tag>}>
                  {warningTeachers.map((w) => (
                    <div key={w.id} style={{ 
                      marginBottom: 12, padding: 16, borderRadius: 8, cursor: 'pointer',
                      background: w.level === 'high' ? '#fff2f0' : w.level === 'medium' ? '#fffbe6' : '#f6ffed',
                      border: `1px solid ${w.level === 'high' ? '#ffccc7' : w.level === 'medium' ? '#ffe58f' : '#b7eb8f'}`,
                      transition: 'all 0.3s'
                    }} onClick={() => openWarningDetail(w)}
                      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                        <Badge status={w.level === 'high' ? 'error' : w.level === 'medium' ? 'warning' : 'success'} />
                        <span style={{ marginLeft: 8, fontWeight: 600, fontSize: 15 }}>{w.name}</span>
                        <Tag style={{ marginLeft: 8 }} color={w.level === 'high' ? 'red' : w.level === 'medium' ? 'orange' : 'green'}>
                          {w.level === 'high' ? '严重' : w.level === 'medium' ? '中等' : '轻微'}
                        </Tag>
                        <span style={{ marginLeft: 'auto', color: '#3f7054', fontSize: 12 }}>点击查看详情 →</span>
                      </div>
                      <div style={{ color: '#666', marginBottom: 8 }}>{w.department}</div>
                      <div style={{ 
                        color: w.level === 'high' ? '#ff4d4f' : w.level === 'medium' ? '#faad14' : '#52c41a', 
                        fontSize: 13 
                      }}>
                        <ExclamationCircleOutlined style={{ marginRight: 4 }} />{w.issue}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: 8, gap: 16 }}>
                        <span style={{ fontSize: 12, color: '#999' }}>
                          当前: <span style={{ color: w.details.currentScore < 75 ? '#ff4d4f' : '#faad14', fontWeight: 600 }}>{w.details.currentScore}分</span>
                        </span>
                        <span style={{ fontSize: 12, color: '#999' }}>
                          {w.details.trend === 'down' ? <FallOutlined style={{ color: '#ff4d4f' }} /> : <RiseOutlined style={{ color: '#52c41a' }} />}
                          {' '}较上期 {w.details.trend === 'down' ? '-' : '+'}{Math.abs(w.details.currentScore - w.details.previousScore).toFixed(1)}
                        </span>
                        <span style={{ fontSize: 12, color: '#999' }}>持续{w.details.weeks}周</span>
                      </div>
                    </div>
                  ))}
                  <Alert 
                    message="点击预警教师卡片可查看详细的AI评价与改进建议"
                    type="info" showIcon style={{ marginTop: 16 }}
                  />
                </Card>
              </Col>
            </Row>
          ),
        },
      ]} />

      {/* 预警教师详情弹窗 */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <WarningOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
            预警教师详情 - {selectedWarningTeacher?.name}
          </div>
        }
        open={warningModalVisible}
        onCancel={() => setWarningModalVisible(false)}
        width={700}
        footer={[
          <Button key="close" onClick={() => setWarningModalVisible(false)}>关闭</Button>,
          <Button key="plan" type="primary" icon={<SolutionOutlined />}>生成改进计划</Button>
        ]}
      >
        {selectedWarningTeacher && (
          <>
            {/* 基本信息 */}
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar size={64} icon={<UserOutlined />} style={{ background: '#ff4d4f' }} />
                    <div style={{ marginLeft: 16 }}>
                      <div style={{ fontSize: 18, fontWeight: 600 }}>{selectedWarningTeacher.name}</div>
                      <div style={{ color: '#666' }}>{selectedWarningTeacher.department}</div>
                      <Tag color={selectedWarningTeacher.level === 'high' ? 'red' : selectedWarningTeacher.level === 'medium' ? 'orange' : 'green'} style={{ marginTop: 4 }}>
                        {selectedWarningTeacher.level === 'high' ? '严重预警' : selectedWarningTeacher.level === 'medium' ? '中等预警' : '轻微预警'}
                      </Tag>
                    </div>
                  </div>
                </Col>
                <Col span={12}>
                  <Row gutter={8}>
                    <Col span={8}>
                      <Statistic title="当前分数" value={selectedWarningTeacher.details.currentScore} 
                        valueStyle={{ color: selectedWarningTeacher.details.currentScore < 75 ? '#ff4d4f' : '#faad14' }} />
                    </Col>
                    <Col span={8}>
                      <Statistic title="上期分数" value={selectedWarningTeacher.details.previousScore} />
                    </Col>
                    <Col span={8}>
                      <Statistic title="持续周数" value={selectedWarningTeacher.details.weeks} suffix="周" 
                        valueStyle={{ color: '#ff4d4f' }} />
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Card>

            {/* 问题描述 */}
            <Alert
              message="预警问题"
              description={selectedWarningTeacher.issue}
              type={selectedWarningTeacher.level === 'high' ? 'error' : selectedWarningTeacher.level === 'medium' ? 'warning' : 'info'}
              showIcon
              style={{ marginBottom: 16 }}
            />

            {/* AI评价与建议 */}
            <Card title={<><RobotOutlined style={{ marginRight: 8, color: '#3f7054' }} />AI评价与建议</>} size="small" style={{ marginBottom: 16 }}>
              <ul style={{ paddingLeft: 20, margin: 0 }}>
                {selectedWarningTeacher.aiSuggestions.map((s, i) => (
                  <li key={i} style={{ marginBottom: 8, color: '#666' }}>
                    <BulbOutlined style={{ color: '#faad14', marginRight: 8 }} />{s}
                  </li>
                ))}
              </ul>
            </Card>

            {/* 改进计划 */}
            <Card title={<><SolutionOutlined style={{ marginRight: 8, color: '#52c41a' }} />改进计划</>} size="small">
              <Timeline
                items={selectedWarningTeacher.improvementPlan.map((plan, i) => ({
                  color: i === 0 ? 'blue' : 'gray',
                  children: (
                    <div>
                      <span style={{ fontWeight: i === 0 ? 600 : 400 }}>{plan}</span>
                      {i === 0 && <Tag color="blue" style={{ marginLeft: 8 }}>进行中</Tag>}
                    </div>
                  )
                }))}
              />
            </Card>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Teacher;
