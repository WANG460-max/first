import React from 'react';
import { Card, Form, Input, InputNumber, Switch, Button, Divider, message, Row, Col, Tag, Slider } from 'antd';
import { SaveOutlined, ApiOutlined, RobotOutlined, SettingOutlined, InfoCircleOutlined, CheckCircleOutlined, CloudServerOutlined, DatabaseOutlined, ThunderboltOutlined } from '@ant-design/icons';

const Settings: React.FC = () => {
  const [form] = Form.useForm();

  const onFinish = (values: Record<string, unknown>) => {
    console.log('Settings:', values);
    message.success('设置已保存');
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>
        <SettingOutlined style={{ marginRight: 8, color: '#3f7054' }} />
        系统设置
      </h2>
      
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          apiUrl: 'http://localhost:8000',
          confidence: 0.5,
          autoRefresh: true,
          refreshInterval: 5,
        }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Card title={<><ApiOutlined style={{ color: '#3f7054' }} /> API配置</>} size="small" style={{ marginBottom: 16, borderLeft: '3px solid #3f7054' }}>
              <Form.Item
                name="apiUrl"
                label="后端API地址"
                rules={[{ required: true, message: '请输入API地址' }]}
              >
                <Input placeholder="http://localhost:8000" prefix={<CloudServerOutlined style={{ color: '#999' }} />} />
              </Form.Item>
              <div style={{ background: '#f2f7f3', padding: '8px 12px', borderRadius: 4, fontSize: 12, color: '#666', borderLeft: '3px solid #3f7054' }}>
                请确保后端服务已启动并监听对应端口
              </div>
            </Card>
            
            <Card title={<><RobotOutlined style={{ color: '#722ed1' }} /> 模型配置</>} size="small" style={{ borderLeft: '3px solid #722ed1' }}>
              <Form.Item
                name="confidence"
                label="检测置信度阈值"
                rules={[{ required: true, message: '请输入置信度' }]}
              >
                <Slider min={0.1} max={1.0} step={0.05} marks={{ 0.1: '0.1', 0.3: '敏感', 0.5: '平衡', 0.7: '精确', 1.0: '1.0' }}
                  tooltip={{ formatter: (v) => `${v}` }} />
              </Form.Item>
              <div style={{ background: '#f9f0ff', padding: '8px 12px', borderRadius: 4, fontSize: 12, color: '#666', borderLeft: '3px solid #722ed1' }}>
                置信度越高检测越准确但可能漏检，越低越敏感但可能误检
              </div>
            </Card>
          </Col>
          
          <Col span={12}>
            <Card title={<><SettingOutlined style={{ color: '#52c41a' }} /> 界面设置</>} size="small" style={{ marginBottom: 16, borderLeft: '3px solid #52c41a' }}>
              <Form.Item
                name="autoRefresh"
                label="自动刷新数据"
                valuePropName="checked"
              >
                <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              </Form.Item>
              <Form.Item
                name="refreshInterval"
                label="刷新间隔（秒）"
              >
                <InputNumber min={1} max={60} style={{ width: '100%' }} addonAfter="秒" />
              </Form.Item>
            </Card>
            
            <Card title={<><InfoCircleOutlined style={{ color: '#faad14' }} /> 系统信息</>} size="small" style={{ borderLeft: '3px solid #faad14' }}>
              {[
                { label: '系统版本', value: 'v1.0.0', icon: <ThunderboltOutlined />, color: '#3f7054' },
                { label: 'AI模型', value: 'YOLOv8s', icon: <RobotOutlined />, color: '#722ed1' },
                { label: '数据集', value: 'SCB-Dataset', icon: <DatabaseOutlined />, color: '#52c41a' },
                { label: '运行状态', value: '正常', icon: <CheckCircleOutlined />, color: '#52c41a' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < 3 ? '1px solid #f0f0f0' : 'none' }}>
                  <span style={{ color: '#666', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: item.color }}>{item.icon}</span> {item.label}
                  </span>
                  <Tag color={item.color === '#52c41a' ? 'green' : item.color === '#722ed1' ? 'purple' : 'blue'}>{item.value}</Tag>
                </div>
              ))}
              <Divider style={{ margin: '12px 0' }} />
              <div style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>
                智评优教监控平台 · 挑战杯项目
              </div>
            </Card>
          </Col>
        </Row>
        
        <div style={{ marginTop: 20, textAlign: 'right' }}>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} size="large">
            保存设置
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default Settings;
