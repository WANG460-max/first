import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Table, Row, Col, Tag, Tabs, Statistic, Select, Button, Modal, Descriptions, Rate, Timeline, Avatar, Input, DatePicker, Space, Progress } from 'antd';
import { EyeOutlined, FileTextOutlined, UserOutlined, CalendarOutlined, StarOutlined, SearchOutlined, BarChartOutlined, UnorderedListOutlined, CheckCircleOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';

const { RangePicker } = DatePicker;

interface ObservationRecord {
  id: string;
  observer: string;
  observerTitle: string;
  teacher: string;
  teacherDept: string;
  course: string;
  className: string;
  date: string;
  period: string;
  location: string;
  scores: {
    diversity: number;
    interaction: number;
    guidance: number;
    participation: number;
    discipline: number;
  };
  totalScore: number;
  grade: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  status: 'completed' | 'draft';
}

const ClassObservation: React.FC = () => {
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<ObservationRecord | null>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');

  const records: ObservationRecord[] = [
    {
      id: '1', observer: '王建国', observerTitle: '教学督导（高级）',
      teacher: '李伟明', teacherDept: '计算机学院', course: '数据结构与算法',
      className: '计算机2302班', date: '2026-02-28', period: '第3-4节',
      location: '教学楼A301',
      scores: { diversity: 88, interaction: 92, guidance: 85, participation: 80, discipline: 95 },
      totalScore: 88.1, grade: '良好',
      summary: '教师教学态度认真，课堂组织有序。采用了案例教学和互动问答相结合的方式，学生参与度较高。建议增加实践环节，让学生在课堂上有更多动手机会。',
      strengths: ['课堂互动形式多样，善于引导学生思考', '板书清晰，讲解条理分明', '能及时关注学生反馈并调整教学节奏'],
      improvements: ['实践环节偏少，建议增加编程演示', '后排学生关注度有待提高'],
      status: 'completed',
    },
    {
      id: '2', observer: '张红梅', observerTitle: '教学督导（特级）',
      teacher: '陈建华', teacherDept: '计算机学院', course: '操作系统原理',
      className: '软件工程2301班', date: '2026-02-27', period: '第1-2节',
      location: '教学楼B205',
      scores: { diversity: 72, interaction: 68, guidance: 65, participation: 70, discipline: 88 },
      totalScore: 72.1, grade: '一般',
      summary: '教师基本功扎实，但教学方式较为单一，以讲授为主。课堂纪律良好但学生主动参与不足。建议采用更多互动教学方法，提高师生互动频率。',
      strengths: ['专业知识扎实，讲解准确', '课堂纪律管理良好'],
      improvements: ['教学方式单一，缺乏互动环节', '巡回指导频次不足', '建议使用更多多媒体教学资源'],
      status: 'completed',
    },
    {
      id: '3', observer: '李国强', observerTitle: '教学督导（高级）',
      teacher: '赵敏芳', teacherDept: '计算机学院', course: '计算机网络',
      className: '网络工程2302班', date: '2026-02-26', period: '第5-6节',
      location: '实验楼C102',
      scores: { diversity: 95, interaction: 90, guidance: 92, participation: 88, discipline: 90 },
      totalScore: 91.1, grade: '优秀',
      summary: '教师教学水平突出，课堂设计精巧。将理论与实验相结合，利用Wireshark抓包工具进行现场演示，学生兴趣浓厚。值得全院推广学习。',
      strengths: ['理论与实践结合紧密', '教学工具运用熟练，演示效果好', '善于调动学生积极性', '巡回指导到位，关注每位学生'],
      improvements: ['部分内容讲解速度偏快，可适当放慢'],
      status: 'completed',
    },
    {
      id: '4', observer: '王建国', observerTitle: '教学督导（高级）',
      teacher: '刘志强', teacherDept: '计算机学院', course: '人工智能导论',
      className: '人工智能2301班', date: '2026-02-25', period: '第3-4节',
      location: '教学楼A405',
      scores: { diversity: 82, interaction: 85, guidance: 78, participation: 83, discipline: 92 },
      totalScore: 84.0, grade: '良好',
      summary: '教师对AI领域有较深理解，能结合前沿案例讲解。课堂氛围活跃，学生讨论环节质量较高。建议适当控制讨论时间，确保教学进度。',
      strengths: ['前沿案例丰富，能激发学生兴趣', '鼓励学生自主思考和讨论', '教学内容紧跟行业发展'],
      improvements: ['讨论环节时间控制待加强', '巡回指导可以更频繁'],
      status: 'completed',
    },
    {
      id: '5', observer: '张红梅', observerTitle: '教学督导（特级）',
      teacher: '孙丽华', teacherDept: '数学学院', course: '高等数学B',
      className: '数据科学2201班', date: '2026-02-24', period: '第1-2节',
      location: '教学楼D301',
      scores: { diversity: 65, interaction: 58, guidance: 60, participation: 55, discipline: 85 },
      totalScore: 63.8, grade: '一般',
      summary: '教师板书功底深厚，但教学互动明显不足。大部分时间为单向讲授，学生参与度低。强烈建议参加教学方法培训，学习互动式教学技巧。',
      strengths: ['数学功底深厚，推导严谨', '板书工整清晰'],
      improvements: ['互动环节严重不足', '教学手段单一', '学生参与度低，需改变教学策略', '建议参加互动教学方法培训'],
      status: 'completed',
    },
    {
      id: '6', observer: '李国强', observerTitle: '教学督导（高级）',
      teacher: '李伟明', teacherDept: '计算机学院', course: '数据结构与算法',
      className: '计算机2301班', date: '2026-02-21', period: '第5-6节',
      location: '实验楼C201',
      scores: { diversity: 90, interaction: 88, guidance: 82, participation: 85, discipline: 93 },
      totalScore: 87.5, grade: '良好',
      summary: '教师表现稳定，本次课程采用翻转课堂模式，学生课前预习+课上实践的模式效果较好。',
      strengths: ['翻转课堂模式运用得当', '实践环节设计合理', '能因材施教，对不同水平学生给予针对性指导'],
      improvements: ['个别学生预习效果不佳，需加强课前引导'],
      status: 'completed',
    },
  ];

  const filteredRecords = records.filter(r => {
    if (selectedDept !== 'all' && r.teacherDept !== selectedDept) return false;
    if (searchText && !r.teacher.includes(searchText) && !r.course.includes(searchText) && !r.observer.includes(searchText)) return false;
    return true;
  });

  const avgScore = records.length > 0 ? (records.reduce((s, r) => s + r.totalScore, 0) / records.length).toFixed(1) : '0';
  const excellentCount = records.filter(r => r.totalScore >= 90).length;
  const gradeColor = (grade: string) => grade === '优秀' ? 'green' : grade === '良好' ? 'blue' : grade === '一般' ? 'orange' : 'red';

  const dimensionNames = ['教学多样性', '师生互动率', '巡回指导率', '学生参与度', '课堂纪律度'];
  const dimensionKeys: (keyof ObservationRecord['scores'])[] = ['diversity', 'interaction', 'guidance', 'participation', 'discipline'];

  const radarOption = {
    tooltip: {},
    legend: { data: records.slice(0, 4).map(r => r.teacher), bottom: 0 },
    radar: {
      indicator: dimensionNames.map(name => ({ name, max: 100 })),
      radius: '60%',
    },
    series: [{
      type: 'radar',
      data: records.slice(0, 4).map(r => ({
        value: dimensionKeys.map(k => r.scores[k]),
        name: r.teacher,
      })),
    }],
  };

  const dimAvg = dimensionKeys.map((key, i) => ({
    name: dimensionNames[i],
    avg: Number((records.reduce((s, r) => s + r.scores[key], 0) / records.length).toFixed(1)),
  }));

  const barOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: 80, right: 20, top: 10, bottom: 25 },
    xAxis: { type: 'value' as const, max: 100 },
    yAxis: { type: 'category' as const, data: dimAvg.map(d => d.name) },
    series: [{
      type: 'bar',
      data: dimAvg.map(d => ({
        value: d.avg,
        itemStyle: { color: d.avg >= 85 ? '#52c41a' : d.avg >= 70 ? '#3f7054' : '#ff4d4f' },
      })),
      barWidth: 20,
      label: { show: true, position: 'right', formatter: '{c}' },
    }],
  };

  const columns = [
    {
      title: '听课日期', dataIndex: 'date', width: 110, sorter: (a: ObservationRecord, b: ObservationRecord) => a.date.localeCompare(b.date),
    },
    {
      title: '督导专家', dataIndex: 'observer', width: 100,
      render: (name: string, record: ObservationRecord) => (
        <span><Avatar size="small" icon={<UserOutlined />} style={{ marginRight: 4 }} />{name}</span>
      ),
    },
    {
      title: '授课教师', dataIndex: 'teacher', width: 100,
    },
    {
      title: '课程', dataIndex: 'course', width: 150,
    },
    {
      title: '班级', dataIndex: 'className', width: 140,
    },
    {
      title: '综合评分', dataIndex: 'totalScore', width: 100, sorter: (a: ObservationRecord, b: ObservationRecord) => a.totalScore - b.totalScore,
      render: (score: number) => <span style={{ fontWeight: 600, color: score >= 90 ? '#52c41a' : score >= 75 ? '#3f7054' : '#ff4d4f' }}>{score}</span>,
    },
    {
      title: '评级', dataIndex: 'grade', width: 80,
      render: (grade: string) => <Tag color={gradeColor(grade)}>{grade}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', width: 80,
      render: (status: string) => status === 'completed'
        ? <Tag color="green" icon={<CheckCircleOutlined />}>已完成</Tag>
        : <Tag color="orange" icon={<ClockCircleOutlined />}>草稿</Tag>,
    },
    {
      title: '操作', width: 80,
      render: (_: unknown, record: ObservationRecord) => (
        <Button type="link" size="small" icon={<EyeOutlined />}
          onClick={() => { setCurrentRecord(record); setDetailVisible(true); }}>
          详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <FileTextOutlined style={{ color: '#3f7054' }} /> 听课记录
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 4 }}>教学督导听课评价管理</span>
      </h2>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic title="听课总次数" value={records.length} prefix={<EyeOutlined />}
              valueStyle={{ color: '#3f7054' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic title="平均评分" value={avgScore} prefix={<StarOutlined />} suffix="分"
              valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic title="优秀课堂" value={excellentCount} prefix={<CheckCircleOutlined />} suffix="次"
              valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic title="参与督导" value={Array.from(new Set(records.map(r => r.observer))).length} prefix={<TeamOutlined />} suffix="人"
              valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
      </Row>

      <Tabs defaultActiveKey="list" items={[
        {
          key: 'list',
          label: <><UnorderedListOutlined /> 听课记录</>,
          children: (
            <>
              <Card size="small" style={{ marginBottom: 16 }}>
                <Space>
                  <Input prefix={<SearchOutlined />} placeholder="搜索教师/课程/督导"
                    value={searchText} onChange={e => setSearchText(e.target.value)}
                    style={{ width: 200 }} size="small" allowClear />
                  <Select value={selectedDept} onChange={setSelectedDept} style={{ width: 130 }} size="small"
                    options={[
                      { value: 'all', label: '全部学院' },
                      { value: '计算机学院', label: '计算机学院' },
                      { value: '数学学院', label: '数学学院' },
                    ]}
                  />
                  <RangePicker size="small" style={{ width: 240 }} />
                </Space>
              </Card>
              <Table dataSource={filteredRecords} columns={columns} rowKey="id" size="small"
                pagination={{ pageSize: 10, showTotal: total => `共 ${total} 条记录` }} />
            </>
          ),
        },
        {
          key: 'analysis',
          label: <><BarChartOutlined /> 数据分析</>,
          children: (
            <Row gutter={16}>
              <Col span={12}>
                <Card title="教师评分雷达图（近期）" size="small">
                  <ReactECharts option={radarOption} style={{ height: 350 }} />
                </Card>
              </Col>
              <Col span={12}>
                <Card title="各维度平均分" size="small">
                  <ReactECharts option={barOption} style={{ height: 350 }} />
                </Card>
              </Col>
            </Row>
          ),
        },
      ]} />

      <Modal
        title={<><FileTextOutlined style={{ color: '#3f7054' }} /> 听课记录详情</>}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={<Button onClick={() => setDetailVisible(false)}>关闭</Button>}
        width={700}
      >
        {currentRecord && (
          <div>
            <Descriptions bordered column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="督导专家">
                <Avatar size="small" icon={<UserOutlined />} style={{ marginRight: 4 }} />
                {currentRecord.observer}（{currentRecord.observerTitle}）
              </Descriptions.Item>
              <Descriptions.Item label="听课日期">
                <CalendarOutlined style={{ marginRight: 4 }} />{currentRecord.date} {currentRecord.period}
              </Descriptions.Item>
              <Descriptions.Item label="授课教师">{currentRecord.teacher}</Descriptions.Item>
              <Descriptions.Item label="所属学院">{currentRecord.teacherDept}</Descriptions.Item>
              <Descriptions.Item label="课程名称">{currentRecord.course}</Descriptions.Item>
              <Descriptions.Item label="授课班级">{currentRecord.className}</Descriptions.Item>
              <Descriptions.Item label="教室">{currentRecord.location}</Descriptions.Item>
              <Descriptions.Item label="综合评分">
                <span style={{ fontSize: 18, fontWeight: 700, color: currentRecord.totalScore >= 90 ? '#52c41a' : currentRecord.totalScore >= 75 ? '#3f7054' : '#ff4d4f' }}>
                  {currentRecord.totalScore}
                </span>
                <Tag color={gradeColor(currentRecord.grade)} style={{ marginLeft: 8 }}>{currentRecord.grade}</Tag>
              </Descriptions.Item>
            </Descriptions>

            <Card title="五维度评分" size="small" style={{ marginBottom: 16 }}>
              {dimensionKeys.map((key, i) => (
                <div key={key} style={{ marginBottom: 8 }}>
                  <Row align="middle">
                    <Col span={5} style={{ fontSize: 13 }}>{dimensionNames[i]}</Col>
                    <Col span={15}><Progress percent={currentRecord.scores[key]} strokeColor={currentRecord.scores[key] >= 85 ? '#52c41a' : currentRecord.scores[key] >= 70 ? '#3f7054' : '#ff4d4f'} size="small" /></Col>
                    <Col span={4} style={{ textAlign: 'right', fontWeight: 600 }}>{currentRecord.scores[key]}分</Col>
                  </Row>
                </div>
              ))}
            </Card>

            <Card title="评价总结" size="small" style={{ marginBottom: 16 }}>
              <p style={{ margin: 0, lineHeight: 1.8 }}>{currentRecord.summary}</p>
            </Card>

            <Row gutter={16}>
              <Col span={12}>
                <Card title={<span style={{ color: '#52c41a' }}>教学亮点</span>} size="small">
                  <Timeline items={currentRecord.strengths.map(s => ({
                    color: 'green',
                    children: s,
                  }))} />
                </Card>
              </Col>
              <Col span={12}>
                <Card title={<span style={{ color: '#faad14' }}>改进建议</span>} size="small">
                  <Timeline items={currentRecord.improvements.map(s => ({
                    color: 'orange',
                    children: s,
                  }))} />
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ClassObservation;
