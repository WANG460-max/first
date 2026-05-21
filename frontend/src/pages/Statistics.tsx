import React from 'react';
import { Card, Row, Col, DatePicker, Select, Table, Statistic, Tag, Progress } from 'antd';
import { BarChartOutlined, RiseOutlined, TeamOutlined, EyeOutlined, SearchOutlined, AlertOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const { RangePicker } = DatePicker;

const Statistics: React.FC = () => {
  const tableData = [
    { key: 1, classroom: '101教室', students: 45, attention: 88.5, hand: 32, read: 65, write: 55, sleep: 5, phone: 18 },
    { key: 2, classroom: '201教室', students: 52, attention: 85.2, hand: 45, read: 72, write: 60, sleep: 8, phone: 22 },
    { key: 3, classroom: '301教室', students: 38, attention: 72.8, hand: 28, read: 55, write: 48, sleep: 12, phone: 30 },
    { key: 4, classroom: '401教室', students: 48, attention: 82.1, hand: 38, read: 68, write: 58, sleep: 6, phone: 20 },
    { key: 5, classroom: '501教室', students: 55, attention: 90.3, hand: 42, read: 75, write: 62, sleep: 4, phone: 15 },
  ];

  const totalStudents = tableData.reduce((s, d) => s + d.students, 0);
  const avgAttention = (tableData.reduce((s, d) => s + d.attention, 0) / tableData.length).toFixed(1);
  const totalSleep = tableData.reduce((s, d) => s + d.sleep, 0);

  const barOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['举手', '阅读', '写作', '睡觉', '玩手机'], top: 0 },
    grid: { left: 50, right: 15, top: 35, bottom: 25 },
    xAxis: { type: 'category', data: tableData.map(d => d.classroom) },
    yAxis: { type: 'value' },
    series: [
      { name: '举手', type: 'bar', data: tableData.map(d => d.hand), barWidth: 10, itemStyle: { color: '#52c41a', borderRadius: [3, 3, 0, 0] } },
      { name: '阅读', type: 'bar', data: tableData.map(d => d.read), barWidth: 10, itemStyle: { color: '#3f7054', borderRadius: [3, 3, 0, 0] } },
      { name: '写作', type: 'bar', data: tableData.map(d => d.write), barWidth: 10, itemStyle: { color: '#722ed1', borderRadius: [3, 3, 0, 0] } },
      { name: '睡觉', type: 'bar', data: tableData.map(d => d.sleep), barWidth: 10, itemStyle: { color: '#ff4d4f', borderRadius: [3, 3, 0, 0] } },
      { name: '玩手机', type: 'bar', data: tableData.map(d => d.phone), barWidth: 10, itemStyle: { color: '#fa8c16', borderRadius: [3, 3, 0, 0] } },
    ],
  };

  const lineOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: 45, right: 15, top: 15, bottom: 25 },
    xAxis: { type: 'category', data: ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'], boundaryGap: false },
    yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
    series: [{
      name: '专注度',
      type: 'line',
      data: [88, 92, 85, 78, 72, 80, 85, 82],
      smooth: true,
      lineStyle: { width: 3, color: '#3f7054' },
      itemStyle: { color: '#3f7054' },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(63,112,84,0.3)' }, { offset: 1, color: 'rgba(63,112,84,0.02)' }] } },
      markLine: { data: [{ type: 'average', name: '平均值', lineStyle: { color: '#ff4d4f', type: 'dashed' } }] },
      markPoint: { data: [{ type: 'max', name: '最高' }, { type: 'min', name: '最低' }], symbolSize: 40, label: { fontSize: 10 } },
    }],
  };

  const columns = [
    { title: '教室', dataIndex: 'classroom', key: 'classroom', render: (v: string) => <span style={{ fontWeight: 600 }}>{v}</span> },
    { title: '学生数', dataIndex: 'students', key: 'students', render: (v: number) => <span>{v}人</span> },
    { title: '专注度', dataIndex: 'attention', key: 'attention', sorter: (a: any, b: any) => a.attention - b.attention, render: (v: number) => (
      <Progress percent={v} size="small" format={p => `${p}%`} strokeColor={v >= 85 ? '#52c41a' : v >= 75 ? '#3f7054' : '#faad14'} style={{ width: 120 }} />
    )},
    { title: '举手', dataIndex: 'hand', key: 'hand', render: (v: number) => <Tag color="green">{v}</Tag> },
    { title: '阅读', dataIndex: 'read', key: 'read', render: (v: number) => <Tag color="blue">{v}</Tag> },
    { title: '写作', dataIndex: 'write', key: 'write', render: (v: number) => <Tag color="purple">{v}</Tag> },
    { title: '睡觉', dataIndex: 'sleep', key: 'sleep', render: (v: number) => <Tag color={v >= 10 ? 'red' : 'default'}>{v}</Tag> },
    { title: '玩手机', dataIndex: 'phone', key: 'phone', render: (v: number) => <Tag color={v >= 25 ? 'red' : 'orange'}>{v}</Tag> },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <BarChartOutlined style={{ color: '#3f7054' }} /> 数据统计
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 4 }}>教学行为统计与数据报表</span>
      </h2>

      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '监测教室', value: tableData.length, suffix: '间', icon: <EyeOutlined />, color: '#3f7054', bg: '#f2f7f3' },
          { title: '监测学生', value: totalStudents, suffix: '人', icon: <TeamOutlined />, color: '#52c41a', bg: '#f6ffed' },
          { title: '平均专注度', value: avgAttention, suffix: '%', icon: <RiseOutlined />, color: '#faad14', bg: '#fffbe6' },
          { title: '异常行为(睡觉)', value: totalSleep, suffix: '人次', icon: <AlertOutlined />, color: '#ff4d4f', bg: '#fff1f0' },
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
        <Row gutter={16} align="middle">
          <Col>
            <SearchOutlined style={{ color: '#999', marginRight: 6 }} />
            <span style={{ marginRight: 8, color: '#666' }}>时间范围：</span>
            <RangePicker size="small" />
          </Col>
          <Col>
            <span style={{ marginRight: 8, color: '#666' }}>教室：</span>
            <Select defaultValue="all" size="small" style={{ width: 160 }}
              options={[
                { value: 'all', label: '全部教室' },
                ...tableData.map(d => ({ value: d.classroom, label: d.classroom })),
              ]}
            />
          </Col>
        </Row>
      </Card>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card title={<><BarChartOutlined /> 各教室行为统计</>} size="small">
            <ReactECharts option={barOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card title={<><RiseOutlined /> 专注度趋势</>} size="small">
            <ReactECharts option={lineOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      <Card title={<><BarChartOutlined /> 详细数据</>} size="small">
        <Table columns={columns} dataSource={tableData} pagination={false} size="middle" />
      </Card>
    </div>
  );
};

export default Statistics;
