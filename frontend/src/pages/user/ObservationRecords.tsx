import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Table, Tag, Button, Input, Modal, Form, Select, DatePicker, message, Space, Row, Col, Statistic, Descriptions, Rate, Popconfirm } from 'antd';
import {
  UserOutlined, PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined,
  FileTextOutlined, EyeOutlined, CalendarOutlined, BookOutlined,
  StarOutlined, TeamOutlined, ClockCircleOutlined, TrophyOutlined, BulbOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { TextArea } = Input;

interface ObsRecord {
  id: string;
  observedTeacher: string;
  course: string;
  className: string;
  date: string;
  period: string;
  observer: string;
  notes: string;
  rating?: number;
  scores?: Record<string, number>;
  highlights: string[];
  improvements: string[];
}

const ObservationRecords: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ObsRecord | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<ObsRecord | null>(null);
  const [form] = Form.useForm();

  const [records, setRecords] = useState<ObsRecord[]>([
    // 王建华 — 3次听课（趋势上升）
    { id: '1', observedTeacher: '王建华', course: '数据结构', className: '计算机2301班', date: '2026-03-15', period: '第3-4节', observer: '张教授', notes: '第一次听课：王老师课堂组织能力强，板书清晰，重点突出。', rating: 4.2, scores: { 教学内容: 88, 教学方法: 84, 课堂管理: 86, 师生互动: 80, 教学效果: 85 }, highlights: ['板书清晰有条理'], improvements: ['可增加实践案例演示'] },
    { id: '6', observedTeacher: '王建华', course: '数据结构', className: '计算机2301班', date: '2026-04-01', period: '第3-4节', observer: '张教授', notes: '第二次听课：增加了案例演示，学生互动明显提升。', rating: 4.5, scores: { 教学内容: 92, 教学方法: 88, 课堂管理: 90, 师生互动: 85, 教学效果: 90 }, highlights: ['课堂互动设计精巧', '学生注意力集中'], improvements: ['课后作业反馈可更及时'] },
    { id: '11', observedTeacher: '王建华', course: '数据结构', className: '计算机2301班', date: '2026-04-20', period: '第3-4节', observer: '张教授', notes: '第三次听课：教学效果全面提升，学生参与度达到优秀水平。', rating: 4.8, scores: { 教学内容: 94, 教学方法: 92, 课堂管理: 93, 师生互动: 90, 教学效果: 92 }, highlights: ['教学效果全面提升', '学生参与度优秀'], improvements: ['可向全院推广教学经验'] },
    // 李雪梅 — 3次听课（小幅改善）
    { id: '2', observedTeacher: '李雪梅', course: '操作系统', className: '计算机2302班', date: '2026-03-18', period: '第1-2节', observer: '刘教授', notes: '第一次听课：讲解深入浅出，但课堂节奏稍快。', rating: 3.8, scores: { 教学内容: 84, 教学方法: 78, 课堂管理: 80, 师生互动: 74, 教学效果: 78 }, highlights: ['专业知识扎实'], improvements: ['放慢讲解速度', '增加课堂提问'] },
    { id: '7', observedTeacher: '李雪梅', course: '操作系统', className: '计算机2302班', date: '2026-04-05', period: '第1-2节', observer: '刘教授', notes: '第二次听课：节奏把控有改善，增加了课堂提问环节。', rating: 4.0, scores: { 教学内容: 86, 教学方法: 82, 课堂管理: 84, 师生互动: 78, 教学效果: 80 }, highlights: ['比喻教学生动形象'], improvements: ['继续优化互动设计', '关注后排学生'] },
    { id: '12', observedTeacher: '李雪梅', course: '操作系统', className: '计算机2302班', date: '2026-04-22', period: '第1-2节', observer: '刘教授', notes: '第三次听课：教学质量稳步提升，学生反馈良好。', rating: 4.2, scores: { 教学内容: 88, 教学方法: 84, 课堂管理: 86, 师生互动: 82, 教学效果: 84 }, highlights: ['教学质量稳步提升'], improvements: ['可尝试翻转课堂模式'] },
    // 张明远 — 3次听课（持续优秀）
    { id: '3', observedTeacher: '张明远', course: '软件工程', className: '软件工程2301班', date: '2026-03-20', period: '第5-6节', observer: '黄副教授', notes: '第一次听课：敏捷开发理念融入教学，学生分组协作。', rating: 4.6, scores: { 教学内容: 92, 教学方法: 90, 课堂管理: 88, 师生互动: 92, 教学效果: 90 }, highlights: ['敏捷教学方式新颖'], improvements: ['可增加跨组交流'] },
    { id: '8', observedTeacher: '张明远', course: '软件工程', className: '软件工程2301班', date: '2026-04-08', period: '第5-6节', observer: '黄副教授', notes: '第二次听课：项目驱动效果显著，学生产出质量高。', rating: 4.8, scores: { 教学内容: 94, 教学方法: 92, 课堂管理: 90, 师生互动: 95, 教学效果: 93 }, highlights: ['学生参与度极高', '项目驱动效果好'], improvements: ['继续保持'] },
    // 赵丽娜 — 2次听课（高水平稳定）
    { id: '4', observedTeacher: '赵丽娜', course: '机器学习', className: '人工智能2201班', date: '2026-04-10', period: '第3-4节', observer: '钱教授', notes: '第一次听课：学术功底深厚，课堂专注度高。', rating: 4.5, scores: { 教学内容: 93, 教学方法: 86, 课堂管理: 90, 师生互动: 84, 教学效果: 89 }, highlights: ['学术前沿融入教学'], improvements: ['增加课后答疑时间'] },
    { id: '9', observedTeacher: '赵丽娜', course: '机器学习', className: '人工智能2201班', date: '2026-04-20', period: '第3-4节', observer: '钱教授', notes: '第二次听课：学生讨论热烈，教学内容层次分明。', rating: 4.7, scores: { 教学内容: 95, 教学方法: 88, 课堂管理: 92, 师生互动: 88, 教学效果: 91 }, highlights: ['课堂纪律优秀', '讨论热烈'], improvements: ['可增设实践作业'] },
    // 刘芳 — 4次听课（新教师成长轨迹）
    { id: '5', observedTeacher: '刘芳', course: 'C语言程序设计', className: '计算机2302班', date: '2026-03-10', period: '第1-2节', observer: '王建华教授', notes: '第1次听课：新教师首次独立授课，略显紧张，课堂控场不足。', rating: 3.0, scores: { 教学内容: 70, 教学方法: 62, 课堂管理: 58, 师生互动: 60, 教学效果: 65 }, highlights: ['备课认真'], improvements: ['加强课堂管理', '增加互动环节', '优化课件设计'] },
    { id: '10', observedTeacher: '刘芳', course: 'C语言程序设计', className: '计算机2302班', date: '2026-03-25', period: '第1-2节', observer: '王建华教授', notes: '第2次听课：有明显进步，课堂纪律改善，增多了提问环节。', rating: 3.5, scores: { 教学内容: 75, 教学方法: 68, 课堂管理: 65, 师生互动: 65, 教学效果: 70 }, highlights: ['进步明显', '课堂纪律改善'], improvements: ['继续加强互动设计', '关注后排学生状态'] },
    { id: '13', observedTeacher: '刘芳', course: 'C语言程序设计', className: '计算机2302班', date: '2026-04-15', period: '第1-2节', observer: '王建华教授', notes: '第3次听课：课堂教学趋于成熟，学生参与度提升明显。', rating: 3.8, scores: { 教学内容: 78, 教学方法: 73, 课堂管理: 72, 师生互动: 72, 教学效果: 75 }, highlights: ['教学趋于成熟', '学生参与度提升'], improvements: ['可尝试项目式教学', '参加教学方法培训'] },
    { id: '14', observedTeacher: '刘芳', course: 'C语言程序设计', className: '计算机2302班', date: '2026-04-28', period: '第1-2节', observer: '王建华教授', notes: '第4次听课：成长显著，已能独立把控课堂，教学质量达标。', rating: 4.0, scores: { 教学内容: 82, 教学方法: 78, 课堂管理: 76, 师生互动: 78, 教学效果: 80 }, highlights: ['成长显著', '独立控场能力达标'], improvements: ['继续保持成长势头'] },
  ]);

  const teacherOptions = ['王建华', '李雪梅', '张明远', '赵丽娜', '陈伟东', '刘芳', '孙浩然'];
  const courseOptions = ['数据结构', '操作系统', '软件工程', '机器学习', 'C语言程序设计', 'Python程序设计', '深度学习', '数据挖掘'];

  const filteredRecords = records.filter(r =>
    r.observedTeacher.includes(searchText) || r.course.includes(searchText) || r.observer.includes(searchText) || r.className.includes(searchText)
  );

  const getAvgScore = (r: ObsRecord) => {
    if (!r.scores) return r.rating ? r.rating * 20 : 0;
    const vals = Object.values(r.scores);
    return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
  };

  const columns = [
    { title: '日期', dataIndex: 'date', width: 100 },
    { title: '被听教师', dataIndex: 'observedTeacher', width: 90 },
    { title: '课程', dataIndex: 'course', width: 120 },
    { title: '班级', dataIndex: 'className', width: 130 },
    { title: '旁听教师', dataIndex: 'observer', width: 90 },
    { title: '节次', dataIndex: 'period', width: 90 },
    {
      title: '综合评分', key: 'avgScore', width: 80, sorter: (a: ObsRecord, b: ObsRecord) => getAvgScore(a) - getAvgScore(b),
      render: (_: any, r: ObsRecord) => {
        const s = getAvgScore(r);
        return <Tag color={s >= 85 ? 'green' : s >= 75 ? 'blue' : 'orange'}>{s}分</Tag>;
      },
    },
    {
      title: '评分', dataIndex: 'rating', width: 80,
      render: (v?: number) => v ? <Rate disabled value={Math.round(v)} style={{ fontSize: 12 }} /> : <span style={{ color: '#999' }}>-</span>,
    },
    {
      title: '操作', key: 'action', width: 140,
      render: (_: any, record: ObsRecord) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedRecord(record); setDetailVisible(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditingRecord(record); form.setFieldsValue({ ...record, date: dayjs(record.date) }); setModalVisible(true); }}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => { setRecords(records.filter(r => r.id !== record.id)); message.success('删除成功'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSubmit = () => {
    form.validateFields().then((values: any) => {
      const fmt = { ...values, date: values.date?.format?.('YYYY-MM-DD') || values.date };
      if (editingRecord) {
        setRecords(records.map(r => r.id === editingRecord.id ? { ...r, ...fmt } : r));
        message.success('记录更新成功');
      } else {
        setRecords([{ id: String(Date.now()), ...fmt, highlights: [], improvements: [] }, ...records]);
        message.success('新增记录成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingRecord(null);
    });
  };

  // 评分趋势
  const trendData = [...records].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>
        <BookOutlined style={{ marginRight: 8, color: '#3f7054' }} />听课评课记录
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 8 }}>教师间旁听学习与评课反馈</span>
      </h2>

      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '听课总次数', value: records.length, suffix: '次', icon: <FileTextOutlined />, color: '#3f7054', bg: '#f2f7f3' },
          { title: '涉及教师', value: Array.from(new Set(records.map(r => r.observedTeacher))).length, suffix: '人', icon: <UserOutlined />, color: '#1890ff', bg: '#e6f7ff' },
          { title: '旁听教师', value: Array.from(new Set(records.map(r => r.observer))).length, suffix: '人', icon: <TeamOutlined />, color: '#52c41a', bg: '#f6ffed' },
          { title: '平均评分', value: records.length > 0 ? +(records.reduce((s, r) => s + getAvgScore(r), 0) / records.length).toFixed(1) : 0, suffix: '分', icon: <TrophyOutlined />, color: '#faad14', bg: '#fffbe6' },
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

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={16}>
          <Card title={<><StarOutlined /> 各教师听课评分趋势</>} size="small">
            <ReactECharts
              option={(() => {
                const teacherSet = Array.from(new Set(trendData.map(r => r.observedTeacher))).slice(0, 5);
                const maxObs = Math.max(...teacherSet.map(t => trendData.filter(r => r.observedTeacher === t).length), 1);
                const xLabels = Array.from({ length: maxObs }, (_, i) => `第${i + 1}次`);
                return {
                  tooltip: { trigger: 'axis' },
                  legend: { data: teacherSet, top: 0, textStyle: { fontSize: 10 } },
                  grid: { left: 50, right: 15, top: 35, bottom: 25 },
                  xAxis: { type: 'category', data: xLabels, axisLabel: { fontSize: 10 } },
                  yAxis: { type: 'value', min: 55, max: 100, axisLabel: { fontSize: 10, formatter: '{value}分' } },
                  series: teacherSet.map((teacher, i) => {
                    const teacherData = [...trendData].filter(r => r.observedTeacher === teacher).sort((a, b) => a.date.localeCompare(b.date));
                    return {
                      name: teacher,
                      type: 'line',
                      smooth: true,
                      symbol: 'circle',
                      symbolSize: 6,
                      data: teacherData.map(r => getAvgScore(r)),
                      lineStyle: { width: 2 },
                      itemStyle: { color: ['#3f7054', '#52c41a', '#faad14', '#722ed1', '#1890ff'][i] },
                      areaStyle: {
                        color: {
                          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                          colorStops: [{ offset: 0, color: `${['#3f7054', '#52c41a', '#faad14', '#722ed1', '#1890ff'][i]}20` }, { offset: 1, color: 'rgba(255,255,255,0)' }],
                        },
                      },
                    };
                  }),
                };
              })()}
              style={{ height: 280 }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<><TrophyOutlined /> 听课次数统计</>} size="small">
            <ReactECharts
              option={{
                tooltip: { trigger: 'item', formatter: '{b}: {c}次' },
                series: [{
                  type: 'pie', radius: ['35%', '60%'], center: ['50%', '50%'],
                  label: { formatter: '{b}\n{c}次', fontSize: 10 },
                  data: (() => {
                    const m: Record<string, number> = {};
                    records.forEach(r => { m[r.observedTeacher] = (m[r.observedTeacher] || 0) + 1; });
                    const colors = ['#3f7054', '#52c41a', '#faad14', '#722ed1', '#1890ff', '#13c2c2', '#eb2f96'];
                    return Object.entries(m).map(([n, v], i) => ({ value: v, name: n, itemStyle: { color: colors[i % colors.length] } }));
                  })(),
                }],
              }}
              style={{ height: 280 }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="搜索教师、课程或旁听人..." prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 280 }} allowClear />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingRecord(null); form.resetFields(); setModalVisible(true); }}>新增听课记录</Button>
        </Space>
        <Table dataSource={filteredRecords} columns={columns} rowKey="id" size="middle" pagination={{ pageSize: 10, showTotal: total => `共 ${total} 条听课记录` }} />
      </Card>

      {/* 新建/编辑弹窗 */}
      <Modal title={editingRecord ? '编辑听课记录' : '新增听课记录'} open={modalVisible} onOk={handleSubmit} onCancel={() => { setModalVisible(false); form.resetFields(); setEditingRecord(null); }} width={640} okText="确认" cancelText="取消">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="observedTeacher" label="被听教师" rules={[{ required: true, message: '请选择' }]}>
                <Select placeholder="选择被听课的教师" options={teacherOptions.map(t => ({ value: t, label: t }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="observer" label="旁听教师姓名" rules={[{ required: true, message: '请输入' }]}>
                <Input placeholder="输入旁听教师姓名" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="course" label="课程" rules={[{ required: true, message: '请选择' }]}>
                <Select placeholder="选择课程" options={courseOptions.map(c => ({ value: c, label: c }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="className" label="班级">
                <Input placeholder="如：计算机2301班" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="date" label="听课日期" rules={[{ required: true, message: '请选择' }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="period" label="节次">
                <Select placeholder="选择节次" options={['第1-2节', '第3-4节', '第5-6节', '第7-8节', '第9-10节'].map(p => ({ value: p, label: p }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="rating" label="综合评分（可选）">
            <Rate allowHalf />
          </Form.Item>
          <Form.Item name="notes" label="听课心得 / 评语">
            <TextArea rows={4} placeholder="记录听课心得、观察到的教学亮点和改进建议..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal title="听课记录详情" open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={700}>
        {selectedRecord && (
          <div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label={<><UserOutlined /> 被听教师</>}>{selectedRecord.observedTeacher}</Descriptions.Item>
              <Descriptions.Item label={<><UserOutlined /> 旁听教师</>}>{selectedRecord.observer}</Descriptions.Item>
              <Descriptions.Item label={<><BookOutlined /> 课程</>}>{selectedRecord.course}</Descriptions.Item>
              <Descriptions.Item label={<><TeamOutlined /> 班级</>}>{selectedRecord.className}</Descriptions.Item>
              <Descriptions.Item label={<><CalendarOutlined /> 日期</>}>{selectedRecord.date}</Descriptions.Item>
              <Descriptions.Item label={<><ClockCircleOutlined /> 节次</>}>{selectedRecord.period}</Descriptions.Item>
              {selectedRecord.rating && (
                <Descriptions.Item label={<><StarOutlined /> 评分</>}><Rate disabled value={selectedRecord.rating} /></Descriptions.Item>
              )}
            </Descriptions>

            {selectedRecord.scores && (
              <Card title="五维度评分" size="small" style={{ marginBottom: 12 }}>
                {Object.entries(selectedRecord.scores).map(([dim, score]) => (
                  <div key={dim} style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 80, fontSize: 13, fontWeight: 500 }}>{dim}</span>
                    <div style={{ flex: 1, height: 6, background: '#f0f0f0', borderRadius: 3 }}>
                      <div style={{ width: `${score}%`, height: '100%', background: score >= 85 ? '#52c41a' : score >= 75 ? '#3f7054' : '#faad14', borderRadius: 3 }} />
                    </div>
                    <span style={{ width: 40, fontWeight: 600, color: score >= 85 ? '#52c41a' : score >= 75 ? '#3f7054' : '#faad14' }}>{score}分</span>
                  </div>
                ))}
              </Card>
            )}

            <Card title="听课心得" size="small" style={{ marginBottom: 12, background: '#f2f7f3', borderLeft: '3px solid #3f7054' }}>
              <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>{selectedRecord.notes}</div>
            </Card>

            {(selectedRecord.highlights.length > 0 || selectedRecord.improvements.length > 0) && (
              <Row gutter={12}>
                {selectedRecord.highlights.length > 0 && (
                  <Col span={12}>
                    <Card title={<><StarOutlined style={{ color: '#52c41a' }} /> 教学亮点</>} size="small">
                      <ul style={{ paddingLeft: 20, margin: 0 }}>
                        {selectedRecord.highlights.map((h, i) => <li key={i} style={{ marginBottom: 4, fontSize: 13 }}>{h}</li>)}
                      </ul>
                    </Card>
                  </Col>
                )}
                {selectedRecord.improvements.length > 0 && (
                  <Col span={12}>
                    <Card title={<><BulbOutlined style={{ color: '#faad14' }} /> 改进建议</>} size="small">
                      <ul style={{ paddingLeft: 20, margin: 0 }}>
                        {selectedRecord.improvements.map((imp, i) => <li key={i} style={{ marginBottom: 4, fontSize: 13 }}>{imp}</li>)}
                      </ul>
                    </Card>
                  </Col>
                )}
              </Row>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ObservationRecords;
