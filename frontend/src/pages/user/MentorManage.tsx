import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Table, Tag, Button, Input, Modal, Form, Select, message, Space, Tabs, Descriptions, Row, Col, Statistic, Progress, Timeline } from 'antd';
import {
  UserOutlined, PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  FileTextOutlined, EyeOutlined, BarChartOutlined, TrophyOutlined,
  RiseOutlined, FallOutlined, StarOutlined, WarningOutlined,
} from '@ant-design/icons';

const MentorManage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMentor, setEditingMentor] = useState<any>(null);
  const [form] = Form.useForm();
  const [obsDetailVisible, setObsDetailVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const mentors = [
    { id: '1', name: '张教授', dept: '计算机学院', title: '教授', menteeCount: 3, mentees: '李老师, 王老师, 赵老师', status: 'active' },
    { id: '2', name: '刘教授', dept: '人工智能学院', title: '教授', menteeCount: 2, mentees: '陈老师, 周老师', status: 'active' },
    { id: '3', name: '黄副教授', dept: '信息工程学院', title: '副教授', menteeCount: 4, mentees: '杨老师, 吴老师, 马老师, 孙老师', status: 'active' },
    { id: '4', name: '钱教授', dept: '数学学院', title: '教授', menteeCount: 1, mentees: '郑老师', status: 'inactive' },
  ];

  const columns = [
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '院系', dataIndex: 'dept', key: 'dept' },
    { title: '职称', dataIndex: 'title', key: 'title' },
    { title: '指导新教师数', dataIndex: 'menteeCount', key: 'menteeCount', sorter: (a: any, b: any) => a.menteeCount - b.menteeCount },
    { title: '指导对象', dataIndex: 'mentees', key: 'mentees' },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={v === 'active' ? 'green' : 'default'}>{v === 'active' ? '在岗' : '休假'}</Tag>,
    },
    {
      title: '操作', key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => { setEditingMentor(record); form.setFieldsValue(record); setModalVisible(true); }}>编辑</Button>
          <Button type="link" danger icon={<DeleteOutlined />} onClick={() => message.warning('删除功能待接入API')}>删除</Button>
        </Space>
      ),
    },
  ];

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      message.success(editingMentor ? '导师信息更新成功' : '导师添加成功');
      setModalVisible(false);
      form.resetFields();
      setEditingMentor(null);
    });
  };

  // ========== 听课记录报告 ==========
  const observationRecords = [
    {
      id: '1', mentor: '张教授', newTeacher: '刘芳', course: 'C语言程序设计',
      className: '计算机2302班', date: '2026-04-12', period: '第3-4节',
      scores: { 教学内容: 78, 教学方法: 72, 课堂管理: 68, 师生互动: 75, 教学效果: 73 },
      summary: '整体教学态度认真，课程内容组织良好，但课堂管理仍需加强，后排学生注意力有所分散。',
      highlights: ['备课充分，教学内容熟悉', '语言表达清晰'],
      improvements: ['增加课堂互动环节', '关注后排学生状态', '建议加入随堂练习'],
      status: '已完成',
    },
    {
      id: '2', mentor: '张教授', newTeacher: '刘芳', course: '数据库原理',
      className: '计算机2302班', date: '2026-04-19', period: '第1-2节',
      scores: { 教学内容: 80, 教学方法: 75, 课堂管理: 72, 师生互动: 78, 教学效果: 75 },
      summary: '相比上次听课有进步，课堂互动频次增加，但实践环节时间分配可优化。',
      highlights: ['互动频次明显提升', '案例选择贴近实际'],
      improvements: ['优化实践环节时间分配', '增加课后答疑时间'],
      status: '已完成',
    },
    {
      id: '3', mentor: '刘教授', newTeacher: '孙浩然', course: 'Python程序设计',
      className: '人工智能2301班', date: '2026-04-15', period: '第5-6节',
      scores: { 教学内容: 85, 教学方法: 82, 课堂管理: 78, 师生互动: 84, 教学效果: 82 },
      summary: '孙老师将科研项目融入教学，学生兴趣浓厚。课堂氛围活跃，互动设计有创意。',
      highlights: ['科研教学融合出色', '互动设计有创意', '学生参与度高'],
      improvements: ['可进一步细化教学时间管理', '个别环节节奏稍快'],
      status: '已完成',
    },
    {
      id: '4', mentor: '黄副教授', newTeacher: '杨老师', course: '计算机网络',
      className: '计算机2303班', date: '2026-04-18', period: '第3-4节',
      scores: { 教学内容: 76, 教学方法: 70, 课堂管理: 74, 师生互动: 68, 教学效果: 72 },
      summary: '杨老师对课程内容掌握扎实，但教学方法偏传统，学生参与积极性不足。',
      highlights: ['专业知识扎实', '板书清晰有条理'],
      improvements: ['引入多媒体教学手段', '增加小组讨论', '设计互动问答环节'],
      status: '已完成',
    },
    {
      id: '5', mentor: '钱教授', newTeacher: '郑老师', course: '高等数学',
      className: '数学2301班', date: '2026-04-20', period: '第1-2节',
      scores: { 教学内容: 82, 教学方法: 78, 课堂管理: 80, 师生互动: 74, 教学效果: 79 },
      summary: '郑老师数学功底深厚，推导过程清晰。建议增加应用案例以提升学生学习兴趣。',
      highlights: ['数学推导严谨清晰', '课堂纪律良好'],
      improvements: ['增加数学应用案例', '引入可视化工具辅助教学'],
      status: '进行中',
    },
  ];

  const obsColumns = [
    { title: '日期', dataIndex: 'date', key: 'date', width: 100 },
    { title: '导师', dataIndex: 'mentor', key: 'mentor', width: 80 },
    { title: '新教师', dataIndex: 'newTeacher', key: 'newTeacher', width: 80 },
    { title: '课程', dataIndex: 'course', key: 'course', width: 120 },
    { title: '班级', dataIndex: 'className', key: 'className', width: 120 },
    {
      title: '综合评分', key: 'avgScore', width: 80,
      render: (_: any, r: any) => {
        const scores: number[] = Object.values(r.scores);
        const avg = +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
        return <Tag color={avg >= 80 ? 'green' : avg >= 70 ? 'orange' : 'red'}>{avg}分</Tag>;
      },
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (v: string) => <Tag color={v === '已完成' ? 'green' : 'blue'}>{v}</Tag>,
    },
    {
      title: '操作', key: 'action', width: 60,
      render: (_: any, r: any) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedRecord(r); setObsDetailVisible(true); }}>详情</Button>
      ),
    },
  ];

  // ========== 新教师课堂质量分析 ==========
  const newTeachers = [
    { name: '刘芳', dept: '计算机学院', courses: ['C语言程序设计', '数据库原理'], mentor: '张教授',
      joinDate: '2024-09-01', totalObs: 8,
      trend: [68, 70, 72, 73, 75], // 各次听课综合分趋势
      dimensions: { 教学内容: 78, 教学方法: 73, 课堂管理: 70, 师生互动: 76, 教学效果: 74 },
    },
    { name: '孙浩然', dept: '人工智能学院', courses: ['Python程序设计', '计算机视觉'], mentor: '刘教授',
      joinDate: '2025-03-01', totalObs: 4,
      trend: [75, 78, 80, 82],
      dimensions: { 教学内容: 85, 教学方法: 82, 课堂管理: 78, 师生互动: 84, 教学效果: 82 },
    },
    { name: '杨老师', dept: '信息工程学院', courses: ['计算机网络'], mentor: '黄副教授',
      joinDate: '2025-09-01', totalObs: 3,
      trend: [68, 70, 72],
      dimensions: { 教学内容: 76, 教学方法: 70, 课堂管理: 74, 师生互动: 68, 教学效果: 72 },
    },
    { name: '郑老师', dept: '数学学院', courses: ['高等数学'], mentor: '钱教授',
      joinDate: '2025-09-01', totalObs: 2,
      trend: [76, 79],
      dimensions: { 教学内容: 82, 教学方法: 78, 课堂管理: 80, 师生互动: 74, 教学效果: 79 },
    },
  ];

  const avgNewTeacherScores = {
    教学内容: +(newTeachers.reduce((s, t) => s + t.dimensions.教学内容, 0) / newTeachers.length).toFixed(1),
    教学方法: +(newTeachers.reduce((s, t) => s + t.dimensions.教学方法, 0) / newTeachers.length).toFixed(1),
    课堂管理: +(newTeachers.reduce((s, t) => s + t.dimensions.课堂管理, 0) / newTeachers.length).toFixed(1),
    师生互动: +(newTeachers.reduce((s, t) => s + t.dimensions.师生互动, 0) / newTeachers.length).toFixed(1),
    教学效果: +(newTeachers.reduce((s, t) => s + t.dimensions.教学效果, 0) / newTeachers.length).toFixed(1),
  };

  const experiencedBenchmark = { 教学内容: 90, 教学方法: 88, 课堂管理: 92, 师生互动: 89, 教学效果: 90 };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}><UserOutlined style={{ marginRight: 8, color: '#3f7054' }} />新教师导师管理</h2>

      <Tabs defaultActiveKey="mentors" items={[
        // ========== Tab 1: 导师管理（原页面） ==========
        {
          key: 'mentors',
          label: <><UserOutlined /> 导师管理</>,
          children: (
            <Card>
              <Space style={{ marginBottom: 16 }}>
                <Input placeholder="搜索导师姓名" prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 220 }} />
                <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingMentor(null); form.resetFields(); setModalVisible(true); }}>添加导师</Button>
              </Space>
              <Table dataSource={mentors.filter(m => m.name.includes(searchText))} columns={columns} rowKey="id" pagination={{ pageSize: 10 }} />
            </Card>
          ),
        },

        // ========== Tab 2: 听课记录报告 ==========
        {
          key: 'observations',
          label: <><FileTextOutlined /> 听课记录报告</>,
          children: (
            <div>
              <Row gutter={12} style={{ marginBottom: 16 }}>
                {[
                  { title: '听课总次数', value: observationRecords.length, suffix: '次', icon: <FileTextOutlined />, color: '#3f7054', bg: '#f2f7f3' },
                  { title: '涉及新教师', value: observationRecords.map(r => r.newTeacher).filter((v, i, a) => a.indexOf(v) === i).length, suffix: '人', icon: <UserOutlined />, color: '#1890ff', bg: '#e6f7ff' },
                  { title: '已完成', value: observationRecords.filter(r => r.status === '已完成').length, suffix: '次', icon: <StarOutlined />, color: '#52c41a', bg: '#f6ffed' },
                  { title: '平均评分', value: +(observationRecords.reduce((s, r) => {
                    const vals: number[] = Object.values(r.scores);
                    return s + vals.reduce((a, b) => a + b, 0) / vals.length;
                  }, 0) / observationRecords.length).toFixed(1), suffix: '分', icon: <TrophyOutlined />, color: '#faad14', bg: '#fffbe6' },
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

              <Card size="small">
                <Table dataSource={observationRecords} columns={obsColumns} rowKey="id" size="middle" pagination={{ pageSize: 10 }} />
              </Card>

              {/* 听课详情弹窗 */}
              <Modal title="听课记录详情" open={obsDetailVisible} onCancel={() => setObsDetailVisible(false)} footer={null} width={700}>
                {selectedRecord && (
                  <div>
                    <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
                      <Descriptions.Item label="导师">{selectedRecord.mentor}</Descriptions.Item>
                      <Descriptions.Item label="新教师">{selectedRecord.newTeacher}</Descriptions.Item>
                      <Descriptions.Item label="课程">{selectedRecord.course}</Descriptions.Item>
                      <Descriptions.Item label="班级">{selectedRecord.className}</Descriptions.Item>
                      <Descriptions.Item label="日期">{selectedRecord.date}</Descriptions.Item>
                      <Descriptions.Item label="节次">{selectedRecord.period}</Descriptions.Item>
                    </Descriptions>

                    <Card title="五维度评分" size="small" style={{ marginBottom: 12 }}>
                      {Object.entries(selectedRecord.scores).map(([dim, score]) => (
                        <div key={dim} style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{ width: 80, fontSize: 13, fontWeight: 500 }}>{dim}</span>
                          <Progress percent={score as number} size="small" style={{ flex: 1 }}
                            strokeColor={(score as number) >= 80 ? '#52c41a' : (score as number) >= 70 ? '#faad14' : '#ff4d4f'} />
                          <span style={{ width: 40, fontWeight: 600, color: (score as number) >= 80 ? '#52c41a' : (score as number) >= 70 ? '#faad14' : '#ff4d4f' }}>{score as number}分</span>
                        </div>
                      ))}
                    </Card>

                    <Card title="听课总结" size="small" style={{ marginBottom: 12, background: '#f2f7f3', borderLeft: '3px solid #3f7054' }}>
                      <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>{selectedRecord.summary}</div>
                    </Card>

                    <Row gutter={12}>
                      <Col span={12}>
                        <Card title={<><StarOutlined style={{ color: '#52c41a' }} /> 教学亮点</>} size="small">
                          <ul style={{ paddingLeft: 20, margin: 0 }}>
                            {selectedRecord.highlights.map((h: string, i: number) => <li key={i} style={{ marginBottom: 4, fontSize: 13 }}>{h}</li>)}
                          </ul>
                        </Card>
                      </Col>
                      <Col span={12}>
                        <Card title={<><WarningOutlined style={{ color: '#faad14' }} /> 改进建议</>} size="small">
                          <ul style={{ paddingLeft: 20, margin: 0 }}>
                            {selectedRecord.improvements.map((imp: string, i: number) => <li key={i} style={{ marginBottom: 4, fontSize: 13 }}>{imp}</li>)}
                          </ul>
                        </Card>
                      </Col>
                    </Row>
                  </div>
                )}
              </Modal>
            </div>
          ),
        },

        // ========== Tab 3: 新教师课堂质量分析 ==========
        {
          key: 'quality',
          label: <><BarChartOutlined /> 新教师课堂质量分析</>,
          children: (
            <div>
              {/* 新教师概览卡片 */}
              <Row gutter={12} style={{ marginBottom: 16 }}>
                {newTeachers.map(nt => {
                  const latestScore = nt.trend[nt.trend.length - 1];
                  return (
                    <Col span={6} key={nt.name}>
                      <Card size="small" style={{ borderLeft: `3px solid ${latestScore >= 80 ? '#52c41a' : latestScore >= 75 ? '#3f7054' : '#faad14'}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: latestScore >= 80 ? '#52c41a' : latestScore >= 75 ? '#3f7054' : '#faad14', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>
                            {nt.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{nt.name}</div>
                            <div style={{ fontSize: 11, color: '#999' }}>{nt.dept}</div>
                          </div>
                        </div>
                        <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>
                          <div>导师：{nt.mentor}</div>
                          <div>听课次数：{nt.totalObs}次</div>
                          <div>最新评分：<Tag color={latestScore >= 80 ? 'green' : latestScore >= 75 ? 'blue' : 'orange'}>{latestScore}分</Tag></div>
                        </div>
                      </Card>
                    </Col>
                  );
                })}
              </Row>

              {/* 图表区 */}
              <Row gutter={16} style={{ marginBottom: 16 }}>
                <Col span={12}>
                  <Card title={<><RiseOutlined /> 新教师成长趋势（听课综合评分）</>} size="small">
                    <ReactECharts
                      option={{
                        tooltip: { trigger: 'axis' },
                        legend: { data: newTeachers.map(t => t.name), top: 0 },
                        grid: { left: 45, right: 15, top: 40, bottom: 25 },
                        xAxis: { type: 'category', data: ['第1次', '第2次', '第3次', '第4次', '第5次'], boundaryGap: false },
                        yAxis: { type: 'value', min: 60, max: 100, axisLabel: { formatter: '{value}分' } },
                        series: newTeachers.map((t, i) => ({
                          name: t.name, type: 'line', smooth: true,
                          data: t.trend,
                          lineStyle: { width: 2 },
                          itemStyle: { color: ['#3f7054', '#52c41a', '#faad14', '#722ed1'][i] },
                        })),
                      }}
                      style={{ height: 280 }}
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title={<><TrophyOutlined /> 新教师 vs 经验教师能力对比</>} size="small">
                    <ReactECharts
                      option={{
                        tooltip: {},
                        legend: { data: ['新教师均值', '经验教师基准'], top: 0 },
                        radar: {
                          indicator: Object.keys(avgNewTeacherScores).map(k => ({ name: k, max: 100 })),
                          radius: '60%',
                        },
                        series: [
                          { type: 'radar', data: [{ value: Object.values(avgNewTeacherScores), name: '新教师均值', areaStyle: { color: 'rgba(63,112,84,0.2)' }, lineStyle: { color: '#3f7054', width: 2 }, itemStyle: { color: '#3f7054' } }] },
                          { type: 'radar', data: [{ value: Object.values(experiencedBenchmark), name: '经验教师基准', areaStyle: { color: 'rgba(250,173,20,0.1)' }, lineStyle: { color: '#faad14', width: 2, type: 'dashed' }, itemStyle: { color: '#faad14' } }] },
                        ],
                      }}
                      style={{ height: 280 }}
                    />
                  </Card>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginBottom: 16 }}>
                <Col span={12}>
                  <Card title={<><BarChartOutlined /> 各维度平均得分对比</>} size="small">
                    <ReactECharts
                      option={{
                        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                        legend: { data: ['新教师均值', '经验教师基准'], top: 0 },
                        grid: { left: 80, right: 20, top: 35, bottom: 10 },
                        xAxis: { type: 'value', max: 100 },
                        yAxis: { type: 'category', data: Object.keys(avgNewTeacherScores) },
                        series: [
                          { name: '新教师均值', type: 'bar', data: Object.values(avgNewTeacherScores), barWidth: 12, itemStyle: { color: '#3f7054', borderRadius: [0, 4, 4, 0] } },
                          { name: '经验教师基准', type: 'bar', data: Object.values(experiencedBenchmark), barWidth: 12, itemStyle: { color: '#faad14', borderRadius: [0, 4, 4, 0] } },
                        ],
                      }}
                      style={{ height: 240 }}
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title={<><RiseOutlined /> 新教师培养进度总览</>} size="small">
                    {newTeachers.map(nt => {
                      const latestScore = nt.trend[nt.trend.length - 1];
                      const progressPercent = Math.min(Math.round((latestScore / 85) * 100), 100);
                      return (
                        <div key={nt.name} style={{ marginBottom: 16, padding: '8px 12px', borderRadius: 6, background: '#fafafa', border: '1px solid #f0f0f0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontWeight: 600, fontSize: 13 }}>{nt.name}</span>
                            <Tag color={latestScore >= 80 ? 'green' : latestScore >= 75 ? 'blue' : 'orange'}>{latestScore >= 80 ? '良好' : latestScore >= 75 ? '进步中' : '需加强'}</Tag>
                          </div>
                          <Progress percent={progressPercent} size="small" strokeColor={progressPercent >= 90 ? '#52c41a' : progressPercent >= 80 ? '#3f7054' : '#faad14'} />
                          <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
                            目标 85分 | 导师：{nt.mentor} | 已听{nt.totalObs}次课
                          </div>
                        </div>
                      );
                    })}
                    <Timeline items={[
                      { color: 'green', children: '第1阶段：适应期（第1-4周）— 了解教学规范，观摩导师授课' },
                      { color: 'blue', children: '第2阶段：训练期（第5-8周）— 教学技能培训，微格教学练习' },
                      { color: 'orange', children: '第3阶段：实践期（第9-12周）— 独立授课，导师听课反馈' },
                      { color: 'red', children: '第4阶段：评估期（第13-16周）— 综合评估，教学质量达标' },
                    ]} />
                  </Card>
                </Col>
              </Row>

              {/* 综合建议 */}
              <Card size="small" style={{ background: '#f2f7f3', borderLeft: '3px solid #3f7054' }}
                title="📊 新教师培养综合分析">
                <div style={{ fontSize: 13, color: '#555', lineHeight: 2 }}>
                  <p>当前共有 <strong>{newTeachers.length}名</strong>新教师在培养计划中，整体培养进度正常。</p>
                  <p>
                    新教师教学能力与经验教师相比，在 <strong>课堂管理</strong>（差距{experiencedBenchmark.课堂管理 - avgNewTeacherScores.课堂管理}分）和
                    <strong>师生互动</strong>（差距{experiencedBenchmark.师生互动 - avgNewTeacherScores.师生互动}分）两个维度差距最大，建议导师重点关注这两项能力的培养。
                  </p>
                  <p>
                    其中 <strong>孙浩然</strong> 进步最快（趋势+7分），可将其培养经验总结推广；
                    <strong>杨老师</strong> 和 <strong>郑老师</strong> 为新入职教师，需导师保持每周至少1次听课频率。
                  </p>
                </div>
              </Card>
            </div>
          ),
        },
      ]} />

      <Modal title={editingMentor ? '编辑导师' : '添加导师'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="姓名" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="dept" label="院系" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="title" label="职称"><Select options={['教授', '副教授', '讲师'].map(v => ({ label: v, value: v }))} /></Form.Item>
          <Form.Item name="menteeCount" label="指导人数"><Input type="number" /></Form.Item>
          <Form.Item name="status" label="状态"><Select options={[{ label: '在岗', value: 'active' }, { label: '休假', value: 'inactive' }]} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MentorManage;
