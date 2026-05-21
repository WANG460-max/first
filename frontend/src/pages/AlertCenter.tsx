import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Table, Row, Col, Tag, Tabs, Statistic, Badge, Timeline, Select, Button, Modal, Input, message, Tooltip, Progress } from 'antd';
import { AlertOutlined, WarningOutlined, CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined, BellOutlined, LineChartOutlined, FilterOutlined, SoundOutlined, TeamOutlined, UserOutlined, BookOutlined } from '@ant-design/icons';

const { TextArea } = Input;

interface AlertItem {
  id: string;
  type: 'attendance' | 'behavior' | 'engagement' | 'teaching';
  level: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  target: string;
  targetType: 'class' | 'teacher' | 'course';
  value: number;
  threshold: number;
  time: string;
  status: 'pending' | 'processing' | 'resolved' | 'ignored';
  handler?: string;
  resolveNote?: string;
}

const AlertCenter: React.FC = () => {
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [handleModalVisible, setHandleModalVisible] = useState(false);
  const [currentAlert, setCurrentAlert] = useState<AlertItem | null>(null);
  const [handleNote, setHandleNote] = useState('');

  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: '1', type: 'attendance', level: 'high',
      title: '到课率严重偏低', description: '该班级连续3天到课率低于80%，需立即关注',
      target: '网络工程2302班', targetType: 'class', value: 72.5, threshold: 80,
      time: '2026-02-28 09:15', status: 'pending',
    },
    {
      id: '2', type: 'behavior', level: 'high',
      title: '负面行为率异常升高', description: '低头、转头等负面行为占比超过30%，远高于全校平均水平',
      target: '数据科学2201班', targetType: 'class', value: 35.2, threshold: 20,
      time: '2026-02-28 10:30', status: 'processing', handler: '张督导',
    },
    {
      id: '3', type: 'engagement', level: 'medium',
      title: '师生互动率持续下降', description: '近两周师生互动率呈下降趋势，当前低于学院平均值',
      target: '李伟明', targetType: 'teacher', value: 12.8, threshold: 20,
      time: '2026-02-27 14:20', status: 'processing', handler: '王督导',
    },
    {
      id: '4', type: 'attendance', level: 'medium',
      title: '到课率低于预警线', description: '本周到课率低于85%警戒线',
      target: '人工智能2301班', targetType: 'class', value: 83.5, threshold: 85,
      time: '2026-02-27 08:45', status: 'pending',
    },
    {
      id: '5', type: 'teaching', level: 'medium',
      title: '巡回指导率偏低', description: '教师巡回指导频次低于标准值，建议增加课堂巡视',
      target: '陈建华', targetType: 'teacher', value: 8.5, threshold: 15,
      time: '2026-02-26 16:00', status: 'resolved', handler: '李督导',
      resolveNote: '已与教师沟通，下周起增加巡回指导频次',
    },
    {
      id: '6', type: 'behavior', level: 'low',
      title: '课堂纪律轻微下滑', description: '课堂纪律度较上周下降5%，暂未达到预警阈值',
      target: '计算机2302班', targetType: 'class', value: 78.0, threshold: 75,
      time: '2026-02-26 11:30', status: 'resolved', handler: '张督导',
      resolveNote: '班主任已加强课堂管理',
    },
    {
      id: '7', type: 'engagement', level: 'low',
      title: '学生参与度偏低', description: '举手、讨论、回答等正面互动行为低于班级历史均值',
      target: '软件工程2301班', targetType: 'class', value: 45.2, threshold: 50,
      time: '2026-02-25 09:00', status: 'ignored',
    },
    {
      id: '8', type: 'teaching', level: 'high',
      title: '教学多样性不足', description: '连续多节课教学模式单一，缺乏互动和实践环节',
      target: '高等数学B', targetType: 'course', value: 25.0, threshold: 40,
      time: '2026-02-28 11:00', status: 'pending',
    },
  ]);

  const filteredAlerts = alerts.filter(a => {
    if (selectedLevel !== 'all' && a.level !== selectedLevel) return false;
    if (selectedType !== 'all' && a.type !== selectedType) return false;
    if (selectedStatus !== 'all' && a.status !== selectedStatus) return false;
    return true;
  });

  const stats = {
    total: alerts.length,
    high: alerts.filter(a => a.level === 'high').length,
    medium: alerts.filter(a => a.level === 'medium').length,
    low: alerts.filter(a => a.level === 'low').length,
    pending: alerts.filter(a => a.status === 'pending').length,
    processing: alerts.filter(a => a.status === 'processing').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
  };

  const handleAlert = (alert: AlertItem) => {
    setCurrentAlert(alert);
    setHandleNote('');
    setHandleModalVisible(true);
  };

  const submitHandle = (action: 'processing' | 'resolved' | 'ignored') => {
    if (currentAlert) {
      setAlerts(prev => prev.map(a =>
        a.id === currentAlert.id
          ? { ...a, status: action, handler: '当前用户', resolveNote: handleNote || undefined }
          : a
      ));
      message.success(action === 'resolved' ? '已标记为已解决' : action === 'processing' ? '已开始处理' : '已忽略');
      setHandleModalVisible(false);
    }
  };

  const levelColor = (level: string) => level === 'high' ? 'red' : level === 'medium' ? 'orange' : 'blue';
  const levelText = (level: string) => level === 'high' ? '高危' : level === 'medium' ? '中等' : '低风险';
  const typeText = (type: string) => {
    const map: Record<string, string> = { attendance: '到课率', behavior: '行为异常', engagement: '参与度', teaching: '教学质量' };
    return map[type] || type;
  };
  const statusTag = (status: string) => {
    const map: Record<string, { color: string; text: string }> = {
      pending: { color: 'red', text: '待处理' },
      processing: { color: 'orange', text: '处理中' },
      resolved: { color: 'green', text: '已解决' },
      ignored: { color: 'default', text: '已忽略' },
    };
    const s = map[status] || { color: 'default', text: status };
    return <Tag color={s.color}>{s.text}</Tag>;
  };
  const targetIcon = (type: string) => {
    if (type === 'class') return <TeamOutlined />;
    if (type === 'teacher') return <UserOutlined />;
    return <BookOutlined />;
  };

  const trendOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['高危预警', '中等预警', '低风险预警'], top: 0 },
    grid: { left: 40, right: 15, top: 35, bottom: 25 },
    xAxis: { type: 'category' as const, data: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'] },
    yAxis: { type: 'value' as const, name: '预警数' },
    series: [
      { name: '高危预警', type: 'line', data: [2, 1, 3, 2, 1, 4, 2, 3], itemStyle: { color: '#ff4d4f' }, lineStyle: { width: 2 }, smooth: true },
      { name: '中等预警', type: 'line', data: [5, 4, 6, 3, 5, 4, 3, 2], itemStyle: { color: '#faad14' }, lineStyle: { width: 2 }, smooth: true },
      { name: '低风险预警', type: 'line', data: [3, 2, 4, 5, 3, 2, 4, 2], itemStyle: { color: '#3f7054' }, lineStyle: { width: 2 }, smooth: true },
    ],
  };

  const typePieOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c}条 ({d}%)' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie', radius: ['40%', '65%'], center: ['50%', '45%'],
      label: { formatter: '{b}\n{d}%', fontSize: 11 },
      data: [
        { value: alerts.filter(a => a.type === 'attendance').length, name: '到课率', itemStyle: { color: '#ff4d4f' } },
        { value: alerts.filter(a => a.type === 'behavior').length, name: '行为异常', itemStyle: { color: '#faad14' } },
        { value: alerts.filter(a => a.type === 'engagement').length, name: '参与度', itemStyle: { color: '#3f7054' } },
        { value: alerts.filter(a => a.type === 'teaching').length, name: '教学质量', itemStyle: { color: '#722ed1' } },
      ],
    }],
  };

  const columns = [
    {
      title: '预警等级', dataIndex: 'level', width: 90,
      render: (level: string) => <Tag color={levelColor(level)}><AlertOutlined /> {levelText(level)}</Tag>,
    },
    {
      title: '预警类型', dataIndex: 'type', width: 100,
      render: (type: string) => <Tag>{typeText(type)}</Tag>,
    },
    {
      title: '预警标题', dataIndex: 'title', width: 200,
      render: (title: string, record: AlertItem) => (
        <div>
          <div style={{ fontWeight: 500 }}>{title}</div>
          <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{record.description}</div>
        </div>
      ),
    },
    {
      title: '预警对象', dataIndex: 'target', width: 150,
      render: (target: string, record: AlertItem) => (
        <span>{targetIcon(record.targetType)} {target}</span>
      ),
    },
    {
      title: '指标值', width: 140,
      render: (_: unknown, record: AlertItem) => (
        <div>
          <span style={{ color: record.value > record.threshold ? '#ff4d4f' : '#52c41a', fontWeight: 600 }}>
            {record.value}%
          </span>
          <span style={{ color: '#999', fontSize: 12 }}> / 阈值 {record.threshold}%</span>
        </div>
      ),
    },
    {
      title: '预警时间', dataIndex: 'time', width: 160,
    },
    {
      title: '状态', dataIndex: 'status', width: 90,
      render: (status: string) => statusTag(status),
    },
    {
      title: '操作', width: 100,
      render: (_: unknown, record: AlertItem) => (
        record.status === 'pending' || record.status === 'processing'
          ? <Button type="link" size="small" onClick={() => handleAlert(record)}>处理</Button>
          : <Tooltip title={record.resolveNote || '无备注'}><Button type="link" size="small">查看</Button></Tooltip>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <BellOutlined style={{ color: '#ff4d4f' }} /> 预警中心
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 4 }}>教学质量预警监测与处置管理</span>
        {stats.pending > 0 && <Badge count={stats.pending} style={{ marginLeft: 8 }} />}
      </h2>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic title="预警总数" value={stats.total} prefix={<SoundOutlined />}
              valueStyle={{ color: '#3f7054' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic title="高危预警" value={stats.high} prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic title="待处理" value={stats.pending} prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic title="已解决" value={stats.resolved} prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
      </Row>

      <Tabs defaultActiveKey="list" items={[
        {
          key: 'list',
          label: <><AlertOutlined /> 预警列表</>,
          children: (
            <>
              <Card size="small" style={{ marginBottom: 16 }}>
                <Row gutter={16} align="middle">
                  <Col>
                    <FilterOutlined style={{ marginRight: 8 }} />
                    <span style={{ marginRight: 8 }}>预警等级：</span>
                    <Select value={selectedLevel} onChange={setSelectedLevel} style={{ width: 100 }} size="small"
                      options={[
                        { value: 'all', label: '全部' },
                        { value: 'high', label: '高危' },
                        { value: 'medium', label: '中等' },
                        { value: 'low', label: '低风险' },
                      ]}
                    />
                  </Col>
                  <Col>
                    <span style={{ marginRight: 8 }}>预警类型：</span>
                    <Select value={selectedType} onChange={setSelectedType} style={{ width: 120 }} size="small"
                      options={[
                        { value: 'all', label: '全部' },
                        { value: 'attendance', label: '到课率' },
                        { value: 'behavior', label: '行为异常' },
                        { value: 'engagement', label: '参与度' },
                        { value: 'teaching', label: '教学质量' },
                      ]}
                    />
                  </Col>
                  <Col>
                    <span style={{ marginRight: 8 }}>处理状态：</span>
                    <Select value={selectedStatus} onChange={setSelectedStatus} style={{ width: 100 }} size="small"
                      options={[
                        { value: 'all', label: '全部' },
                        { value: 'pending', label: '待处理' },
                        { value: 'processing', label: '处理中' },
                        { value: 'resolved', label: '已解决' },
                        { value: 'ignored', label: '已忽略' },
                      ]}
                    />
                  </Col>
                </Row>
              </Card>
              <Table dataSource={filteredAlerts} columns={columns} rowKey="id" size="small"
                pagination={{ pageSize: 10, showTotal: total => `共 ${total} 条预警` }} />
            </>
          ),
        },
        {
          key: 'trend',
          label: <><LineChartOutlined /> 预警趋势</>,
          children: (
            <Row gutter={16}>
              <Col span={16}>
                <Card title="预警趋势" size="small">
                  <ReactECharts option={trendOption} style={{ height: 320 }} />
                </Card>
              </Col>
              <Col span={8}>
                <Card title="预警类型分布" size="small">
                  <ReactECharts option={typePieOption} style={{ height: 320 }} />
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'timeline',
          label: <><ClockCircleOutlined /> 处置记录</>,
          children: (
            <Card title="近期预警处置时间线" size="small">
              <Timeline
                items={alerts.filter(a => a.status === 'resolved' || a.status === 'processing').map(a => ({
                  color: a.status === 'resolved' ? 'green' : 'orange',
                  children: (
                    <div>
                      <div style={{ fontWeight: 500 }}>{a.title}</div>
                      <div style={{ fontSize: 12, color: '#999' }}>
                        {a.target} | {a.time} | 处理人：{a.handler}
                      </div>
                      {a.resolveNote && (
                        <div style={{ fontSize: 12, color: '#52c41a', marginTop: 4 }}>
                          处置结果：{a.resolveNote}
                        </div>
                      )}
                      <Tag color={a.status === 'resolved' ? 'green' : 'orange'} style={{ marginTop: 4 }}>
                        {a.status === 'resolved' ? '已解决' : '处理中'}
                      </Tag>
                    </div>
                  ),
                }))}
              />
            </Card>
          ),
        },
      ]} />

      <Modal
        title={<><AlertOutlined style={{ color: '#ff4d4f' }} /> 处理预警</>}
        open={handleModalVisible}
        onCancel={() => setHandleModalVisible(false)}
        footer={null}
        width={500}
      >
        {currentAlert && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 8 }}>
                <Tag color={levelColor(currentAlert.level)}>{levelText(currentAlert.level)}</Tag>
                <Tag>{typeText(currentAlert.type)}</Tag>
              </div>
              <h4 style={{ margin: '8px 0' }}>{currentAlert.title}</h4>
              <p style={{ color: '#666', margin: 0 }}>{currentAlert.description}</p>
              <div style={{ marginTop: 8 }}>
                <span>预警对象：{targetIcon(currentAlert.targetType)} {currentAlert.target}</span>
                <span style={{ marginLeft: 16 }}>
                  当前值：<span style={{ color: '#ff4d4f', fontWeight: 600 }}>{currentAlert.value}%</span>
                  （阈值 {currentAlert.threshold}%）
                </span>
              </div>
              <Progress
                percent={Math.min(100, Math.round((currentAlert.value / currentAlert.threshold) * 100))}
                strokeColor={currentAlert.value > currentAlert.threshold ? '#ff4d4f' : '#52c41a'}
                size="small"
                style={{ marginTop: 8 }}
              />
            </Card>
            <div style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 8, fontWeight: 500 }}>处置备注：</div>
              <TextArea rows={3} value={handleNote} onChange={e => setHandleNote(e.target.value)}
                placeholder="请输入处置措施或备注信息..." />
            </div>
            <Row gutter={8}>
              <Col span={8}>
                <Button type="primary" block onClick={() => submitHandle('processing')}>
                  <ClockCircleOutlined /> 开始处理
                </Button>
              </Col>
              <Col span={8}>
                <Button type="primary" block style={{ background: '#52c41a', borderColor: '#52c41a' }}
                  onClick={() => submitHandle('resolved')}>
                  <CheckCircleOutlined /> 标记解决
                </Button>
              </Col>
              <Col span={8}>
                <Button block onClick={() => submitHandle('ignored')}>
                  忽略
                </Button>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AlertCenter;
