import React, { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Row, Col, Button, Tag, Table, Modal, Form, Input, InputNumber, Select, message, Space, Popconfirm, Statistic, Progress, Tabs, Descriptions } from 'antd';
import {
  FileTextOutlined, PlusOutlined, EditOutlined, DeleteOutlined,
  EyeOutlined, BarChartOutlined, TrophyOutlined, RiseOutlined,
  FallOutlined, RadarChartOutlined,
} from '@ant-design/icons';

const { TextArea } = Input;

interface CollegeScore {
  /** 课堂数据行为评分 */
  behaviorScore: number;
  /** 课堂语音分析评分 */
  voiceScore: number;
  /** 学生评课反馈 */
  studentEval: number;
  /** 同行教师评课 */
  peerEval: number;
  /** 教学督导打分 */
  supervisorScore: number;
  /** 教学信息质量评价 */
  infoQuality: number;
  /** 导师专项评价 */
  mentorScore: number;
}

interface CollegeData {
  id: string;
  name: string;
  scores: CollegeScore;
  summary: string;
}

const dimLabels: { key: keyof CollegeScore; label: string; color: string }[] = [
  { key: 'behaviorScore', label: '课堂数据行为评分', color: '#3f7054' },
  { key: 'voiceScore', label: '课堂语音分析评分', color: '#1890ff' },
  { key: 'studentEval', label: '学生评课反馈', color: '#722ed1' },
  { key: 'peerEval', label: '同行教师评课', color: '#52c41a' },
  { key: 'supervisorScore', label: '教学督导打分', color: '#fa8c16' },
  { key: 'infoQuality', label: '教学信息质量评价', color: '#13c2c2' },
  { key: 'mentorScore', label: '导师专项评价', color: '#eb2f96' },
];

