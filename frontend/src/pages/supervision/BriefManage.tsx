import React, { useState } from 'react';
import { Card, Table, Tag, Button, Input, Modal, Form, Select, message, Space, Popconfirm } from 'antd';
import { FileTextOutlined, PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;

const BriefManage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editingBrief, setEditingBrief] = useState<any>(null);
  const [selectedBrief, setSelectedBrief] = useState<any>(null);
  const [form] = Form.useForm();

  const [briefs, setBriefs] = useState([
    { id: '1', title: '第14周督导简报', weekRange: '第14周', semester: '2025-2026-2', author: '督导组', status: 'published', createdAt: '2026-04-15', content: '本周整体教学质量良好...' },
    { id: '2', title: '第13周督导简报', weekRange: '第13周', semester: '2025-2026-2', author: '督导组', status: 'draft', createdAt: '2026-04-08', content: '本周重点关注新教师授课...' },
    { id: '3', title: '第12周督导简报', weekRange: '第12周', semester: '2025-2026-2', author: '督导组', status: 'published', createdAt: '2026-04-01', content: '各院系教学秩序正常...' },
  ]);

  const columns = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '周次', dataIndex: 'weekRange', key: 'weekRange' },
    { title: '学期', dataIndex: 'semester', key: 'semester' },
    { title: '作者', dataIndex: 'author', key: 'author' },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={v === 'published' ? 'green' : 'orange'}>{v === 'published' ? '已发布' : '草稿'}</Tag>,
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作', key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => { setSelectedBrief(record); setDetailVisible(true); }}>查看</Button>
          <Button type="link" icon={<EditOutlined />} onClick={() => { setEditingBrief(record); form.setFieldsValue(record); setModalVisible(true); }}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => { setBriefs(briefs.filter(b => b.id !== record.id)); message.success('删除成功'); }}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      if (editingBrief) {
        setBriefs(briefs.map(b => b.id === editingBrief.id ? { ...b, ...values } : b));
        message.success('简报更新成功');
      } else {
        const newBrief = { id: String(Date.now()), ...values, status: 'draft', createdAt: new Date().toISOString().slice(0, 10) };
        setBriefs([newBrief, ...briefs]);
        message.success('简报创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingBrief(null);
    });
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}><FileTextOutlined style={{ marginRight: 8, color: '#3f7054' }} />督导简报管理</h2>
      <Card>
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="搜索简报标题" prefix={<SearchOutlined />} value={searchText} onChange={e => setSearchText(e.target.value)} style={{ width: 220 }} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingBrief(null); form.resetFields(); setModalVisible(true); }}>新建简报</Button>
        </Space>
        <Table dataSource={briefs.filter(b => b.title.includes(searchText))} columns={columns} rowKey="id" pagination={{ pageSize: 10 }} />
      </Card>

      <Modal title={editingBrief ? '编辑简报' : '新建简报'} open={modalVisible} onOk={handleSubmit} onCancel={() => setModalVisible(false)} width={640}>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="weekRange" label="周次"><Input /></Form.Item>
          <Form.Item name="semester" label="学期"><Input /></Form.Item>
          <Form.Item name="author" label="作者"><Input /></Form.Item>
          <Form.Item name="content" label="简报内容"><TextArea rows={6} /></Form.Item>
          <Form.Item name="status" label="状态"><Select options={[{ label: '草稿', value: 'draft' }, { label: '已发布', value: 'published' }]} /></Form.Item>
        </Form>
      </Modal>

      <Modal title="简报详情" open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={640}>
        {selectedBrief && (
          <div>
            <h3>{selectedBrief.title}</h3>
            <p><Tag>{selectedBrief.status === 'published' ? '已发布' : '草稿'}</Tag> {selectedBrief.weekRange} · {selectedBrief.semester} · {selectedBrief.author} · {selectedBrief.createdAt}</p>
            <div style={{ whiteSpace: 'pre-wrap', background: '#f5f5f5', padding: 16, borderRadius: 8 }}>{selectedBrief.content}</div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BriefManage;
