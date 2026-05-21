import React, { useState } from 'react';
import { Card, Table, Button, Tag, Modal, Form, Input, InputNumber, Space, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, VideoCameraOutlined } from '@ant-design/icons';

interface ClassroomData {
  id: number;
  name: string;
  building: string;
  floor: number;
  capacity: number;
  camera_url: string | null;
  status: string;
}

const Classroom: React.FC = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  
  // 模拟数据
  const [classrooms, setClassrooms] = useState<ClassroomData[]>([
    { id: 1, name: '101教室', building: '教学楼A', floor: 1, capacity: 50, camera_url: 'rtsp://192.168.1.101:554/stream', status: 'online' },
    { id: 2, name: '201教室', building: '教学楼A', floor: 2, capacity: 60, camera_url: 'rtsp://192.168.1.102:554/stream', status: 'online' },
    { id: 3, name: '301教室', building: '教学楼B', floor: 3, capacity: 80, camera_url: null, status: 'offline' },
    { id: 4, name: '401教室', building: '教学楼B', floor: 4, capacity: 45, camera_url: 'rtsp://192.168.1.104:554/stream', status: 'online' },
  ]);

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '教室名称', dataIndex: 'name', key: 'name' },
    { title: '所在楼栋', dataIndex: 'building', key: 'building' },
    { title: '楼层', dataIndex: 'floor', key: 'floor' },
    { title: '容量', dataIndex: 'capacity', key: 'capacity' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'online' ? 'green' : 'default'}>
          {status === 'online' ? '在线' : '离线'}
        </Tag>
      ),
    },
    {
      title: '摄像头',
      dataIndex: 'camera_url',
      key: 'camera_url',
      render: (url: string | null) => (
        url ? (
          <Tag icon={<VideoCameraOutlined />} color="blue">已配置</Tag>
        ) : (
          <Tag color="default">未配置</Tag>
        )
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: ClassroomData) => (
        <Space>
          <Button 
            type="link" 
            icon={<VideoCameraOutlined />}
            disabled={record.status !== 'online'}
          >
            监控
          </Button>
          <Button type="link" icon={<EditOutlined />}>编辑</Button>
          <Button 
            type="link" 
            danger 
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个教室吗？',
      onOk: () => {
        setClassrooms(classrooms.filter(c => c.id !== id));
        message.success('删除成功');
      },
    });
  };

  const handleAdd = () => {
    form.validateFields().then(values => {
      const newId = Math.max(...classrooms.map(c => c.id)) + 1;
      setClassrooms([...classrooms, {
        id: newId,
        ...values,
        status: 'offline',
      }]);
      setModalVisible(false);
      form.resetFields();
      message.success('添加成功');
    });
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>教室管理</h2>
      
      <Card 
        title={`教室列表 (${classrooms.length})`}
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            添加教室
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={classrooms.map(c => ({ ...c, key: c.id }))}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="添加教室"
        open={modalVisible}
        onOk={handleAdd}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="教室名称"
            rules={[{ required: true, message: '请输入教室名称' }]}
          >
            <Input placeholder="如：101教室" />
          </Form.Item>
          <Form.Item
            name="building"
            label="所在楼栋"
            rules={[{ required: true, message: '请输入所在楼栋' }]}
          >
            <Input placeholder="如：教学楼A" />
          </Form.Item>
          <Form.Item
            name="floor"
            label="楼层"
            rules={[{ required: true, message: '请输入楼层' }]}
          >
            <InputNumber min={1} max={20} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="capacity"
            label="容量"
            rules={[{ required: true, message: '请输入容量' }]}
          >
            <InputNumber min={1} max={500} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="camera_url" label="摄像头地址">
            <Input placeholder="如：rtsp://192.168.1.100:554/stream" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Classroom;