const BriefGenerate: React.FC = () => {
  const [colleges, setColleges] = useState<CollegeData[]>([
    {
      id: '1', name: '计算机与人工智能学院',
      scores: { behaviorScore: 88, voiceScore: 86, studentEval: 90, peerEval: 85, supervisorScore: 92, infoQuality: 87, mentorScore: 84 },
      summary: '学院整体教学质量优秀，师生互动活跃，AI模型识别正面行为率高，督导评价一致认可。',
    },
    {
      id: '2', name: '商学院',
      scores: { behaviorScore: 82, voiceScore: 84, studentEval: 86, peerEval: 80, supervisorScore: 85, infoQuality: 82, mentorScore: 78 },
      summary: '教学质量良好，学生满意度较高，课堂语音分析显示教师表达清晰，建议加强同行听课交流。',
    },
    {
      id: '3', name: '教育学院',
      scores: { behaviorScore: 85, voiceScore: 90, studentEval: 88, peerEval: 86, supervisorScore: 88, infoQuality: 84, mentorScore: 86 },
      summary: '语音分析评分突出，教师语言表达能力优秀。课堂互动设计有特色，学生参与积极。',
    },
    {
      id: '4', name: '数学与统计学院',
      scores: { behaviorScore: 78, voiceScore: 76, studentEval: 80, peerEval: 75, supervisorScore: 82, infoQuality: 79, mentorScore: 72 },
      summary: '整体评分中等偏下，课堂行为检测显示学生低头率偏高，建议增加互动环节，提升课堂趣味性。',
    },
    {
      id: '5', name: '外国语学院',
      scores: { behaviorScore: 86, voiceScore: 92, studentEval: 84, peerEval: 82, supervisorScore: 86, infoQuality: 85, mentorScore: 80 },
      summary: '语音分析评分全校最高，外语课堂教学互动频繁，学生口语练习参与度高。',
    },
    {
      id: '6', name: '信息工程学院',
      scores: { behaviorScore: 90, voiceScore: 82, studentEval: 87, peerEval: 88, supervisorScore: 90, infoQuality: 86, mentorScore: 85 },
      summary: '课堂行为评分最高，学生动手实践能力强，注重项目驱动教学，教学督导评价优秀。',
    },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editingCollege, setEditingCollege] = useState<CollegeData | null>(null);
  const [selectedCollege, setSelectedCollege] = useState<CollegeData | null>(null);
  const [form] = Form.useForm();

  // 计算各学院平均分
  const getAvg = (c: CollegeData) => {
    const scores = Object.values(c.scores);
    return +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
  };

  // 按平均分排名
  const rankedColleges = useMemo(() => {
    return [...colleges].sort((a, b) => getAvg(b) - getAvg(a)).map((c, i) => ({ ...c, rank: i + 1 }));
  }, [colleges]);

  const getLevel = (s: number) => {
    if (s >= 90) return { text: '优秀', color: '#52c41a' };
    if (s >= 80) return { text: '良好', color: '#3f7054' };
    if (s >= 70) return { text: '一般', color: '#faad14' };
    return { text: '需改进', color: '#ff4d4f' };
  };

  const columns = [
    {
      title: '排名', key: 'rank', width: 60, sorter: (a: CollegeData, b: CollegeData) => getAvg(b) - getAvg(a),
      defaultSortOrder: 'ascend' as const,
      render: (_: any, record: CollegeData & { rank?: number }) => {
        const rank = record.rank || 0;
        const colors = ['#faad14', '#8c8c8c', '#cd7f32'];
        return <span style={{ fontWeight: 700, color: rank <= 3 ? colors[rank - 1] : '#999', fontSize: 14 }}>{rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}</span>;
      },
    },
    { title: '学院', dataIndex: 'name', key: 'name', width: 180 },
    {
      title: '平均分', key: 'avg', width: 90,
      render: (_: any, r: CollegeData) => {
        const avg = getAvg(r);
        return <Tag color={avg >= 85 ? 'green' : avg >= 80 ? 'blue' : 'orange'} style={{ fontWeight: 700 }}>{avg}分</Tag>;
      },
    },
    {
      title: '等级', key: 'level', width: 80,
      render: (_: any, r: CollegeData) => {
        const l = getLevel(getAvg(r));
        return <Tag color={l.color}>{l.text}</Tag>;
      },
    },
    ...dimLabels.map(d => ({
      title: d.label, dataIndex: ['scores', d.key] as string[], key: d.key, width: 80,
      render: (v: number) => <span style={{ color: d.color, fontWeight: 600 }}>{v}</span>,
    })),
    {
      title: '操作', key: 'action', width: 160,
      render: (_: any, record: CollegeData) => (
        <Space>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedCollege(record); setDetailVisible(true); }}>详情</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditingCollege(record); form.setFieldsValue({ name: record.name, ...record.scores, summary: record.summary }); setModalVisible(true); }}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => { setColleges(colleges.filter(c => c.id !== record.id)); message.success('已删除'); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleSubmit = () => {
    form.validateFields().then((values: any) => {
      const { name, summary, ...scores } = values;
      const collegeData: CollegeData = { id: editingCollege?.id || String(Date.now()), name, scores, summary: summary || '' };
      if (editingCollege) {
        setColleges(colleges.map(c => c.id === editingCollege.id ? collegeData : c));
        message.success('更新成功');
      } else {
        setColleges([...colleges, collegeData]);
        message.success('添加成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingCollege(null);
    });
  };

  // 7维度对比柱状图
  const barOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: dimLabels.map(d => d.label), top: 0, textStyle: { fontSize: 9 } },
    grid: { left: 100, right: 20, top: 40, bottom: 10 },
    xAxis: { type: 'value', max: 100 },
    yAxis: { type: 'category', data: colleges.map(c => c.name), axisLabel: { fontSize: 10 } },
    series: dimLabels.map(d => ({
      name: d.label,
      type: 'bar',
      data: colleges.map(c => c.scores[d.key]),
      barWidth: 10,
      itemStyle: { color: d.color, borderRadius: [0, 2, 2, 0] },
    })),
  };

  // 雷达图
  const radarOption = {
    tooltip: {},
    legend: { data: colleges.slice(0, 4).map(c => c.name), top: 0, textStyle: { fontSize: 9 } },
    radar: {
      indicator: dimLabels.map(d => ({ name: d.label, max: 100 })),
      radius: '60%',
    },
    series: [{
      type: 'radar',
      data: colleges.slice(0, 4).map((c, i) => ({
        value: dimLabels.map(d => c.scores[d.key]),
        name: c.name,
        areaStyle: { color: ['rgba(63,112,84,0.12)', 'rgba(82,196,26,0.12)', 'rgba(250,173,20,0.12)', 'rgba(114,46,209,0.12)'][i] },
        lineStyle: { color: ['#3f7054', '#52c41a', '#faad14', '#722ed1'][i], width: 2 },
        itemStyle: { color: ['#3f7054', '#52c41a', '#faad14', '#722ed1'][i] },
      })),
    }],
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>
        <FileTextOutlined style={{ marginRight: 8, color: '#3f7054' }} />教学督导简报生成
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 8 }}>按学院维度 · 七源数据融合分析</span>
      </h2>

      {colleges.length > 0 && (
        <Tabs defaultActiveKey="list" items={[
          {
            key: 'list',
            label: <><FileTextOutlined /> 学院列表</>,
            children: (
              <>
                <Row gutter={12} style={{ marginBottom: 16 }}>
                  {[
                    { title: '学院总数', value: colleges.length, suffix: '个', color: '#3f7054', bg: '#f2f7f3' },
                    { title: '全校平均分', value: +(colleges.reduce((s, c) => s + getAvg(c), 0) / colleges.length).toFixed(1), suffix: '分', color: '#1890ff', bg: '#e6f7ff' },
                    { title: '优秀学院(≥85)', value: colleges.filter(c => getAvg(c) >= 85).length, suffix: '个', color: '#52c41a', bg: '#f6ffed' },
                    { title: '需关注(<80)', value: colleges.filter(c => getAvg(c) < 80).length, suffix: '个', color: '#ff4d4f', bg: '#fff1f0' },
                  ].map((item, i) => (
                    <Col span={6} key={i}>
                      <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: item.bg }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Statistic title={item.title} value={item.value} suffix={item.suffix} valueStyle={{ color: item.color, fontSize: 24 }} />
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>

                <Card size="small" style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 500 }}>面向全校的教学督导简报（学院维度）</span>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingCollege(null); form.resetFields(); setModalVisible(true); }}>添加学院</Button>
                  </div>
                </Card>

                <Card size="small" bodyStyle={{ padding: 0 }}>
                  <Table
                    dataSource={rankedColleges}
                    columns={columns}
                    rowKey="id"
                    size="small"
                    scroll={{ x: 1200 }}
                    pagination={{ pageSize: 10, showTotal: total => `共 ${total} 个学院` }}
                  />
                </Card>
              </>
            ),
          },
          {
            key: 'chart',
            label: <><BarChartOutlined /> 全校对比</>,
            children: (
              <Row gutter={16}>
                <Col span={14}>
                  <Card title={<><BarChartOutlined /> 各学院七维度对比</>} size="small" style={{ marginBottom: 16 }}>
                    <ReactECharts option={barOption} style={{ height: 400 }} />
                  </Card>
                </Col>
                <Col span={10}>
                  <Card title={<><RadarChartOutlined /> 学院能力雷达图(TOP4)</>} size="small" style={{ marginBottom: 16 }}>
                    <ReactECharts option={radarOption} style={{ height: 400 }} />
                  </Card>
                </Col>
              </Row>
            ),
          },
          {
            key: 'ranking',
            label: <><TrophyOutlined /> 全校排名</>,
            children: (
              <Card title={<><TrophyOutlined /> 全校学院综合排名</>} size="small">
                {rankedColleges.map((c, idx) => {
                  const avg = getAvg(c);
                  const level = getLevel(avg);
                  return (
                    <div key={c.id} style={{
                      display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12,
                      padding: '12px 16px', borderRadius: 8,
                      background: idx < 3 ? `linear-gradient(90deg, ${idx === 0 ? '#fff7e6' : idx === 1 ? '#f5f5f5' : '#fff0e6'}, #fff)` : '#fff',
                      border: `1px solid ${idx < 3 ? '#faad14' : '#f0f0f0'}`,
                    }}>
                      <div style={{ fontSize: 24, fontWeight: 700, width: 50, textAlign: 'center', color: idx < 3 ? '#faad14' : '#ccc' }}>
                        {idx < 3 ? ['🥇', '🥈', '🥉'][idx] : idx + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: '#999' }}>{c.summary}</div>
                      </div>
                      <div style={{ width: 200 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                          <span style={{ fontSize: 12, color: '#666' }}>综合评分</span>
                          <Tag color={level.color}>{level.text}</Tag>
                        </div>
                        <Progress percent={avg} size="small" strokeColor={avg >= 85 ? '#52c41a' : avg >= 80 ? '#3f7054' : '#faad14'} format={p => `${p}分`} />
                      </div>
                      <div style={{ textAlign: 'center', minWidth: 80 }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: level.color, lineHeight: 1 }}>{avg}</div>
                        <div style={{ fontSize: 10, color: '#999' }}>平均分</div>
                      </div>
                      <Space>
                        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => { setSelectedCollege(c); setDetailVisible(true); }}>详情</Button>
                      </Space>
                    </div>
                  );
                })}
              </Card>
            ),
          },
        ]} />
      )}

      <Modal title={editingCollege ? '编辑学院数据' : '添加学院'} open={modalVisible} onOk={handleSubmit} onCancel={() => { setModalVisible(false); form.resetFields(); setEditingCollege(null); }} width={640} okText="确认" cancelText="取消">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="学院名称" rules={[{ required: true, message: '请输入学院名称' }]}>
            <Input placeholder="如：计算机与人工智能学院" />
          </Form.Item>
          <Row gutter={16}>
            {dimLabels.map(d => (
              <Col span={12} key={d.key}>
                <Form.Item name={d.key} label={d.label} rules={[{ required: true, message: '请输入评分' }]}>
                  <InputNumber min={0} max={100} style={{ width: '100%' }} placeholder="0-100" />
                </Form.Item>
              </Col>
            ))}
          </Row>
          <Form.Item name="summary" label="综合评语">
            <TextArea rows={3} placeholder="学院教学情况的综合评语..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal title={selectedCollege ? `${selectedCollege.name} - 督导简报详情` : ''} open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={760}>
        {selectedCollege && (
          <div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="学院名称">{selectedCollege.name}</Descriptions.Item>
              <Descriptions.Item label="综合评分">
                <Tag color={getLevel(getAvg(selectedCollege)).color} style={{ fontSize: 14, fontWeight: 700 }}>{getAvg(selectedCollege)}分</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="全校排名">
                <span style={{ fontWeight: 700, fontSize: 18, color: '#faad14' }}>第{rankedColleges.findIndex(c => c.id === selectedCollege.id) + 1}名</span>
              </Descriptions.Item>
              <Descriptions.Item label="评级">
                <Tag color={getLevel(getAvg(selectedCollege)).color}>{getLevel(getAvg(selectedCollege)).text}</Tag>
              </Descriptions.Item>
            </Descriptions>

            <Card title="七维度评分详情" size="small" style={{ marginBottom: 16 }}>
              {dimLabels.map(d => {
                const score = selectedCollege.scores[d.key];
                return (
                  <div key={d.key} style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 140, fontSize: 13, fontWeight: 500 }}>{d.label}</span>
                    <div style={{ flex: 1, height: 8, background: '#f0f0f0', borderRadius: 4 }}>
                      <div style={{ width: `${score}%`, height: '100%', background: d.color, borderRadius: 4, transition: 'width 0.8s ease' }} />
                    </div>
                    <span style={{ width: 40, fontWeight: 700, color: d.color }}>{score}分</span>
                    <Tag color={score >= 90 ? 'green' : score >= 80 ? 'blue' : 'orange'}>{score >= 90 ? '优秀' : score >= 80 ? '良好' : '一般'}</Tag>
                  </div>
                );
              })}
            </Card>

            <Card title="综合评语" size="small" style={{ background: '#f2f7f3', borderLeft: '3px solid #3f7054' }}>
              <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>{selectedCollege.summary || '暂无评语'}</div>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BriefGenerate;
