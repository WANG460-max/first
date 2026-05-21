import React from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Row, Col, Progress, Tag, Statistic } from 'antd';
import {
  EyeOutlined, MessageOutlined, TeamOutlined, SafetyCertificateOutlined,
  SolutionOutlined, AudioOutlined, UserOutlined, RiseOutlined, FallOutlined,
} from '@ant-design/icons';

export interface SevenSourceData {
  /** 1. 课堂实时监控视频(行为识别) */
  behaviorRecognition: { score: number; positiveRate: number; negativeRate: number; detail: string };
  /** 2. 学生即时反馈(小程序) */
  studentFeedback: { score: number; satisfaction: number; comments: number; detail: string };
  /** 3. 同行听评课(双盲评审) */
  peerReview: { score: number; reviewers: number; dimensions: Record<string, number>; detail: string };
  /** 4. 督导专家反馈(权威诊断) */
  expertFeedback: { score: number; level: string; highlights: string[]; detail: string };
  /** 5. 教学信息员反馈(日常观察) */
  infoReporter: { score: number; frequency: string; keyFindings: string[]; detail: string };
  /** 6. 课堂语音检测 */
  voiceDetection: { score: number; emotion: string; ideologicalRate: number; detail: string };
  /** 7. 新教师导师评价(定向指导) */
  mentorEvaluation: { score: number; mentor: string; progress: string; detail: string };
}

interface Props {
  data: SevenSourceData;
  title?: string;
  compact?: boolean;
}

const sourceLabelMap: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  behaviorRecognition: { label: '课堂实时监控', icon: <EyeOutlined />, color: '#3f7054' },
  studentFeedback: { label: '学生即时反馈', icon: <MessageOutlined />, color: '#1890ff' },
  peerReview: { label: '同行听评课', icon: <TeamOutlined />, color: '#722ed1' },
  expertFeedback: { label: '督导专家反馈', icon: <SafetyCertificateOutlined />, color: '#fa8c16' },
  infoReporter: { label: '教学信息员反馈', icon: <SolutionOutlined />, color: '#52c41a' },
  voiceDetection: { label: '课堂语音检测', icon: <AudioOutlined />, color: '#eb2f96' },
  mentorEvaluation: { label: '新教师导师评价', icon: <UserOutlined />, color: '#13c2c2' },
};

