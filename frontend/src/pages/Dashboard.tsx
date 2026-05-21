import React from 'react';
import { Row, Col, Card, Statistic, Progress, Tag } from 'antd';
import {
  TeamOutlined,
  VideoCameraOutlined,
  RiseOutlined,
  AlertOutlined,
  BarChartOutlined,
  FireOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';

const Dashboard: React.FC = () => {
  const classrooms = [
    { id: 1, name: 'A101', attention: 92, status: '上课中' },
    { id: 2, name: 'A201', attention: 87, status: '上课中' },
    { id: 3, name: 'B301', attention: 78, status: '上课中' },
    { id: 4, name: 'B401', attention: 95, status: '上课中' },
    { id: 5, name: 'C501', attention: 83, status: '上课中' },
    { id: 6, name: 'C601', attention: 0, status: '空闲' },
  ];

  const behaviorPieOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c}次 ({d}%)' },
    legend: { bottom: 0, left: 'center', textStyle: { fontSize: 11 } },
    series: [{
      name: '行为类型',
      type: 'pie',
      radius: ['40%', '68%'],
      center: ['50%', '45%'],
      label: { formatter: '{b}\n{d}%', fontSize: 11 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } },
      data: [
        { value: 680, name: '学生正面行为', itemStyle: { color: '#52c41a' } },
        { value: 120, name: '学生负面行为', itemStyle: { color: '#ff4d4f' } },
        { value: 530, name: '教师行为', itemStyle: { color: '#3f7054' } },
        { value: 210, name: '场景物体', itemStyle: { color: '#722ed1' } },
      ],
    }],
  };

  const trendLineOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['正面行为率', '负面行为率', '互动率', '参与度'], top: 0 },
    grid: { left: 40, right: 15, top: 35, bottom: 25 },
    xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], boundaryGap: false },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: [
      { name: '正面行为率', type: 'line', data: [72, 75, 68, 78, 82, 65, 70], smooth: true, lineStyle: { width: 2 }, itemStyle: { color: '#52c41a' }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(82,196,26,0.2)' }, { offset: 1, color: 'rgba(82,196,26,0.02)' }] } } },
      { name: '负面行为率', type: 'line', data: [15, 12, 18, 10, 8, 20, 16], smooth: true, lineStyle: { width: 2, type: 'dashed' }, itemStyle: { color: '#ff4d4f' } },
      { name: '互动率', type: 'line', data: [35, 40, 32, 45, 42, 28, 38], smooth: true, lineStyle: { width: 2 }, itemStyle: { color: '#3f7054' } },
      { name: '参与度', type: 'line', data: [68, 72, 65, 75, 78, 60, 70], smooth: true, lineStyle: { width: 2 }, itemStyle: { color: '#722ed1' } },
    ],
  };

  return (
    <div>
      <h2 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <DashboardOutlined style={{ color: '#3f7054' }} /> 数据看板
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 4 }}>核心教学指标概览与趋势分析</span>
      </h2>
      
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          { title: '在线教室', value: 12, suffix: '/ 15', icon: <VideoCameraOutlined />, color: '#52c41a', bg: '#f6ffed' },
          { title: '监测学生', value: 450, suffix: '人', icon: <TeamOutlined />, color: '#3f7054', bg: '#f2f7f3' },
          { title: '今日检测', value: 1256, suffix: '次', icon: <RiseOutlined />, color: '#722ed1', bg: '#f9f0ff' },
          { title: '异常行为', value: 23, suffix: '次', icon: <AlertOutlined />, color: '#ff4d4f', bg: '#fff1f0' },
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
        <Col span={8}>
          <Card title={<><FireOutlined style={{ color: '#faad14' }} /> 整体专注度</>} size="small">
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <ReactECharts
                option={{
                  series: [{
                    type: 'gauge',
                    radius: '85%',
                    startAngle: 200,
                    endAngle: -20,
                    min: 0,
                    max: 100,
                    axisLine: { lineStyle: { width: 18, color: [[0.6, '#ff4d4f'], [0.8, '#faad14'], [1, '#52c41a']] } },
                    pointer: { itemStyle: { color: 'auto' }, width: 4, length: '60%' },
                    axisTick: { show: false },
                    splitLine: { show: false },
                    axisLabel: { show: false },
                    title: { offsetCenter: [0, '75%'], fontSize: 12, color: '#999' },
                    detail: { valueAnimation: true, formatter: '{value}%', fontSize: 26, fontWeight: 700, offsetCenter: [0, '40%'], color: '#52c41a' },
                    data: [{ value: 85.6, name: '较昨日 ↑2.3%' }],
                  }],
                }}
                style={{ height: 200 }}
              />
            </div>
          </Card>
        </Col>
        <Col span={16}>
          <Card title={<><BarChartOutlined /> 教室实时状态</>} size="small">
            <Row gutter={8}>
              {classrooms.map(room => (
                <Col span={4} key={room.id}>
                  <div style={{
                    textAlign: 'center', padding: '10px 6px', borderRadius: 6,
                    background: room.status === '空闲' ? '#fafafa' : (room.attention >= 90 ? '#f6ffed' : room.attention >= 80 ? '#f2f7f3' : '#fffbe6'),
                    borderLeft: `3px solid ${room.status === '空闲' ? '#d9d9d9' : (room.attention >= 90 ? '#52c41a' : room.attention >= 80 ? '#3f7054' : '#faad14')}`,
                  }}>
                    <div style={{ fontWeight: 600, marginBottom: 4, fontSize: 13 }}>{room.name}</div>
                    <Tag color={room.status === '空闲' ? 'default' : 'green'} style={{ fontSize: 10, marginBottom: 4 }}>{room.status}</Tag>
                    {room.status !== '空闲' && (
                      <Progress
                        percent={room.attention}
                        size="small"
                        strokeColor={room.attention >= 90 ? '#52c41a' : room.attention >= 80 ? '#3f7054' : '#faad14'}
                        format={p => <span style={{ fontSize: 11 }}>{p}%</span>}
                      />
                    )}
                  </div>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={10}>
          <Card title={<><BarChartOutlined /> 行为分布</>} size="small">
            <ReactECharts option={behaviorPieOption} style={{ height: 320 }} />
          </Card>
        </Col>
        <Col span={14}>
          <Card title={<><RiseOutlined /> 近7日行为趋势</>} size="small">
            <ReactECharts option={trendLineOption} style={{ height: 320 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
