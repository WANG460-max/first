import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Row, Col, Table, Tag, Button, Input, Modal, Form, Select, message, Avatar, Descriptions, Space, Statistic, Badge, Tooltip, Rate, Progress, Tabs } from 'antd';
import {
  SafetyCertificateOutlined,
  UserOutlined,
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  PhoneOutlined,
  MailOutlined,
  TrophyOutlined,
  CalendarOutlined,
  TeamOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  BarChartOutlined,
  FireOutlined,
  ScheduleOutlined,
  AuditOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  EnvironmentOutlined,
  BookOutlined,
} from '@ant-design/icons';

const SupervisorExpert: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState<any>(null);
  const [form] = Form.useForm();

  const expertList = [
    {
      id: '1', name: '张建国', gender: '男', age: 55, title: '教授', degree: '博士',
      dept: '计算机学院', phone: '138****1234', email: 'zjg@edu.cn',
      specialty: ['教学方法', '课程设计', '实验教学'],
      level: '校级督导', status: 'active', joinDate: '2020-03-15',
      totalInspections: 126, thisMonthInspections: 8, rating: 4.8,
      recentTasks: [
        { date: '2026-01-28', course: '数据结构', teacher: '王老师', result: '优秀' },
        { date: '2026-01-25', course: '操作系统', teacher: '李老师', result: '良好' },
        { date: '2026-01-22', course: '计算机网络', teacher: '赵老师', result: '优秀' },
      ],
    },
    {
      id: '2', name: '李淑芬', gender: '女', age: 52, title: '教授', degree: '博士',
      dept: '软件学院', phone: '139****5678', email: 'lsf@edu.cn',
      specialty: ['软件工程', '项目管理', '教学评估'],
      level: '校级督导', status: 'active', joinDate: '2019-09-01',
      totalInspections: 158, thisMonthInspections: 10, rating: 4.9,
      recentTasks: [
        { date: '2026-01-29', course: '软件工程', teacher: '陈老师', result: '优秀' },
        { date: '2026-01-26', course: '项目管理', teacher: '刘老师', result: '良好' },
        { date: '2026-01-23', course: '需求分析', teacher: '周老师', result: '一般' },
      ],
    },
    {
      id: '3', name: '王明远', gender: '男', age: 48, title: '副教授', degree: '博士',
      dept: '人工智能学院', phone: '137****9012', email: 'wmy@edu.cn',
      specialty: ['人工智能', '机器学习', '班级管理'],
      level: '校级督导', status: 'active', joinDate: '2021-06-10',
      totalInspections: 89, thisMonthInspections: 6, rating: 4.5,
      recentTasks: [
        { date: '2026-01-27', course: '机器学习', teacher: '孙老师', result: '良好' },
        { date: '2026-01-24', course: '深度学习', teacher: '吴老师', result: '优秀' },
      ],
    },
    {
      id: '4', name: '陈慧敏', gender: '女', age: 50, title: '教授', degree: '博士',
      dept: '数据科学学院', phone: '136****3456', email: 'chm@edu.cn',
      specialty: ['数据分析', '统计学', '教学研究'],
      level: '校级督导', status: 'active', joinDate: '2022-01-05',
      totalInspections: 67, thisMonthInspections: 5, rating: 4.6,
      recentTasks: [
        { date: '2026-01-28', course: '概率论', teacher: '张老师', result: '优秀' },
        { date: '2026-01-25', course: '数据挖掘', teacher: '钱老师', result: '良好' },
      ],
    },
    {
      id: '5', name: '刘国强', gender: '男', age: 58, title: '教授', degree: '博士',
      dept: '计算机学院', phone: '135****7890', email: 'lgq@edu.cn',
      specialty: ['计算机体系结构', '教育管理', '质量评估'],
      level: '校级督导', status: 'inactive', joinDate: '2018-03-20',
      totalInspections: 203, thisMonthInspections: 0, rating: 4.7,
      recentTasks: [],
    },
    {
      id: '6', name: '赵丽华', gender: '女', age: 45, title: '副教授', degree: '硕士',
      dept: '软件学院', phone: '133****2345', email: 'zlh@edu.cn',
      specialty: ['Web开发', '教学设计', '课程思政'],
      level: '院级督导', status: 'active', joinDate: '2023-09-01',
      totalInspections: 34, thisMonthInspections: 4, rating: 4.3,
      recentTasks: [
        { date: '2026-01-29', course: 'Web前端', teacher: '马老师', result: '良好' },
      ],
    },
  ];

  // 督导任务数据
  const taskList = [
    { id: 'T1', expert: '张建国', course: '数据结构', teacher: '王老师', className: '计算机2301班', classroom: '教一楼301', date: '2026-02-16', period: '第3节', status: 'completed', result: '优秀', score: 92 },
    { id: 'T2', expert: '张建国', course: '操作系统', teacher: '李老师', className: '计算机2302班', classroom: '教二楼205', date: '2026-02-18', period: '第5节', status: 'completed', result: '良好', score: 85 },
    { id: 'T3', expert: '李淑芬', course: '软件工程', teacher: '陈老师', className: '软件2301班', classroom: '教三楼102', date: '2026-02-17', period: '第2节', status: 'completed', result: '优秀', score: 94 },
    { id: 'T4', expert: '李淑芬', course: '项目管理', teacher: '刘老师', className: '软件2302班', classroom: '教一楼405', date: '2026-02-19', period: '第6节', status: 'processing', result: '', score: 0 },
    { id: 'T5', expert: '王明远', course: '机器学习', teacher: '孙老师', className: '人工智能2301班', classroom: 'A301教室', date: '2026-02-20', period: '第1节', status: 'pending', result: '', score: 0 },
    { id: 'T6', expert: '王明远', course: '深度学习', teacher: '吴老师', className: '人工智能2302班', classroom: '教二楼308', date: '2026-02-21', period: '第3节', status: 'pending', result: '', score: 0 },
    { id: 'T7', expert: '陈慧敏', course: '概率论', teacher: '张老师', className: '数据科学2301班', classroom: '教一楼201', date: '2026-02-16', period: '第4节', status: 'completed', result: '优秀', score: 91 },
    { id: 'T8', expert: '陈慧敏', course: '数据挖掘', teacher: '钱老师', className: '数据科学2302班', classroom: '教三楼205', date: '2026-02-22', period: '第7节', status: 'pending', result: '', score: 0 },
    { id: 'T9', expert: '赵丽华', course: 'Web前端开发', teacher: '马老师', className: '软件2303班', classroom: '实验楼A201', date: '2026-02-18', period: '第5节', status: 'processing', result: '', score: 0 },
    { id: 'T10', expert: '张建国', course: '计算机网络', teacher: '赵老师', className: '计算机2303班', classroom: '教二楼102', date: '2026-02-23', period: '第2节', status: 'pending', result: '', score: 0 },
  ];

  // 课堂信息校验 - 排课系统数据
  const scheduleData = [
    { course: '数据结构', teacher: '王老师', className: '计算机2301班', classroom: '教一楼301', weekday: '周一', period: '第3节', weeks: '1-16周' },
    { course: '操作系统', teacher: '李老师', className: '计算机2302班', classroom: '教二楼205', weekday: '周三', period: '第5节', weeks: '1-16周' },
    { course: '软件工程', teacher: '陈老师', className: '软件2301班', classroom: '教三楼102', weekday: '周二', period: '第2节', weeks: '1-16周' },
    { course: '机器学习', teacher: '孙老师', className: '人工智能2301班', classroom: 'A301教室', weekday: '周四', period: '第1节', weeks: '1-14周' },
    { course: '概率论', teacher: '张老师', className: '数据科学2301班', classroom: '教一楼201', weekday: '周一', period: '第4节', weeks: '1-16周' },
    { course: 'Web前端开发', teacher: '马老师', className: '软件2303班', classroom: '实验楼A201', weekday: '周三', period: '第5节', weeks: '1-16周' },
    { course: '深度学习', teacher: '吴老师', className: '人工智能2302班', classroom: '教二楼308', weekday: '周五', period: '第3节', weeks: '3-16周' },
    { course: '项目管理', teacher: '刘老师', className: '软件2302班', classroom: '教一楼405', weekday: '周四', period: '第6节', weeks: '1-16周' },
    { course: '计算机网络', teacher: '赵老师', className: '计算机2303班', classroom: '教二楼102', weekday: '周一', period: '第2节', weeks: '1-16周' },
    { course: '数据挖掘', teacher: '钱老师', className: '数据科学2302班', classroom: '教三楼205', weekday: '周六', period: '第7节', weeks: '5-16周' },
  ];

  const [verifyForm] = Form.useForm();
  const [verifyResult, setVerifyResult] = useState<any>(null);

  const handleVerify = () => {
    verifyForm.validateFields().then(values => {
      const match = scheduleData.find(s =>
        s.course === values.course && s.teacher === values.teacher
      );
      if (match) {
        const issues: string[] = [];
        if (match.classroom !== values.classroom) issues.push(`教室不匹配：排课为"${match.classroom}"，填写为"${values.classroom}"`);
        if (match.className !== values.className) issues.push(`班级不匹配：排课为"${match.className}"，填写为"${values.className}"`);
        if (match.period !== values.period) issues.push(`节次不匹配：排课为"${match.period}"，填写为"${values.period}"`);
        setVerifyResult({
          status: issues.length === 0 ? 'success' : 'warning',
          match,
          issues,
          message: issues.length === 0 ? '课堂信息校验通过，与排课系统完全匹配！' : `发现${issues.length}项不一致`,
        });
      } else {
        setVerifyResult({
          status: 'error',
          match: null,
          issues: ['未在排课系统中找到该课程与教师的组合，请核实信息'],
          message: '未找到匹配的排课记录',
        });
      }
    });
  };

  const filteredList = expertList.filter(e =>
    e.name.includes(searchText) || e.dept.includes(searchText) || e.specialty.some(s => s.includes(searchText))
  );

  const showDetail = (record: any) => {
    setSelectedExpert(record);
    setDetailModalVisible(true);
  };

  const handleAdd = () => {
    form.validateFields().then(() => {
      message.success('督导专家添加成功');
      setAddModalVisible(false);
      form.resetFields();
    });
  };

  const columns = [
    {
      title: '专家信息',
      key: 'info',
      width: 200,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar size={36} style={{ background: record.gender === '男' ? '#3f7054' : '#eb2f96', flexShrink: 0 }}>
            {record.name.charAt(0)}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600 }}>{record.name}</div>
            <div style={{ fontSize: 12, color: '#999' }}>{record.title} · {record.dept}</div>
          </div>
        </div>
      ),
    },
    {
      title: '督导级别',
      dataIndex: 'level',
      width: 100,
      render: (v: string) => (
        <Tag color={v === '校级督导' ? 'blue' : 'default'}>{v}</Tag>
      ),
    },
    {
      title: '专长领域',
      dataIndex: 'specialty',
      width: 220,
      render: (v: string[]) => v.map(s => <Tag key={s} style={{ marginBottom: 2 }}>{s}</Tag>),
    },
    {
      title: '累计听课',
      dataIndex: 'totalInspections',
      width: 90,
      sorter: (a: any, b: any) => a.totalInspections - b.totalInspections,
      render: (v: number) => <span style={{ fontWeight: 600, color: '#3f7054' }}>{v}次</span>,
    },
    {
      title: '本月听课',
      dataIndex: 'thisMonthInspections',
      width: 90,
      render: (v: number) => <span style={{ fontWeight: 600 }}>{v}次</span>,
    },
    {
      title: '评分',
      dataIndex: 'rating',
      width: 80,
      sorter: (a: any, b: any) => a.rating - b.rating,
      render: (v: number) => <span style={{ color: '#faad14', fontWeight: 600 }}>{v}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      filters: [
        { text: '在任', value: 'active' },
        { text: '离任', value: 'inactive' },
      ],
      onFilter: (value: any, record: any) => record.status === value,
      render: (v: string) => (
        <Badge status={v === 'active' ? 'success' : 'default'} text={v === 'active' ? '在任' : '离任'} />
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, record: any) => (
        <Space>
          <Tooltip title="查看详情">
            <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>详情</Button>
          </Tooltip>
          <Tooltip title="编辑">
            <Button type="link" size="small" icon={<EditOutlined />} />
          </Tooltip>
          <Tooltip title="删除">
            <Button type="link" size="small" danger icon={<DeleteOutlined />} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>
        <SafetyCertificateOutlined style={{ marginRight: 8, color: '#3f7054' }} />
        督导专家管理
      </h2>

      {/* 统计卡片 */}
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '督导专家总数', value: expertList.length, suffix: '人', icon: <TeamOutlined />, color: '#3f7054', bg: '#f2f7f3' },
          { title: '在任专家', value: expertList.filter(e => e.status === 'active').length, suffix: '人', icon: <CheckCircleOutlined />, color: '#52c41a', bg: '#f6ffed' },
          { title: '本月听课总次数', value: expertList.reduce((sum, e) => sum + e.thisMonthInspections, 0), suffix: '次', icon: <FireOutlined />, color: '#faad14', bg: '#fffbe6' },
          { title: '平均评分', value: (expertList.reduce((sum, e) => sum + e.rating, 0) / expertList.length).toFixed(1), suffix: '分', icon: <TrophyOutlined />, color: '#722ed1', bg: '#f9f0ff' },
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
          label: <><TeamOutlined /> 专家列表</>,
          children: (
            <>
              <Card size="small" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Input placeholder="搜索专家姓名、学院或专长..." prefix={<SearchOutlined />} style={{ width: 320 }} value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddModalVisible(true)}>添加督导专家</Button>
                </div>
              </Card>
              <Card size="small">
                <Table dataSource={filteredList} columns={columns} rowKey="id" size="middle" pagination={{ pageSize: 10, showTotal: total => `共 ${total} 位督导专家` }} />
              </Card>
            </>
          ),
        },
        {
          key: 'workload',
          label: <><BarChartOutlined /> 工作量统计</>,
          children: (
            <Row gutter={16}>
              <Col span={14}>
                <Card title={<><BarChartOutlined /> 专家听课量对比</>} size="small" style={{ marginBottom: 16 }}>
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                      legend: { data: ['累计听课', '本月听课'], top: 0 },
                      grid: { left: 80, right: 20, top: 35, bottom: 10 },
                      xAxis: { type: 'value' },
                      yAxis: { type: 'category', data: expertList.filter(e => e.status === 'active').map(e => e.name) },
                      series: [
                        { name: '累计听课', type: 'bar', data: expertList.filter(e => e.status === 'active').map(e => e.totalInspections), barWidth: 14, itemStyle: { color: '#3f7054', borderRadius: [0, 4, 4, 0] } },
                        { name: '本月听课', type: 'bar', data: expertList.filter(e => e.status === 'active').map(e => e.thisMonthInspections), barWidth: 14, itemStyle: { color: '#52c41a', borderRadius: [0, 4, 4, 0] } },
                      ],
                    }}
                    style={{ height: 260 }}
                  />
                </Card>
                <Card title={<><TrophyOutlined /> 专家综合评分排名</>} size="small">
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis' },
                      grid: { left: 80, right: 30, top: 15, bottom: 25 },
                      xAxis: { type: 'category', data: [...expertList].sort((a, b) => b.rating - a.rating).map(e => e.name), axisLabel: { fontSize: 11 } },
                      yAxis: { type: 'value', min: 4, max: 5, axisLabel: { formatter: '{value}分' } },
                      series: [{
                        type: 'bar',
                        data: [...expertList].sort((a, b) => b.rating - a.rating).map(e => ({
                          value: e.rating,
                          itemStyle: {
                            color: e.rating >= 4.8 ? '#52c41a' : e.rating >= 4.5 ? '#3f7054' : '#faad14',
                            borderRadius: [4, 4, 0, 0],
                          },
                        })),
                        barWidth: 30,
                        label: { show: true, position: 'top', formatter: '{c}分', fontSize: 11 },
                      }],
                    }}
                    style={{ height: 220 }}
                  />
                </Card>
              </Col>
              <Col span={10}>
                <Card title={<><SafetyCertificateOutlined /> 督导级别分布</>} size="small" style={{ marginBottom: 16 }}>
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
                      series: [{
                        type: 'pie',
                        radius: ['40%', '65%'],
                        center: ['50%', '50%'],
                        label: { formatter: '{b}\n{c}人', fontSize: 12 },
                        data: [
                          { value: expertList.filter(e => e.level === '校级督导').length, name: '校级督导', itemStyle: { color: '#3f7054' } },
                          { value: expertList.filter(e => e.level === '院级督导').length, name: '院级督导', itemStyle: { color: '#faad14' } },
                        ],
                      }],
                    }}
                    style={{ height: 200 }}
                  />
                </Card>
                <Card title={<><CalendarOutlined /> 本月工作量排名</>} size="small" style={{ marginBottom: 16 }}>
                  <Table size="small" pagination={false} dataSource={[...expertList].filter(e => e.status === 'active').sort((a, b) => b.thisMonthInspections - a.thisMonthInspections)} rowKey="id"
                    columns={[
                      { title: '排名', key: 'rank', width: 50, render: (_: any, __: any, idx: number) => (
                        <span style={{ fontWeight: 700, color: idx < 3 ? '#faad14' : '#999' }}>{idx < 3 ? ['🥇','🥈','🥉'][idx] : idx + 1}</span>
                      )},
                      { title: '专家', dataIndex: 'name' },
                      { title: '本月听课', dataIndex: 'thisMonthInspections', render: (v: number) => <span style={{ fontWeight: 600, color: '#3f7054' }}>{v}次</span> },
                      { title: '评分', dataIndex: 'rating', render: (v: number) => <Tag color={v >= 4.8 ? 'green' : 'blue'}>{v}</Tag> },
                    ]}
                  />
                </Card>
                <Card title="专长领域分布" size="small">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(() => {
                      const specMap: Record<string, number> = {};
                      expertList.forEach(e => e.specialty.forEach(s => { specMap[s] = (specMap[s] || 0) + 1; }));
                      return Object.entries(specMap).sort((a, b) => b[1] - a[1]).map(([name, count]) => (
                        <Tag key={name} color={count >= 2 ? 'blue' : 'default'} style={{ marginBottom: 4 }}>{name} ({count})</Tag>
                      ));
                    })()}
                  </div>
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'tasks',
          label: <><ScheduleOutlined /> 督导任务</>,
          children: (() => {
            const completed = taskList.filter(t => t.status === 'completed').length;
            const processing = taskList.filter(t => t.status === 'processing').length;
            const pending = taskList.filter(t => t.status === 'pending').length;
            const completionRate = Math.round(completed / taskList.length * 100);
            return (
              <div>
                <Row gutter={12} style={{ marginBottom: 16 }}>
                  {[
                    { title: '总任务数', value: taskList.length, suffix: '个', icon: <ScheduleOutlined />, color: '#3f7054', bg: '#f2f7f3' },
                    { title: '已完成', value: completed, suffix: '个', icon: <CheckCircleOutlined />, color: '#52c41a', bg: '#f6ffed' },
                    { title: '进行中', value: processing, suffix: '个', icon: <SyncOutlined />, color: '#faad14', bg: '#fffbe6' },
                    { title: '待执行', value: pending, suffix: '个', icon: <ClockCircleOutlined />, color: '#ff4d4f', bg: '#fff1f0' },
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

                <Row gutter={16}>
                  <Col span={16}>
                    <Card title={<><ScheduleOutlined /> 督导任务列表</>} size="small"
                      extra={<Space><Tag color="green">完成率 {completionRate}%</Tag><Button type="primary" size="small" icon={<PlusOutlined />}>分配任务</Button></Space>}>
                      <Table dataSource={taskList} rowKey="id" size="small" pagination={{ pageSize: 8 }}
                        columns={[
                          { title: '督导专家', dataIndex: 'expert', width: 90, render: (v: string) => <span style={{ fontWeight: 600 }}>{v}</span> },
                          { title: '课程', dataIndex: 'course', width: 120 },
                          { title: '授课教师', dataIndex: 'teacher', width: 80 },
                          { title: '班级', dataIndex: 'className', width: 130 },
                          { title: '教室', dataIndex: 'classroom', width: 100, render: (v: string) => <><EnvironmentOutlined style={{ color: '#999', marginRight: 4 }} />{v}</> },
                          { title: '日期', dataIndex: 'date', width: 100 },
                          { title: '节次', dataIndex: 'period', width: 70 },
                          { title: '状态', dataIndex: 'status', width: 90,
                            filters: [{ text: '已完成', value: 'completed' }, { text: '进行中', value: 'processing' }, { text: '待执行', value: 'pending' }],
                            onFilter: (value: any, record: any) => record.status === value,
                            render: (s: string) => (
                              <Tag color={s === 'completed' ? 'green' : s === 'processing' ? 'blue' : 'orange'}
                                icon={s === 'completed' ? <CheckCircleOutlined /> : s === 'processing' ? <SyncOutlined spin /> : <ClockCircleOutlined />}>
                                {s === 'completed' ? '已完成' : s === 'processing' ? '进行中' : '待执行'}
                              </Tag>
                            ),
                          },
                          { title: '评价结果', dataIndex: 'result', width: 90,
                            render: (v: string, record: any) => v ? <Tag color={v === '优秀' ? 'green' : v === '良好' ? 'blue' : 'orange'}>{v} {record.score}分</Tag> : <span style={{ color: '#ccc' }}>—</span>,
                          },
                        ]}
                      />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card title={<><BarChartOutlined /> 任务完成进度</>} size="small" style={{ marginBottom: 16 }}>
                      <div style={{ textAlign: 'center', marginBottom: 16 }}>
                        <Progress type="dashboard" percent={completionRate} strokeColor={completionRate >= 80 ? '#52c41a' : completionRate >= 50 ? '#faad14' : '#ff4d4f'} format={p => <><div style={{ fontSize: 24, fontWeight: 700 }}>{p}%</div><div style={{ fontSize: 11, color: '#999' }}>完成率</div></>} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                        <div><div style={{ fontSize: 20, fontWeight: 700, color: '#52c41a' }}>{completed}</div><div style={{ fontSize: 11, color: '#999' }}>已完成</div></div>
                        <div><div style={{ fontSize: 20, fontWeight: 700, color: '#faad14' }}>{processing}</div><div style={{ fontSize: 11, color: '#999' }}>进行中</div></div>
                        <div><div style={{ fontSize: 20, fontWeight: 700, color: '#ff4d4f' }}>{pending}</div><div style={{ fontSize: 11, color: '#999' }}>待执行</div></div>
                      </div>
                    </Card>
                    <Card title={<><TeamOutlined /> 各专家任务分布</>} size="small">
                      {(() => {
                        const expertTaskMap: Record<string, { total: number; done: number }> = {};
                        taskList.forEach(t => {
                          if (!expertTaskMap[t.expert]) expertTaskMap[t.expert] = { total: 0, done: 0 };
                          expertTaskMap[t.expert].total++;
                          if (t.status === 'completed') expertTaskMap[t.expert].done++;
                        });
                        return Object.entries(expertTaskMap).map(([name, data]) => (
                          <div key={name} style={{ marginBottom: 10 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                              <span style={{ fontWeight: 600, fontSize: 13 }}>{name}</span>
                              <span style={{ fontSize: 12, color: '#999' }}>{data.done}/{data.total}</span>
                            </div>
                            <Progress percent={Math.round(data.done / data.total * 100)} size="small" strokeColor={data.done === data.total ? '#52c41a' : '#3f7054'} />
                          </div>
                        ));
                      })()}
                    </Card>
                  </Col>
                </Row>
              </div>
            );
          })(),
        },
        {
          key: 'verify',
          label: <><AuditOutlined /> 课堂校验</>,
          children: (
            <Row gutter={16}>
              <Col span={10}>
                <Card title={<><AuditOutlined /> 课堂信息校验</>} size="small"
                  extra={<Tag color="blue">对接排课系统</Tag>}>
                  <div style={{ marginBottom: 16, padding: 12, background: '#f2f7f3', borderRadius: 6, borderLeft: '3px solid #3f7054', fontSize: 13, color: '#666' }}>
                    输入听课记录中的课堂信息，系统将自动与排课系统进行比对校验，确保信息准确无误。
                  </div>
                  <Form form={verifyForm} layout="vertical">
                    <Row gutter={12}>
                      <Col span={12}>
                        <Form.Item name="course" label="课程名称" rules={[{ required: true, message: '请选择课程' }]}>
                          <Select placeholder="请选择课程" showSearch options={scheduleData.map(s => ({ value: s.course, label: s.course }))} />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item name="teacher" label="授课教师" rules={[{ required: true, message: '请选择教师' }]}>
                          <Select placeholder="请选择教师" showSearch options={Array.from(new Set(scheduleData.map(s => s.teacher))).map(t => ({ value: t, label: t }))} />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Row gutter={12}>
                      <Col span={12}>
                        <Form.Item name="className" label="班级">
                          <Input placeholder="如：计算机2301班" />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item name="classroom" label="教室">
                          <Input placeholder="如：教一楼301" />
                        </Form.Item>
                      </Col>
                    </Row>
                    <Form.Item name="period" label="节次">
                      <Select placeholder="请选择节次" options={['第1节','第2节','第3节','第4节','第5节','第6节','第7节','第8节'].map(p => ({ value: p, label: p }))} />
                    </Form.Item>
                    <Button type="primary" icon={<AuditOutlined />} onClick={handleVerify} block size="large" style={{ marginTop: 8 }}>
                      开始校验
                    </Button>
                  </Form>

                  {verifyResult && (
                    <div style={{ marginTop: 16, padding: 16, borderRadius: 8, background: verifyResult.status === 'success' ? '#f6ffed' : verifyResult.status === 'warning' ? '#fffbe6' : '#fff1f0', border: `1px solid ${verifyResult.status === 'success' ? '#b7eb8f' : verifyResult.status === 'warning' ? '#ffe58f' : '#ffa39e'}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                        {verifyResult.status === 'success' ? <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} /> :
                         verifyResult.status === 'warning' ? <ExclamationCircleOutlined style={{ color: '#faad14', fontSize: 20 }} /> :
                         <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />}
                        <span style={{ fontWeight: 600, fontSize: 15, color: verifyResult.status === 'success' ? '#52c41a' : verifyResult.status === 'warning' ? '#d48806' : '#ff4d4f' }}>
                          {verifyResult.message}
                        </span>
                      </div>
                      {verifyResult.issues.map((issue: string, i: number) => (
                        <div key={i} style={{ padding: '6px 12px', marginBottom: 6, background: 'rgba(255,255,255,0.7)', borderRadius: 4, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <ExclamationCircleOutlined style={{ color: verifyResult.status === 'error' ? '#ff4d4f' : '#faad14' }} />
                          {issue}
                        </div>
                      ))}
                      {verifyResult.match && (
                        <div style={{ marginTop: 12, padding: 12, background: 'rgba(255,255,255,0.8)', borderRadius: 6 }}>
                          <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 13 }}>📋 排课系统记录：</div>
                          <Row gutter={8}>
                            {[
                              { label: '课程', value: verifyResult.match.course },
                              { label: '教师', value: verifyResult.match.teacher },
                              { label: '班级', value: verifyResult.match.className },
                              { label: '教室', value: verifyResult.match.classroom },
                              { label: '时间', value: `${verifyResult.match.weekday} ${verifyResult.match.period}` },
                              { label: '周次', value: verifyResult.match.weeks },
                            ].map((item, i) => (
                              <Col span={8} key={i}>
                                <div style={{ fontSize: 11, color: '#999' }}>{item.label}</div>
                                <div style={{ fontSize: 13, fontWeight: 500 }}>{item.value}</div>
                              </Col>
                            ))}
                          </Row>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              </Col>
              <Col span={14}>
                <Card title={<><BookOutlined /> 排课系统数据</>} size="small"
                  extra={<Tag color="green"><SyncOutlined /> 已同步</Tag>}>
                  <Table dataSource={scheduleData} rowKey="course" size="small" pagination={false}
                    columns={[
                      { title: '课程', dataIndex: 'course', width: 120 },
                      { title: '教师', dataIndex: 'teacher', width: 70 },
                      { title: '班级', dataIndex: 'className', width: 130 },
                      { title: '教室', dataIndex: 'classroom', width: 100, render: (v: string) => <><EnvironmentOutlined style={{ color: '#999', marginRight: 4 }} />{v}</> },
                      { title: '时间', key: 'time', width: 110, render: (_: any, r: any) => <span>{r.weekday} {r.period}</span> },
                      { title: '周次', dataIndex: 'weeks', width: 80, render: (v: string) => <Tag>{v}</Tag> },
                    ]}
                  />
                </Card>
              </Col>
            </Row>
          ),
        },
      ]} />

      {/* 添加专家弹窗 */}
      <Modal
        title="添加督导专家"
        open={addModalVisible}
        onCancel={() => { setAddModalVisible(false); form.resetFields(); }}
        onOk={handleAdd}
        okText="确认添加"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
                <Input placeholder="请输入姓名" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="gender" label="性别" rules={[{ required: true }]}>
                <Select placeholder="请选择" options={[{ value: '男', label: '男' }, { value: '女', label: '女' }]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="age" label="年龄">
                <Input type="number" placeholder="请输入年龄" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="title" label="职称" rules={[{ required: true }]}>
                <Select placeholder="请选择" options={[
                  { value: '教授', label: '教授' },
                  { value: '副教授', label: '副教授' },
                  { value: '讲师', label: '讲师' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="degree" label="学历">
                <Select placeholder="请选择" options={[
                  { value: '博士', label: '博士' },
                  { value: '硕士', label: '硕士' },
                  { value: '本科', label: '本科' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="dept" label="所属学院" rules={[{ required: true }]}>
                <Select placeholder="请选择" options={[
                  { value: '计算机学院', label: '计算机学院' },
                  { value: '软件学院', label: '软件学院' },
                  { value: '人工智能学院', label: '人工智能学院' },
                  { value: '数据科学学院', label: '数据科学学院' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="level" label="督导级别" rules={[{ required: true }]}>
                <Select placeholder="请选择" options={[
                  { value: '校级督导', label: '校级督导' },
                  { value: '院级督导', label: '院级督导' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="phone" label="联系电话">
                <Input placeholder="请输入电话" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="email" label="邮箱">
                <Input placeholder="请输入邮箱" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="specialty" label="专长领域">
            <Select mode="tags" placeholder="请输入或选择专长领域" options={[
              { value: '教学方法' }, { value: '课程设计' }, { value: '实验教学' },
              { value: '教学评估' }, { value: '教育管理' }, { value: '质量评估' },
              { value: '班级管理' }, { value: '课程思政' }, { value: '教学研究' },
            ]} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 专家详情弹窗 */}
      <Modal
        title={null}
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={700}
      >
        {selectedExpert && (
          <div>
            {/* 顶部信息卡 */}
            <div style={{ display: 'flex', gap: 20, alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #f0f0f0', marginBottom: 16 }}>
              <Avatar size={72} style={{ background: selectedExpert.gender === '男' ? 'linear-gradient(135deg, #3f7054, #2d5240)' : 'linear-gradient(135deg, #eb2f96, #c41d7f)', fontSize: 28, flexShrink: 0 }}>
                {selectedExpert.name.charAt(0)}
              </Avatar>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>
                  {selectedExpert.name}
                  <Tag color={selectedExpert.level === '校级督导' ? 'blue' : 'default'} style={{ marginLeft: 8 }}>
                    {selectedExpert.level}
                  </Tag>
                  <Badge status={selectedExpert.status === 'active' ? 'success' : 'default'} text={selectedExpert.status === 'active' ? '在任' : '离任'} style={{ marginLeft: 8 }} />
                </div>
                <div style={{ color: '#999', fontSize: 13 }}>
                  {selectedExpert.dept} · {selectedExpert.title} · {selectedExpert.degree}
                </div>
                <div style={{ marginTop: 6 }}>
                  {selectedExpert.specialty.map((s: string) => <Tag key={s} color="blue">{s}</Tag>)}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#999' }}>综合评分</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#faad14' }}>{selectedExpert.rating}</div>
                <Rate disabled value={Math.round(selectedExpert.rating)} style={{ fontSize: 12 }} />
              </div>
            </div>

            {/* 统计数据 */}
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center', background: '#f2f7f3' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#3f7054' }}>{selectedExpert.totalInspections}</div>
                  <div style={{ fontSize: 11, color: '#999' }}>累计听课</div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center', background: '#f6ffed' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#52c41a' }}>{selectedExpert.thisMonthInspections}</div>
                  <div style={{ fontSize: 11, color: '#999' }}>本月听课</div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center', background: '#fffbe6' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#faad14' }}>{selectedExpert.recentTasks.length}</div>
                  <div style={{ fontSize: 11, color: '#999' }}>近期任务</div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ textAlign: 'center', background: '#f9f0ff' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#722ed1' }}>
                    {selectedExpert.recentTasks.filter((t: any) => t.result === '优秀').length}
                  </div>
                  <div style={{ fontSize: 11, color: '#999' }}>优秀评价</div>
                </Card>
              </Col>
            </Row>

            {/* 基本信息 */}
            <Descriptions title="基本信息" size="small" column={3} bordered style={{ marginBottom: 16 }}>
              <Descriptions.Item label="性别">{selectedExpert.gender}</Descriptions.Item>
              <Descriptions.Item label="年龄">{selectedExpert.age}岁</Descriptions.Item>
              <Descriptions.Item label="入职时间">{selectedExpert.joinDate}</Descriptions.Item>
              <Descriptions.Item label={<><PhoneOutlined /> 电话</>}>{selectedExpert.phone}</Descriptions.Item>
              <Descriptions.Item label={<><MailOutlined /> 邮箱</>} span={2}>{selectedExpert.email}</Descriptions.Item>
            </Descriptions>

            {/* 近期听课记录 */}
            <Card title="近期听课记录" size="small">
              {selectedExpert.recentTasks.length > 0 ? (
                <Table
                  size="small"
                  pagination={false}
                  dataSource={selectedExpert.recentTasks}
                  rowKey="date"
                  columns={[
                    { title: '日期', dataIndex: 'date', width: 120 },
                    { title: '课程', dataIndex: 'course' },
                    { title: '授课教师', dataIndex: 'teacher' },
                    {
                      title: '评价结果',
                      dataIndex: 'result',
                      render: (v: string) => (
                        <Tag color={v === '优秀' ? 'green' : v === '良好' ? 'blue' : 'orange'}>{v}</Tag>
                      ),
                    },
                  ]}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: 24, color: '#999' }}>
                  <ClockCircleOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <div>暂无近期听课记录</div>
                </div>
              )}
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SupervisorExpert;
