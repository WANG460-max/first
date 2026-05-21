import React from 'react';
import ReactECharts from 'echarts-for-react';
import { Row, Col, Card, Progress, Statistic, Tag, Empty } from 'antd';
import {
  SmileOutlined,
  MehOutlined,
  FrownOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';

interface EmotionDashboardProps {
  emotion?: {
    primary: string;
    percentages: Record<string, number>;
    curve?: { time: number; emotion: string; intensity: number }[];
  };
  ideological?: {
    score: number;
    keywords: { word: string; count: number }[];
    suggestions: string[];
  };
  compact?: boolean; // 紧凑模式用于教师详情抽屉
}

const emotionColors: Record<string, string> = {
  joyful: '#52c41a',
  serious: '#3f7054',
  neutral: '#8c8c8c',
  sad: '#faad14',
  angry: '#ff4d4f',
};

const emotionNames: Record<string, string> = {
  joyful: '喜悦',
  serious: '严肃',
  neutral: '中性',
  sad: '悲伤',
  angry: '愤怒',
};

const emotionIcons: Record<string, React.ReactNode> = {
  joyful: <SmileOutlined style={{ color: '#52c41a', fontSize: 20 }} />,
  serious: <ThunderboltOutlined style={{ color: '#3f7054', fontSize: 20 }} />,
  neutral: <MehOutlined style={{ color: '#8c8c8c', fontSize: 20 }} />,
  sad: <FrownOutlined style={{ color: '#faad14', fontSize: 20 }} />,
  angry: <FrownOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />,
};

const EmotionDashboard: React.FC<EmotionDashboardProps> = ({ emotion, ideological, compact = false }) => {
  if (!emotion) {
    return <Empty description="暂无语音情感数据" />;
  }

  const gaugeOption = {
    series: [{
      type: 'gauge',
      radius: '85%',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: 100,
      axisLine: {
        lineStyle: {
          width: compact ? 12 : 16,
          color: [
            [0.3, '#ff4d4f'],
            [0.6, '#faad14'],
            [0.8, '#3f7054'],
            [1, '#52c41a'],
          ],
        },
      },
      pointer: { itemStyle: { color: 'auto' }, width: compact ? 3 : 4 },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      title: {
        offsetCenter: [0, compact ? '72%' : '75%'],
        fontSize: compact ? 11 : 13,
        color: '#999',
      },
      detail: {
        valueAnimation: true,
        formatter: (v: number) => `${v}%`,
        fontSize: compact ? 18 : 22,
        fontWeight: 700,
        offsetCenter: [0, compact ? '38%' : '40%'],
        color: '#52c41a',
      },
      data: [{ value: Math.max(...Object.values(emotion.percentages)), name: '主导情感强度' }],
    }],
  };

  const barOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: compact ? 60 : 70, right: 20, top: 10, bottom: 10 },
    xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%', fontSize: 10 } },
    yAxis: {
      type: 'category',
      data: Object.keys(emotion.percentages).map(k => emotionNames[k] || k),
      axisLabel: { fontSize: 10 },
    },
    series: [{
      type: 'bar',
      data: Object.entries(emotion.percentages).map(([k, v]) => ({
        value: v,
        itemStyle: {
          color: emotionColors[k] || '#3f7054',
          borderRadius: [0, 4, 4, 0],
        },
      })),
      barWidth: compact ? 14 : 18,
      label: { show: true, position: 'right', formatter: '{c}%', fontSize: 10 },
    }],
  };

  const curveOption = emotion.curve ? {
    tooltip: { trigger: 'axis' },
    grid: { left: 45, right: 15, top: 10, bottom: 25 },
    xAxis: {
      type: 'category',
      data: emotion.curve.map(p => `${Math.floor(p.time / 60)}'${String(p.time % 60).padStart(2, '0')}"`),
      axisLabel: { fontSize: 9, interval: 'auto', rotate: 30 },
    },
    yAxis: { type: 'value', min: 0, max: 1, axisLabel: { fontSize: 10 } },
    series: [{
      type: 'line',
      data: emotion.curve.map(p => p.intensity),
      smooth: true,
      lineStyle: { color: '#3f7054', width: 2 },
      itemStyle: { color: '#3f7054' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(63,112,84,0.3)' },
            { offset: 1, color: 'rgba(63,112,84,0.02)' },
          ],
        },
      },
      markLine: {
        silent: true,
        data: [{ yAxis: 0.5, label: { formatter: '中性', fontSize: 9 }, lineStyle: { color: '#d9d9d9', type: 'dashed' } }],
      },
    }],
  } : null;

  const primaryEmotion = emotion.primary;
  const primaryPercent = emotion.percentages[primaryEmotion] || 0;

  return (
    <div>
      <Row gutter={compact ? 8 : 16}>
        <Col span={compact ? 24 : 12}>
          <Card size="small" title="情感仪表">
            <div style={{ textAlign: 'center' }}>
              <ReactECharts option={gaugeOption} style={{ height: compact ? 160 : 200 }} />
              <div style={{ marginTop: -10 }}>
                <Tag color={emotionColors[primaryEmotion]} style={{ fontSize: 13, padding: '2px 12px' }}>
                  {emotionIcons[primaryEmotion]} 主导情感：{emotionNames[primaryEmotion]}（{primaryPercent}%）
                </Tag>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={compact ? 24 : 12}>
          <Card size="small" title="情感占比">
            <ReactECharts option={barOption} style={{ height: compact ? 160 : 200 }} />
          </Card>
        </Col>
      </Row>

      {curveOption && !compact && (
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Card size="small" title="情感时间曲线">
              <ReactECharts option={curveOption} style={{ height: 220 }} />
            </Card>
          </Col>
        </Row>
      )}

      {ideological && (
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={compact ? 24 : 12}>
            <Card size="small" title="思政融入评分">
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <Progress
                  type="dashboard"
                  percent={ideological.score}
                  strokeColor={{
                    '0%': '#3f7054',
                    '100%': '#52c41a',
                  }}
                  format={percent => `${percent}分`}
                  size={compact ? 140 : 180}
                />
                <div style={{ marginTop: 8 }}>
                  {ideological.keywords.map(kw => (
                    <Tag key={kw.word} color="blue" style={{ margin: '2px 4px' }}>
                      {kw.word}（{kw.count}次）
                    </Tag>
                  ))}
                </div>
              </div>
            </Card>
          </Col>
          <Col span={compact ? 24 : 12}>
            <Card size="small" title="改进建议">
              {ideological.suggestions.length > 0 ? (
                ideological.suggestions.map((s, i) => (
                  <div key={i} style={{
                    background: '#f2f7f3',
                    padding: '8px 12px',
                    borderRadius: 6,
                    marginBottom: 8,
                    borderLeft: '3px solid #3f7054',
                    fontSize: 12,
                    color: '#666',
                  }}>
                    <ThunderboltOutlined style={{ color: '#3f7054', marginRight: 6 }} />
                    {s}
                  </div>
                ))
              ) : (
                <Empty description="暂无建议" />
              )}
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default EmotionDashboard;
