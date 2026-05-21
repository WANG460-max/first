import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Row, Col, Table, Button, Modal, Form, Input, Select, Tag, message, Tabs, Statistic, Space, Descriptions } from 'antd';
import { UserAddOutlined, EditOutlined, DeleteOutlined, FileTextOutlined, TeamOutlined, CheckCircleOutlined, EyeOutlined, BarChartOutlined, TrophyOutlined, SolutionOutlined } from '@ant-design/icons';

const { TextArea } = Input;

const InfoReporter: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);
  const [form] = Form.useForm();

  const reporters = [
    { id: '1', name: '张三', studentId: '2023001', className: '计算机2301班', department: '计算机学院', status: 'active', feedbackCount: 12, lastFeedback: '2026-01-28' },
    { id: '2', name: '李四', studentId: '2023002', className: '软件工程2302班', department: '计算机学院', status: 'active', feedbackCount: 10, lastFeedback: '2026-01-27' },
    { id: '3', name: '王五', studentId: '2023003', className: '人工智能2301班', department: '计算机学院', status: 'active', feedbackCount: 8, lastFeedback: '2026-01-26' },
    { id: '4', name: '赵六', studentId: '2023004', className: '数据科学2301班', department: '计算机学院', status: 'inactive', feedbackCount: 5, lastFeedback: '2026-01-20' },
  ];

  const feedbacks = [
    { 
      id: '1', reporterName: '张三', className: '计算机2301班', weekRange: '第14-16周', semester: '2025-2026学年第1学期', submitTime: '2026-01-28 14:30', status: 'pending', 
      mainAdvantages: '1. 教师备课充分，讲解清晰易懂\n2. 班级互动频繁，学生参与度高\n3. 案例教学效果好，理论联系实际',
      mainProblems: '1. 部分课程进度较快，希望适当放慢\n2. 课后答疑时间较少\n3. 建议增加实践环节',
      courses: [
        { courseName: '数据结构', teacher: '王老师', periods: 4, attitude: 95, content: 92, feeling: 90, courseware: 88, total: 91.3 },
        { courseName: '操作系统', teacher: '李老师', periods: 4, attitude: 92, content: 90, feeling: 88, courseware: 85, total: 88.8 },
        { courseName: '计算机网络', teacher: '张老师', periods: 2, attitude: 90, content: 88, feeling: 85, courseware: 82, total: 86.3 },
      ]
    },
    { 
      id: '2', reporterName: '李四', className: '软件工程2302班', weekRange: '第14-16周', semester: '2025-2026学年第1学期', submitTime: '2026-01-27 16:20', status: 'processed',
      mainAdvantages: '1. 课程设计贴近实际，项目驱动教学效果好\n2. 教师认真负责，耐心解答问题\n3. 实验环节设计合理',
      mainProblems: '1. 机房设备偶有故障\n2. 希望增加小组讨论环节',
      courses: [
        { courseName: '软件工程', teacher: '赵老师', periods: 4, attitude: 96, content: 94, feeling: 92, courseware: 90, total: 93.0 },
        { courseName: '数据库原理', teacher: '刘老师', periods: 4, attitude: 93, content: 91, feeling: 89, courseware: 87, total: 90.0 },
      ]
    },
  ];

  const reporterColumns = [
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '学号', dataIndex: 'studentId', key: 'studentId' },
    { title: '班级', dataIndex: 'className', key: 'className' },
    { title: '院系', dataIndex: 'department', key: 'department' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'active' ? 'green' : 'default'}>{s === 'active' ? '在任' : '离任'}</Tag> },
    { title: '反馈次数', dataIndex: 'feedbackCount', key: 'feedbackCount' },
    { title: '最近反馈', dataIndex: 'lastFeedback', key: 'lastFeedback' },
    { title: '操作', key: 'action', render: () => <Space><Button type="link" size="small" icon={<EditOutlined />}>编辑</Button><Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button></Space> },
  ];

  const feedbackColumns = [
    { title: '信息员', dataIndex: 'reporterName', key: 'reporterName' },
    { title: '班级', dataIndex: 'className', key: 'className' },
    { title: '周次', dataIndex: 'weekRange', key: 'weekRange' },
    { title: '提交时间', dataIndex: 'submitTime', key: 'submitTime' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'pending' ? 'orange' : 'green'}>{s === 'pending' ? '待处理' : '已处理'}</Tag> },
    { title: '操作', key: 'action', render: (_: any, r: any) => <Space><Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedFeedback(r); setDetailModalVisible(true); }}>查看</Button>{r.status === 'pending' && <Button type="link" size="small" icon={<CheckCircleOutlined />}>处理</Button>}</Space> },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <SolutionOutlined style={{ color: '#3f7054' }} /> 信息员管理
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 4 }}>信息员列表、反馈记录与数据分析</span>
      </h2>
      <Tabs defaultActiveKey="reporters" items={[
        { key: 'reporters', label: <><TeamOutlined /> 信息员列表</>, children: (
          <>
            <Row gutter={12} style={{ marginBottom: 16 }}>
              {[
                { title: '信息员总数', value: reporters.length, suffix: '人', icon: <TeamOutlined />, color: '#3f7054', bg: '#f2f7f3' },
                { title: '在任信息员', value: reporters.filter(r => r.status === 'active').length, suffix: '人', icon: <CheckCircleOutlined />, color: '#52c41a', bg: '#f6ffed' },
                { title: '本月反馈数', value: feedbacks.length, suffix: '份', icon: <FileTextOutlined />, color: '#722ed1', bg: '#f9f0ff' },
                { title: '待处理反馈', value: feedbacks.filter(f => f.status === 'pending').length, suffix: '份', icon: <EyeOutlined />, color: '#faad14', bg: '#fffbe6' },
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
            <Card title="信息员列表" extra={<Button type="primary" icon={<UserAddOutlined />} onClick={() => setModalVisible(true)}>添加信息员</Button>}>
              <Table columns={reporterColumns} dataSource={reporters} rowKey="id" />
            </Card>
          </>
        )},
        { key: 'feedbacks', label: <><FileTextOutlined /> 反馈记录</>, children: (
          <Card title="教学信息反馈表" extra={<Button type="primary" icon={<FileTextOutlined />} onClick={() => setFeedbackModalVisible(true)}>新建反馈表</Button>}>
            <Table columns={feedbackColumns} dataSource={feedbacks} rowKey="id" />
          </Card>
        )},
        { key: 'analysis', label: <><BarChartOutlined /> 数据分析</>, children: (
          <Row gutter={16}>
            <Col span={12}>
              <Card title={<><BarChartOutlined /> 课程评分对比</>} size="small" style={{ marginBottom: 16 }}>
                <ReactECharts
                  option={{
                    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                    legend: { data: ['教学态度', '课程内容', '听课感受', '课件板书'], top: 0 },
                    grid: { left: 80, right: 20, top: 35, bottom: 10 },
                    xAxis: { type: 'value', max: 100 },
                    yAxis: { type: 'category', data: ['计算机网络', '操作系统', '数据结构', '数据库原理', '软件工程'] },
                    series: [
                      { name: '教学态度', type: 'bar', data: [90, 92, 95, 93, 96], barWidth: 8, itemStyle: { color: '#3f7054', borderRadius: [0, 3, 3, 0] } },
                      { name: '课程内容', type: 'bar', data: [88, 90, 92, 91, 94], barWidth: 8, itemStyle: { color: '#52c41a', borderRadius: [0, 3, 3, 0] } },
                      { name: '听课感受', type: 'bar', data: [85, 88, 90, 89, 92], barWidth: 8, itemStyle: { color: '#faad14', borderRadius: [0, 3, 3, 0] } },
                      { name: '课件板书', type: 'bar', data: [82, 85, 88, 87, 90], barWidth: 8, itemStyle: { color: '#722ed1', borderRadius: [0, 3, 3, 0] } },
                    ],
                  }}
                  style={{ height: 260 }}
                />
              </Card>
              <Card title={<><TrophyOutlined /> 教师总评排名</>} size="small">
                <ReactECharts
                  option={{
                    tooltip: { trigger: 'axis' },
                    grid: { left: 60, right: 30, top: 10, bottom: 25 },
                    xAxis: { type: 'category', data: ['赵老师', '王老师', '刘老师', '李老师', '张老师'], axisLabel: { fontSize: 11 } },
                    yAxis: { type: 'value', min: 80, max: 100, axisLabel: { formatter: '{value}分' } },
                    series: [{
                      type: 'bar',
                      data: [
                        { value: 93.0, itemStyle: { color: '#52c41a', borderRadius: [4, 4, 0, 0] } },
                        { value: 91.3, itemStyle: { color: '#52c41a', borderRadius: [4, 4, 0, 0] } },
                        { value: 90.0, itemStyle: { color: '#3f7054', borderRadius: [4, 4, 0, 0] } },
                        { value: 88.8, itemStyle: { color: '#3f7054', borderRadius: [4, 4, 0, 0] } },
                        { value: 86.3, itemStyle: { color: '#faad14', borderRadius: [4, 4, 0, 0] } },
                      ],
                      barWidth: 35,
                      label: { show: true, position: 'top', formatter: '{c}分', fontSize: 11, fontWeight: 600 },
                    }],
                  }}
                  style={{ height: 220 }}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card title="课程综合评价雷达图" size="small" style={{ marginBottom: 16 }}>
                <ReactECharts
                  option={{
                    tooltip: {},
                    legend: { data: ['数据结构', '软件工程', '操作系统'], top: 0 },
                    radar: {
                      indicator: [
                        { name: '教学态度', max: 100 }, { name: '课程内容', max: 100 },
                        { name: '听课感受', max: 100 }, { name: '课件板书', max: 100 },
                        { name: '班级互动', max: 100 }, { name: '作业反馈', max: 100 },
                      ],
                      radius: '58%',
                    },
                    series: [{
                      type: 'radar',
                      data: [
                        { value: [95, 92, 90, 88, 85, 82], name: '数据结构', areaStyle: { color: 'rgba(63,112,84,0.15)' }, lineStyle: { color: '#3f7054' }, itemStyle: { color: '#3f7054' } },
                        { value: [96, 94, 92, 90, 88, 86], name: '软件工程', areaStyle: { color: 'rgba(82,196,26,0.15)' }, lineStyle: { color: '#52c41a' }, itemStyle: { color: '#52c41a' } },
                        { value: [92, 90, 88, 85, 80, 78], name: '操作系统', areaStyle: { color: 'rgba(250,173,20,0.15)' }, lineStyle: { color: '#faad14' }, itemStyle: { color: '#faad14' } },
                      ],
                    }],
                  }}
                  style={{ height: 280 }}
                />
              </Card>
              <Card title="反馈问题分类" size="small">
                <ReactECharts
                  option={{
                    tooltip: { trigger: 'item', formatter: '{b}: {c}次 ({d}%)' },
                    series: [{
                      type: 'pie',
                      radius: ['35%', '60%'],
                      center: ['50%', '50%'],
                      label: { formatter: '{b}\n{d}%', fontSize: 11 },
                      data: [
                        { value: 8, name: '课程进度', itemStyle: { color: '#3f7054' } },
                        { value: 5, name: '设备问题', itemStyle: { color: '#ff4d4f' } },
                        { value: 6, name: '互动不足', itemStyle: { color: '#faad14' } },
                        { value: 3, name: '课后答疑', itemStyle: { color: '#52c41a' } },
                        { value: 4, name: '其他', itemStyle: { color: '#722ed1' } },
                      ],
                    }],
                  }}
                  style={{ height: 200 }}
                />
              </Card>
            </Col>
          </Row>
        )},
      ]} />

      <Modal title="添加信息员" open={modalVisible} onOk={() => { message.success('添加成功'); setModalVisible(false); form.resetFields(); }} onCancel={() => setModalVisible(false)}>
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}><Form.Item name="name" label="姓名" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="studentId" label="学号" rules={[{ required: true }]}><Input /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="className" label="班级" rules={[{ required: true }]}><Select options={[{ value: '计算机2301班' }, { value: '软件工程2302班' }, { value: '人工智能2301班' }]} /></Form.Item></Col>
            <Col span={12}><Form.Item name="department" label="院系"><Select options={[{ value: '计算机学院' }, { value: '软件学院' }]} /></Form.Item></Col>
          </Row>
        </Form>
      </Modal>

      <Modal title="教学信息员反馈表详情" open={detailModalVisible} onCancel={() => setDetailModalVisible(false)} footer={<Button onClick={() => setDetailModalVisible(false)}>关闭</Button>} width={900}>
        {selectedFeedback && (
          <>
            <Descriptions bordered column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="信息员">{selectedFeedback.reporterName}</Descriptions.Item>
              <Descriptions.Item label="班级">{selectedFeedback.className}</Descriptions.Item>
              <Descriptions.Item label="学期">{selectedFeedback.semester}</Descriptions.Item>
              <Descriptions.Item label="周次">{selectedFeedback.weekRange}</Descriptions.Item>
              <Descriptions.Item label="提交时间">{selectedFeedback.submitTime}</Descriptions.Item>
              <Descriptions.Item label="状态"><Tag color={selectedFeedback.status === 'pending' ? 'orange' : 'green'}>{selectedFeedback.status === 'pending' ? '待处理' : '已处理'}</Tag></Descriptions.Item>
            </Descriptions>
            
            <Card title="课程评价详情" size="small" style={{ marginBottom: 16 }}>
              <Table 
                size="small" 
                pagination={false} 
                dataSource={selectedFeedback.courses || []}
                rowKey="courseName"
                columns={[
                  { title: '课程名称', dataIndex: 'courseName', key: 'courseName' },
                  { title: '授课教师', dataIndex: 'teacher', key: 'teacher' },
                  { title: '节数', dataIndex: 'periods', key: 'periods' },
                  { title: '教学态度', dataIndex: 'attitude', key: 'attitude', render: (v: number) => <span style={{ color: v >= 90 ? '#52c41a' : '#3f7054' }}>{v}</span> },
                  { title: '课程内容', dataIndex: 'content', key: 'content', render: (v: number) => <span style={{ color: v >= 90 ? '#52c41a' : '#3f7054' }}>{v}</span> },
                  { title: '听课感受', dataIndex: 'feeling', key: 'feeling', render: (v: number) => <span style={{ color: v >= 90 ? '#52c41a' : '#3f7054' }}>{v}</span> },
                  { title: '课件板书', dataIndex: 'courseware', key: 'courseware', render: (v: number) => <span style={{ color: v >= 90 ? '#52c41a' : '#3f7054' }}>{v}</span> },
                  { title: '总评', dataIndex: 'total', key: 'total', render: (v: number) => <Tag color={v >= 90 ? 'green' : v >= 80 ? 'blue' : 'orange'}>{v.toFixed(1)}分</Tag> },
                ]}
              />
            </Card>

            <Row gutter={16}>
              <Col span={12}>
                <Card title="主要优良表现" size="small" style={{ height: '100%' }}>
                  <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{selectedFeedback.mainAdvantages}</pre>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="主要问题及建议" size="small" style={{ height: '100%' }}>
                  <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{selectedFeedback.mainProblems}</pre>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Modal>

      <Modal title="新建反馈表" open={feedbackModalVisible} onOk={() => { message.success('提交成功'); setFeedbackModalVisible(false); }} onCancel={() => setFeedbackModalVisible(false)} width={600}>
        <Form layout="vertical">
          <Row gutter={16}>
            <Col span={12}><Form.Item label="信息员" required><Select options={reporters.filter(r => r.status === 'active').map(r => ({ value: r.id, label: `${r.name} - ${r.className}` }))} /></Form.Item></Col>
            <Col span={12}><Form.Item label="周次范围" required><Select options={[{ value: '第1-4周' }, { value: '第5-8周' }, { value: '第9-12周' }, { value: '第13-16周' }]} /></Form.Item></Col>
          </Row>
          <Form.Item label="主要优良表现" required><TextArea rows={3} /></Form.Item>
          <Form.Item label="主要问题及建议" required><TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default InfoReporter;