const SevenSourceAnalysis: React.FC<Props> = ({ data, title = '七源数据分析', compact = false }) => {
  const keys = Object.keys(data) as (keyof SevenSourceData)[];
  const scores = keys.map(k => data[k].score);
  const avgScore = +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);

  const getLevel = (s: number) => {
    if (s >= 90) return { text: '优秀', color: '#52c41a' };
    if (s >= 80) return { text: '良好', color: '#3f7054' };
    if (s >= 70) return { text: '一般', color: '#faad14' };
    return { text: '需改进', color: '#ff4d4f' };
  };

  const radarOption = {
    tooltip: {},
    legend: { data: ['综合评分'], top: 0 },
    radar: {
      indicator: keys.map(k => ({
        name: sourceLabelMap[k].label,
        max: 100,
      })),
      radius: '60%',
    },
    series: [{
      type: 'radar',
      data: [{
        value: scores,
        name: '综合评分',
        areaStyle: { color: 'rgba(63,112,84,0.2)' },
        lineStyle: { color: '#3f7054', width: 2 },
        itemStyle: { color: '#3f7054' },
      }],
    }],
  };

  const barOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 40, right: 20, top: 10, bottom: 80 },
    xAxis: {
      type: 'category',
      data: keys.map(k => sourceLabelMap[k].label),
      axisLabel: { rotate: 30, fontSize: 10, interval: 0 },
    },
    yAxis: { type: 'value', max: 100 },
    series: [{
      type: 'bar',
      data: scores.map((v, i) => ({
        value: v,
        itemStyle: { color: keys.map(k => sourceLabelMap[k].color)[i], borderRadius: [4, 4, 0, 0] },
      })),
      barWidth: 24,
    }],
  };

  const scoreCards = keys.map(k => ({
    key: k,
    score: data[k].score,
    ...sourceLabelMap[k],
  }));

  return (
    <div>
      <h3 style={{ marginBottom: 16, color: '#1a3628' }}>{title}</h3>

      {/* 综合评分 */}
      <Row gutter={12} style={{ marginBottom: 16 }}>
        <Col span={compact ? 24 : 6}>
          <Card size="small" style={{ background: '#f2f7f3', borderLeft: '3px solid #3f7054', textAlign: 'center' }}>
            <Statistic title="七源综合评分" value={avgScore} suffix="分" valueStyle={{ color: '#3f7054', fontSize: 28 }} />
            <Tag color={getLevel(avgScore).color} style={{ marginTop: 4 }}>{getLevel(avgScore).text}</Tag>
          </Card>
        </Col>
        {scoreCards.slice(0, compact ? 6 : 7).map(item => (
          <Col span={compact ? 4 : 3} key={item.key}>
            <Card size="small" style={{ textAlign: 'center', borderLeft: `2px solid ${item.color}` }}>
              <div style={{ fontSize: 11, color: '#999', marginBottom: 4 }}>{item.icon} {item.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: item.color }}>{item.score}</div>
              <Progress percent={item.score} size="small" showInfo={false} strokeColor={item.color} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 雷达图 + 柱状图 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={compact ? 24 : 12}>
          <Card size="small" title="七源能力雷达图">
            <ReactECharts option={radarOption} style={{ height: compact ? 240 : 280 }} />
          </Card>
        </Col>
        <Col span={compact ? 24 : 12}>
          <Card size="small" title="七源得分对比">
            <ReactECharts option={barOption} style={{ height: compact ? 240 : 280 }} />
          </Card>
        </Col>
      </Row>

      {/* 各数据源详情 */}
      <Row gutter={[12, 12]}>
        {keys.map(k => {
          const item = data[k];
          const meta = sourceLabelMap[k];
          return (
            <Col span={compact ? 12 : 8} key={k}>
              <Card
                size="small"
                title={<span>{meta.icon} <span style={{ marginLeft: 4 }}>{meta.label}</span></span>}
                extra={<Tag color={getLevel(item.score).color}>{item.score}分</Tag>}
                style={{ borderLeft: `3px solid ${meta.color}` }}
              >
                <div style={{ fontSize: 12, color: '#666', lineHeight: 1.8 }}>
                  {'detail' in item ? (item as any).detail : ''}
                  {'satisfaction' in item && <div>满意度：{item.satisfaction}% | 反馈数：{item.comments}</div>}
                  {'reviewers' in item && <div>评审人数：{item.reviewers}人</div>}
                  {'level' in item && <div>专家评级：{item.level}</div>}
                  {'highlights' in item && (item as any).highlights?.length > 0 && (
                    <div>亮点：{(item as any).highlights.join('；')}</div>
                  )}
                  {'frequency' in item && <div>反馈频率：{item.frequency}</div>}
                  {'keyFindings' in item && (item as any).keyFindings?.length > 0 && (
                    <div>关键发现：{(item as any).keyFindings.join('；')}</div>
                  )}
                  {'emotion' in item && <div>情感倾向：{item.emotion}</div>}
                  {'ideologicalRate' in item && <div>思政融入率：{item.ideologicalRate}%</div>}
                  {'mentor' in item && <div>导师：{item.mentor}</div>}
                  {'progress' in item && <div>培养进展：{item.progress}</div>}
                  {'positiveRate' in item && (
                    <div>
                      正面行为率：{item.positiveRate}%
                      <RiseOutlined style={{ color: '#52c41a', marginLeft: 4 }} />
                      &nbsp;&nbsp;负面行为率：{item.negativeRate}%
                      <FallOutlined style={{ color: '#ff4d4f', marginLeft: 4 }} />
                    </div>
                  )}
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* 综合建议 */}
      <Card
        size="small"
        style={{ marginTop: 16, background: '#f2f7f3', borderLeft: '3px solid #3f7054' }}
        title="📊 七源综合分析"
      >
        <div style={{ fontSize: 13, color: '#555', lineHeight: 2 }}>
          <p>综合七源数据评估：
            该对象综合得分为 <strong style={{ color: '#3f7054' }}>{avgScore}分</strong>，
            等级为 <Tag color={getLevel(avgScore).color}>{getLevel(avgScore).text}</Tag>。
            {avgScore >= 85 ? '各项指标表现均衡，教学质量优秀。建议持续保持当前水平，可作为示范标杆。' :
             avgScore >= 75 ? '整体表现良好，部分维度有提升空间。建议重点关注得分较低的维度，制定针对性改进计划。' :
             '多项指标低于平均水平，需引起关注。建议从薄弱维度入手，制定系统性的改进方案，并定期追踪改善效果。'}
          </p>
          <p>
            得分最低维度为 <strong>{keys.reduce((a, b) => data[a].score < data[b].score ? a : b)}</strong>（{Math.min(...scores)}分），
            建议优先改进该维度。
            得分最高维度为 <strong>{keys.reduce((a, b) => data[a].score > data[b].score ? a : b)}</strong>（{Math.max(...scores)}分），
            可作为优势方向进一步发挥。
          </p>
        </div>
      </Card>
    </div>
  );
};

export default SevenSourceAnalysis;
