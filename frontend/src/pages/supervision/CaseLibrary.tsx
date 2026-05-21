import React, { useState } from 'react';
import { Card, Table, Tag, Button, Input, Modal, Form, Select, Space, message, Descriptions, Row, Col, Statistic } from 'antd';
import {
  FolderOpenOutlined, PlusOutlined, SearchOutlined, EditOutlined,
  DeleteOutlined, EyeOutlined, StarOutlined, WarningOutlined,
  LikeOutlined, FileTextOutlined,
} from '@ant-design/icons';

interface TeachingCase {
  id: string;
  title: string;
  category: '优秀' | '待改进';
  teacher: string;
  course: string;
  className: string;
  date: string;
  tags: string[];
  description: string;
  analysis: string;
  suggestions: string;
  status: '已入库' | '审核中' | '草稿';
}

const CaseLibrary: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [detailVisible, setDetailVisible] = useState(false);
  const [addVisible, setAddVisible] = useState(false);
  const [selectedCase, setSelectedCase] = useState<TeachingCase | null>(null);
  const [form] = Form.useForm();

  const mockCases: TeachingCase[] = [
    {
      id: '1', title: '数据结构课程互动式教学设计', category: '优秀', teacher: '王建华',
      course: '数据结构', className: '计算机2301班', date: '2026-03-15',
      tags: ['互动教学', '翻转课堂', '案例驱动'],
      description: '王建华教授在数据结构课程中采用"问题引导+小组讨论"的互动式教学方法，通过实际案例驱动教学内容，学生参与度高，课堂气氛活跃。',
      analysis: '该案例的核心亮点在于：1）精心设计的问题链引导学生逐步深入思考；2）小组讨论环节有效激发学生主动性；3）实际案例与理论知识紧密结合，提升学习兴趣。课堂检测数据显示专注度达93%，参与度达86%。',
      suggestions: '建议：1）可进一步引入数字化工具辅助互动环节；2）考虑将成功经验固化为标准教学模式，在院内推广。',
      status: '已入库',
    },
    {
      id: '2', title: '概率论课程学生参与度不足问题', category: '待改进', teacher: '陈伟东',
      course: '概率论', className: '数据科学2202班', date: '2026-04-02',
      tags: ['参与度偏低', '理论教学', '改进方案'],
      description: '陈伟东教授的概率论课程理论性强，但学生参与度指标持续偏低（75.2%），部分学生反馈难以跟上教学节奏。',
      analysis: '问题诊断：1）课程理论推导过长，学生容易疲劳走神；2）缺少直观案例辅助理解抽象概念；3）课堂互动环节设置不足，平均每节课仅1-2次互动。',
      suggestions: '改进建议：1）将理论推导拆分为15分钟一个模块，每模块后设置简短互动；2）引入直观案例和可视化工具辅助教学；3）每节课至少设置3-5次师生互动环节；4）建议参加教学方法培训。',
      status: '已入库',
    },
    {
      id: '3', title: '机器学习课程项目驱动教学法', category: '优秀', teacher: '赵丽娜',
      course: '机器学习', className: '人工智能2201班', date: '2026-03-28',
      tags: ['项目驱动', '前沿技术', '学以致用'],
      description: '赵丽娜教授将前沿科研成果转化为教学项目，让学生在完成真实项目的过程中掌握机器学习核心算法。',
      analysis: '教学创新点：1）项目设计紧密结合前沿研究，激发学生探索兴趣；2）分组合作模式促进学生互帮互学；3）阶段性成果展示增强成就感。专注度达94.1%，为全院最高。',
      suggestions: '建议：1）可作为优秀教学案例在全校推广；2）建议整理项目库，形成可复用的教学资源；3）可指导学生将项目成果发表或参赛。',
      status: '已入库',
    },
    {
      id: '4', title: '新教师课堂管理经验不足案例', category: '待改进', teacher: '刘芳',
      course: 'C语言程序设计', className: '计算机2302班', date: '2026-04-10',
      tags: ['新教师', '课堂管理', '培养计划'],
      description: '新进教师刘芳在C语言课程中展现出教学热情，但课堂管理经验不足，学生专注度和参与度偏低。',
      analysis: '作为新教师，刘芳表现出良好的教学态度和学科基础，但存在以下问题：1）课堂节奏把控不够精准；2）对后排学生关注不足；3）教学环节过渡不够流畅。',
      suggestions: '培养计划：1）已安排王建华教授作为教学导师；2）参加"新教师教学能力提升"培训；3）每周录制一节教学视频进行自我反思；4）逐步优化课件和教学设计。',
      status: '已入库',
    },
    {
      id: '5', title: '软件工程课程小组协作教学模式', category: '优秀', teacher: '张明远',
      course: '软件工程', className: '软件工程2301班', date: '2026-04-05',
      tags: ['小组协作', '工程实践', '敏捷开发'],
      description: '张明远老师在软件工程课程中引入敏捷开发模式，学生分组模拟真实开发团队，在迭代中掌握软件工程方法。',
      analysis: '该教学案例成功将工业界实践引入课堂：1）敏捷开发流程让学生体验真实开发过程；2）每组设立不同角色，培养团队协作能力；3）定期回顾会议帮助学生反思改进。互动率高达88.2%。',
      suggestions: '建议：1）可引入企业导师参与项目评审；2）优秀项目成果可对接实际项目需求；3）总结敏捷教学模式形成标准化流程。',
      status: '审核中',
    },
    {
      id: '6', title: '数据库原理课后辅导不足案例', category: '待改进', teacher: '刘芳',
      course: '数据库原理', className: '计算机2302班', date: '2026-04-12',
      tags: ['课后辅导', '实践环节', '答疑'],
      description: '数据库原理课程实践环节较多，但课后辅导和答疑时间不足，部分学生反映实验完成困难。',
      analysis: '主要问题：1）实验内容较多但课时有限；2）课后答疑时间不足，学生遇到问题难以及时解决；3）实验指导文档不够详细。',
      suggestions: '改进措施：1）增设每周固定答疑时间；2）完善实验指导文档，增加示例代码；3）建立课程在线问答平台；4）考虑增设实验助教。',
      status: '草稿',
    },
  ];

  const filtered = mockCases.filter(c => {
    const matchSearch = c.title.includes(searchText) || c.teacher.includes(searchText) || c.course.includes(searchText) || c.tags.some(t => t.includes(searchText));
    const matchCat = selectedCategory === 'all' || c.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const showDetail = (record: TeachingCase) => {
    setSelectedCase(record);
    setDetailVisible(true);
  };

  const handleAdd = () => {
    form.validateFields().then(() => {
      message.success('教学案例添加成功');
      setAddVisible(false);
      form.resetFields();
    });
  };

  const columns = [
    { title: '案例标题', dataIndex: 'title', key: 'title', width: 220, ellipsis: true },
    {
      title: '类型', dataIndex: 'category', key: 'category', width: 90,
      render: (v: string) => (
        <Tag color={v === '优秀' ? 'green' : 'orange'} icon={v === '优秀' ? <StarOutlined /> : <WarningOutlined />}>
          {v}
        </Tag>
      ),
    },
    { title: '教师', dataIndex: 'teacher', key: 'teacher', width: 80 },
    { title: '课程', dataIndex: 'course', key: 'course', width: 110 },
    { title: '班级', dataIndex: 'className', key: 'className', width: 130 },
    { title: '日期', dataIndex: 'date', key: 'date', width: 100 },
    {
      title: '标签', dataIndex: 'tags', key: 'tags', width: 200,
      render: (tags: string[]) => tags.map(t => <Tag key={t} color="blue" style={{ marginBottom: 2 }}>{t}</Tag>),
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 90,
      render: (v: string) => (
        <Tag color={v === '已入库' ? 'green' : v === '审核中' ? 'blue' : 'default'}>{v}</Tag>
      ),
    },
    {
      title: '操作', key: 'action', width: 120,
      render: (_: any, record: TeachingCase) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>查看</Button>
          <Button type="link" size="small" icon={<EditOutlined />} />
          <Button type="link" size="small" danger icon={<DeleteOutlined />} />
        </Space>
      ),
    },
  ];

  const stats = {
    total: mockCases.length,
    excellent: mockCases.filter(c => c.category === '优秀').length,
    needsImprovement: mockCases.filter(c => c.category === '待改进').length,
    published: mockCases.filter(c => c.status === '已入库').length,
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>
        <FolderOpenOutlined style={{ marginRight: 8, color: '#3f7054' }} />案例库
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 8 }}>优秀与待改进教学案例管理</span>
      </h2>

      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '案例总数', value: stats.total, suffix: '个', icon: <FolderOpenOutlined />, color: '#3f7054', bg: '#f2f7f3' },
          { title: '优秀案例', value: stats.excellent, suffix: '个', icon: <LikeOutlined />, color: '#52c41a', bg: '#f6ffed' },
          { title: '待改进案例', value: stats.needsImprovement, suffix: '个', icon: <WarningOutlined />, color: '#faad14', bg: '#fffbe6' },
          { title: '已入库', value: stats.published, suffix: '个', icon: <FileTextOutlined />, color: '#722ed1', bg: '#f9f0ff' },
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

      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Space>
            <Input placeholder="搜索案例标题、教师、课程或标签..." prefix={<SearchOutlined />} style={{ width: 300 }} value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
            <Select style={{ width: 130 }} value={selectedCategory} onChange={setSelectedCategory}
              options={[{ value: 'all', label: '全部类型' }, { value: '优秀', label: '优秀案例' }, { value: '待改进', label: '待改进案例' }]} />
          </Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddVisible(true)}>添加案例</Button>
        </div>
      </Card>

      <Card size="small">
        <Table dataSource={filtered} columns={columns} rowKey="id" size="middle" pagination={{ pageSize: 10, showTotal: total => `共 ${total} 个教学案例` }} />
      </Card>

      {/* 详情弹窗 */}
      <Modal title="案例详情" open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={720}>
        {selectedCase && (
          <div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="标题" span={2}>{selectedCase.title}</Descriptions.Item>
              <Descriptions.Item label="类型">
                <Tag color={selectedCase.category === '优秀' ? 'green' : 'orange'}>{selectedCase.category}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={selectedCase.status === '已入库' ? 'green' : selectedCase.status === '审核中' ? 'blue' : 'default'}>{selectedCase.status}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="教师">{selectedCase.teacher}</Descriptions.Item>
              <Descriptions.Item label="课程">{selectedCase.course}</Descriptions.Item>
              <Descriptions.Item label="班级">{selectedCase.className}</Descriptions.Item>
              <Descriptions.Item label="日期">{selectedCase.date}</Descriptions.Item>
              <Descriptions.Item label="标签" span={2}>
                {selectedCase.tags.map(t => <Tag key={t} color="blue">{t}</Tag>)}
              </Descriptions.Item>
            </Descriptions>

            <Card title="案例描述" size="small" style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>{selectedCase.description}</div>
            </Card>
            <Card title="案例分析" size="small" style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>{selectedCase.analysis}</div>
            </Card>
            <Card title="改进建议 / 推广建议" size="small">
              <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>{selectedCase.suggestions}</div>
            </Card>
          </div>
        )}
      </Modal>

      {/* 添加弹窗 */}
      <Modal title="添加教学案例" open={addVisible} onCancel={() => { setAddVisible(false); form.resetFields(); }} onOk={handleAdd} okText="确认添加" cancelText="取消" width={600}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="title" label="案例标题" rules={[{ required: true }]}><Input placeholder="请输入案例标题" /></Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="category" label="案例类型" rules={[{ required: true }]}>
                <Select placeholder="请选择" options={[{ value: '优秀', label: '优秀案例' }, { value: '待改进', label: '待改进案例' }]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="teacher" label="相关教师" rules={[{ required: true }]}><Input placeholder="教师姓名" /></Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="course" label="相关课程"><Input placeholder="课程名称" /></Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="className" label="相关班级"><Input placeholder="班级名称" /></Form.Item>
            </Col>
          </Row>
          <Form.Item name="tags" label="标签"><Select mode="tags" placeholder="输入标签后回车" /></Form.Item>
          <Form.Item name="description" label="案例描述"><Input.TextArea rows={3} placeholder="详细描述案例情况" /></Form.Item>
          <Form.Item name="analysis" label="案例分析"><Input.TextArea rows={3} placeholder="分析案例原因和关键点" /></Form.Item>
          <Form.Item name="suggestions" label="改进/推广建议"><Input.TextArea rows={3} placeholder="提出具体的改进或推广建议" /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CaseLibrary;
