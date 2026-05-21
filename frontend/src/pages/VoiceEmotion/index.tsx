import React, { useState, useRef, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Card, Row, Col, Button, Progress, Tag, Alert, message, Upload, Tabs,
  Statistic, Badge, Space, Table, Empty, Tooltip, Modal, Spin, List,
} from 'antd';
import {
  AudioOutlined, PlayCircleOutlined,
  PauseCircleOutlined, SmileOutlined, MehOutlined, FrownOutlined,
  ThunderboltOutlined, SafetyCertificateOutlined, AlertOutlined,
  BulbOutlined, RobotOutlined, FileTextOutlined,
  WarningOutlined, CheckCircleOutlined, InboxOutlined, ReloadOutlined,
  DeleteOutlined, RiseOutlined, FileProtectOutlined,
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { analyzeVoice, getImprovement } from '../../services/voiceService';
import type { VoiceAnalysisResult, VoiceImprovementResult } from '../../mock/voiceMock';

const { Dragger } = Upload;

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

const VoiceEmotion: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string>('');
  const [isVideo, setIsVideo] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStep, setProgressStep] = useState('');
  const [result, setResult] = useState<VoiceAnalysisResult | null>(null);
  const [improvement, setImprovement] = useState<VoiceImprovementResult | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const acceptedFormats = '.mp4,.mov,.avi,.mp3,.wav,.m4a';

  const handleFile = useCallback((f: File) => {
    if (f.size > 500 * 1024 * 1024) {
      message.error('文件大小不能超过500MB');
      return;
    }
    setFile(f);
    setResult(null);
    setImprovement(null);
    setProgress(0);
    setAlertVisible(false);

    const url = URL.createObjectURL(f);
    setFileUrl(url);
    setIsVideo(f.type.startsWith('video/'));
  }, []);

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    accept: acceptedFormats,
    showUploadList: false,
    beforeUpload: (f) => {
      handleFile(f);
      return false;
    },
  };

  const startAnalysis = async () => {
    if (!file) return;
    setAnalyzing(true);
    setProgress(0);

    const steps = [
      { pct: 25, label: '语音转文字中...' },
      { pct: 50, label: '情感识别分析中...' },
      { pct: 75, label: '思政元素检测中...' },
      { pct: 100, label: '敏感词扫描中...' },
    ];

    for (const step of steps) {
      setProgressStep(step.label);
      // Simulate progress animation
      const start = progress;
      const target = step.pct;
      const steps_count = 20;
      for (let i = 1; i <= steps_count; i++) {
        await new Promise(r => setTimeout(r, 60));
        setProgress(start + Math.round((target - start) * (i / steps_count)));
      }
    }

      try {
      const analysisResult = await analyzeVoice(file);
      // 确保数据结构完整性
      const normalizedResult = {
        ...analysisResult,
        ideological: {
          ...analysisResult.ideological,
          score: analysisResult.ideological?.score ?? 75,
          keywords: analysisResult.ideological?.keywords ?? [],
          suggestions: analysisResult.ideological?.suggestions ?? [],
        },
        sensitive: {
          ...analysisResult.sensitive,
          violations: analysisResult.sensitive?.violations ?? [],
          warningCount: analysisResult.sensitive?.warningCount ?? (analysisResult.sensitive?.violations?.length ?? 0),
        },
      };
      setResult(normalizedResult);
      if (normalizedResult.sensitive.violations.length > 0) {
        setAlertVisible(true);
      }

      const improvementResult = await getImprovement({
        analysisId: normalizedResult.analysisId,
        emotionData: normalizedResult.emotion,
        ideologicalScore: normalizedResult.ideological.score,
        sensitiveWords: normalizedResult.sensitive.violations,
      });
      setImprovement(improvementResult);
    } catch (err: any) {
      message.error(err?.message || '分析失败，请重试');
    } finally {
      setAnalyzing(false);
      setProgressStep('');
    }
  };

  const resetAll = () => {
    setFile(null);
    setFileUrl('');
    setIsVideo(false);
    setResult(null);
    setImprovement(null);
    setProgress(0);
    setAlertVisible(false);
    if (fileUrl) URL.revokeObjectURL(fileUrl);
  };

  const togglePlay = () => {
    if (isVideo && videoRef.current) {
      if (videoRef.current.paused) { videoRef.current.play(); setPlaying(true); }
      else { videoRef.current.pause(); setPlaying(false); }
    } else if (!isVideo && audioRef.current) {
      if (audioRef.current.paused) { audioRef.current.play(); setPlaying(true); }
      else { audioRef.current.pause(); setPlaying(false); }
    }
  };

  // Emotion curve chart
  const curveOption = result ? {
    tooltip: { trigger: 'axis' },
    legend: { data: ['情感强度'], top: 0, textStyle: { fontSize: 11 } },
    grid: { left: 45, right: 15, top: 30, bottom: 30 },
    xAxis: {
      type: 'category',
      data: result.emotion.curve.map(p => `${Math.floor(p.time / 60)}'${String(p.time % 60).padStart(2, '0')}"`),
      axisLabel: { fontSize: 10, interval: 'auto', rotate: 30 },
    },
    yAxis: { type: 'value', min: 0, max: 1, axisLabel: { fontSize: 10 } },
    series: [{
      name: '情感强度',
      type: 'line',
      data: result.emotion.curve.map(p => p.intensity),
      smooth: true,
      lineStyle: { color: '#3f7054', width: 2 },
      itemStyle: { color: result.emotion.curve.map(p => emotionColors[p.emotion] || '#3f7054') },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(63,112,84,0.25)' },
            { offset: 1, color: 'rgba(63,112,84,0.02)' },
          ],
        },
      },
    }],
  } : null;

  // Word cloud option - using ECharts with wordCloud extension if available, otherwise bar chart
  // 修复：确保keywords数组不为空才渲染图表
  const wordCloudOption = result && result.ideological.keywords && result.ideological.keywords.length > 0 ? {
    tooltip: { trigger: 'item' },
    grid: { left: 80, right: 20, top: 10, bottom: 10 },
    xAxis: { type: 'value', axisLabel: { fontSize: 10 } },
    yAxis: {
      type: 'category',
      data: result.ideological.keywords.map(k => k.word).reverse(),
      axisLabel: { fontSize: 11 },
    },
    series: [{
      type: 'bar',
      data: result.ideological.keywords.map(k => ({
        value: k.count,
        itemStyle: {
          color: k.count >= 3 ? '#3f7054' : k.count >= 2 ? '#52c41a' : '#faad14',
          borderRadius: [0, 4, 4, 0],
        },
      })).reverse(),
      barWidth: 16,
      label: { show: true, position: 'right', formatter: '{c}次', fontSize: 10 },
    }],
  } : null;

  const sensitiveColumns = [
    { title: '敏感词', dataIndex: 'word', width: 110, render: (v: string) => <Tag color="red">{v || '未知'}</Tag> },
    { title: '时间戳', dataIndex: 'timestamp', width: 90, render: (v: string) => v || '--:--' },
    {
      title: '严重程度', dataIndex: 'severity', width: 90,
      render: (v: string) => {
        // 确保severity是有效值
        const validSeverity = ['high', 'medium', 'low'].includes(v) ? v : 'low';
        const colors: Record<string, string> = { high: 'red', medium: 'orange', low: 'blue' };
        const names: Record<string, string> = { high: '高', medium: '中', low: '低' };
        return <Tag color={colors[validSeverity]}>{names[validSeverity]}</Tag>;
      },
    },
    { title: '上下文', dataIndex: 'context', ellipsis: true, render: (v: string) => v || '无上下文信息' },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>
        <AudioOutlined style={{ marginRight: 8, color: '#3f7054' }} />
        语音情感分析
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 8 }}>
          课堂音频/视频上传 · 情感识别 · 思政评估 · 敏感词监测
        </span>
      </h2>

      {/* Alert for violations */}
      {alertVisible && result && (
        <Alert
          type="error"
          showIcon
          icon={<WarningOutlined />}
          message={`课程风险预警：检测到 ${result.sensitive.warningCount} 处敏感词/违禁词`}
          description="该课堂内容可能包含不当言论，已自动计入督导预警系统。请及时复核并采取相应措施。"
          style={{ marginBottom: 16, borderRadius: 8 }}
          closable
          onClose={() => setAlertVisible(false)}
          action={
            <Space>
              <Button size="small" danger icon={<FileProtectOutlined />} onClick={() => message.info('已标记为待复核')}>
                标记复核
              </Button>
              <Button size="small" icon={<ReloadOutlined />} onClick={() => message.info('已通知督导专家')}>
                通知督导
              </Button>
            </Space>
          }
        />
      )}

      {/* Upload area */}
      {!file && (
        <Card style={{ marginBottom: 16 }}>
          <Dragger {...uploadProps} style={{ padding: '24px 0' }}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined style={{ fontSize: 48, color: '#3f7054' }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: 16, fontWeight: 500 }}>点击或拖拽文件到此区域上传</p>
            <p className="ant-upload-hint" style={{ color: '#999' }}>
              支持视频格式：MP4, MOV, AVI | 音频格式：MP3, WAV, M4A | 单文件最大 500MB
            </p>
          </Dragger>
        </Card>
      )}

      {/* Media player + Analysis controls */}
      {file && (
        <Card style={{ marginBottom: 16 }}>
          <Row gutter={16} align="middle">
            <Col flex="auto">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {isVideo ? (
                  <video
                    ref={videoRef}
                    src={fileUrl}
                    style={{ width: 280, height: 158, borderRadius: 8, objectFit: 'cover', background: '#000' }}
                    onEnded={() => setPlaying(false)}
                  />
                ) : (
                  <div style={{
                    width: 280, height: 80, borderRadius: 8, background: 'linear-gradient(135deg, #f2f7f3, #e6f7ff)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                    border: '1px solid #e8e8e8',
                  }}>
                    <AudioOutlined style={{ fontSize: 28, color: '#3f7054' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{file.name}</div>
                      <div style={{ color: '#999', fontSize: 11 }}>
                        {(file.size / (1024 * 1024)).toFixed(1)} MB · {file.type}
                      </div>
                    </div>
                  </div>
                )}
                {!isVideo && (
                  <audio ref={audioRef} src={fileUrl} onEnded={() => setPlaying(false)} style={{ display: 'none' }} />
                )}
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{file.name}</div>
                  <div style={{ color: '#999', fontSize: 12 }}>
                    {(file.size / (1024 * 1024)).toFixed(1)} MB
                  </div>
                  <Space style={{ marginTop: 8 }}>
                    <Button
                      type="primary"
                      icon={playing ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                      onClick={togglePlay}
                      size="small"
                    >
                      {playing ? '暂停' : '播放'}
                    </Button>
                    <Button
                      icon={<DeleteOutlined />}
                      size="small"
                      danger
                      onClick={resetAll}
                    >
                      移除
                    </Button>
                  </Space>
                </div>
              </div>
            </Col>
            <Col>
              <Space direction="vertical" style={{ width: '100%' }}>
                {!result && (
                  <Button
                    type="primary"
                    size="large"
                    icon={analyzing ? <Spin size="small" /> : <RobotOutlined />}
                    onClick={startAnalysis}
                    loading={analyzing}
                    style={{ minWidth: 140 }}
                  >
                    {analyzing ? '分析中...' : '开始分析'}
                  </Button>
                )}
                {result && (
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={() => { setResult(null); setImprovement(null); startAnalysis(); }}
                  >
                    重新分析
                  </Button>
                )}
              </Space>
            </Col>
          </Row>

          {/* Progress bar */}
          {analyzing && (
            <div style={{ marginTop: 16 }}>
              <Progress percent={progress} strokeColor={{ from: '#3f7054', to: '#52c41a' }} />
              <div style={{ textAlign: 'center', color: '#999', fontSize: 12, marginTop: 4 }}>
                <Spin size="small" style={{ marginRight: 8 }} />
                {progressStep}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Results area */}
      {result && (
        <>
          <Row gutter={16}>
            {/* Left: Emotion */}
            <Col xs={24} lg={8}>
              <Card size="small" title={<><SmileOutlined style={{ color: '#52c41a' }} /> 情感识别仪表</>} style={{ marginBottom: 16 }}>
                <ReactECharts
                  option={{
                    series: [{
                      type: 'gauge',
                      radius: '85%',
                      startAngle: 200,
                      endAngle: -20,
                      min: 0,
                      max: 100,
                      axisLine: {
                        lineStyle: {
                          width: 16,
                          color: [[0.3, '#ff4d4f'], [0.6, '#faad14'], [0.8, '#3f7054'], [1, '#52c41a']],
                        },
                      },
                      pointer: { itemStyle: { color: 'auto' }, width: 4 },
                      axisTick: { show: false },
                      splitLine: { show: false },
                      axisLabel: { show: false },
                      title: { offsetCenter: [0, '75%'], fontSize: 13, color: '#999' },
                      detail: {
                        valueAnimation: true,
                        formatter: (v: number) => `${v}%`,
                        fontSize: 22,
                        fontWeight: 700,
                        offsetCenter: [0, '40%'],
                        color: '#52c41a',
                      },
                      data: [{
                        value: Math.max(...Object.values(result.emotion.percentages)),
                        name: '主导情感强度',
                      }],
                    }],
                  }}
                  style={{ height: 200 }}
                />
                <div style={{ textAlign: 'center', marginTop: -10 }}>
                  <Tag color={emotionColors[result.emotion.primary]} style={{ fontSize: 13, padding: '2px 12px' }}>
                    主导情感：{emotionNames[result.emotion.primary]}（{result.emotion.percentages[result.emotion.primary]}%）
                  </Tag>
                </div>
              </Card>

              <Card size="small" title="情感占比分布" style={{ marginBottom: 16 }}>
                {Object.entries(result.emotion.percentages).map(([key, value]) => (
                  <div key={key} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                      <span style={{ fontSize: 12 }}>
                        {key === 'joyful' ? <SmileOutlined style={{ color: '#52c41a' }} /> :
                         key === 'serious' ? <ThunderboltOutlined style={{ color: '#3f7054' }} /> :
                         key === 'neutral' ? <MehOutlined style={{ color: '#8c8c8c' }} /> :
                         key === 'sad' ? <FrownOutlined style={{ color: '#faad14' }} /> :
                         <FrownOutlined style={{ color: '#ff4d4f' }} />}
                        {' '}{emotionNames[key] || key}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: 12 }}>{value}%</span>
                    </div>
                    <Progress percent={value} size="small" strokeColor={emotionColors[key] || '#3f7054'} showInfo={false} />
                  </div>
                ))}
              </Card>
            </Col>

            {/* Middle: Ideological */}
            <Col xs={24} lg={8}>
              <Card size="small" title={<><SafetyCertificateOutlined style={{ color: '#3f7054' }} /> 思政融入评估</>} style={{ marginBottom: 16 }}>
                <div style={{ textAlign: 'center' }}>
                  <Progress
                    type="dashboard"
                    percent={result.ideological.score ?? 75}
                    strokeColor={{ '0%': '#3f7054', '100%': '#52c41a' }}
                    format={percent => `${percent}分`}
                    size={160}
                  />
                  <div style={{ marginTop: 12 }}>
                    <Tag color={(result.ideological.score ?? 75) >= 85 ? 'green' : (result.ideological.score ?? 75) >= 70 ? 'blue' : 'orange'}>
                      {(result.ideological.score ?? 75) >= 85 ? '优秀' : (result.ideological.score ?? 75) >= 70 ? '良好' : '待提升'}
                    </Tag>
                  </div>
                </div>
              </Card>

              <Card size="small" title={<><FileTextOutlined /> 思政关键词</>} style={{ marginBottom: 16 }}>
                {wordCloudOption ? (
                  <ReactECharts option={wordCloudOption} style={{ height: 200 }} />
                ) : (
                  <Empty description="未检测到思政关键词" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )}
              </Card>

              <Card size="small" title={<><BulbOutlined style={{ color: '#faad14' }} /> 改进建议</>}>
                {improvement && (
                  <>
                    <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 8, color: '#3f7054' }}>
                      <RobotOutlined /> 教学建议
                    </div>
                    {improvement.teacherSuggestions.map((s, i) => (
                      <div key={i} style={{
                        background: '#f2f7f3', padding: '6px 10px', borderRadius: 4,
                        marginBottom: 6, borderLeft: '3px solid #3f7054', fontSize: 11, color: '#666',
                      }}>
                        {s}
                      </div>
                    ))}
                    <div style={{ fontWeight: 600, fontSize: 12, margin: '12px 0 8px', color: '#52c41a' }}>
                      <SafetyCertificateOutlined /> 思政建议
                    </div>
                    {improvement.ideologicalSuggestions.map((s, i) => (
                      <div key={i} style={{
                        background: '#f2f7f3', padding: '6px 10px', borderRadius: 4,
                        marginBottom: 6, borderLeft: '3px solid #52c41a', fontSize: 11, color: '#666',
                      }}>
                        {s}
                      </div>
                    ))}
                  </>
                )}
              </Card>
            </Col>

            {/* Right: Sensitive */}
            <Col xs={24} lg={8}>
              <Card
                size="small"
                title={<><AlertOutlined style={{ color: (result.sensitive.warningCount ?? 0) > 0 ? '#ff4d4f' : '#52c41a' }} /> 敏感词监测</>}
                style={{ marginBottom: 16 }}
              >
                <Row gutter={8} style={{ marginBottom: 12 }}>
                  <Col span={12}>
                    <Card size="small" style={{ background: (result.sensitive.warningCount ?? 0) > 0 ? '#fff1f0' : '#f2f7f3', borderLeft: `3px solid ${(result.sensitive.warningCount ?? 0) > 0 ? '#ff4d4f' : '#52c41a'}` }}>
                      <Statistic
                        title="违规数量"
                        value={result.sensitive.warningCount ?? 0}
                        valueStyle={{ color: (result.sensitive.warningCount ?? 0) > 0 ? '#ff4d4f' : '#52c41a', fontSize: 22 }}
                        suffix="处"
                      />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card size="small" style={{ background: '#f2f7f3', borderLeft: '3px solid #3f7054' }}>
                      <Statistic
                        title="风险等级"
                        value={(result.sensitive.warningCount ?? 0) > 2 ? '高风险' : (result.sensitive.warningCount ?? 0) > 0 ? '中风险' : '安全'}
                        valueStyle={{
                          color: (result.sensitive.warningCount ?? 0) > 2 ? '#ff4d4f' : (result.sensitive.warningCount ?? 0) > 0 ? '#faad14' : '#52c41a',
                          fontSize: 22,
                        }}
                      />
                    </Card>
                  </Col>
                </Row>

                {result.sensitive.violations && result.sensitive.violations.length > 0 ? (
                  <Table
                    dataSource={result.sensitive.violations}
                    columns={sensitiveColumns}
                    rowKey={(_, i) => String(i)}
                    size="small"
                    pagination={false}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: 32, color: '#52c41a' }}>
                    <CheckCircleOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                    <div>未检测到敏感词，课堂内容合规</div>
                  </div>
                )}

                {(result.sensitive.warningCount ?? 0) > 0 && (
                  <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <Space>
                      <Button type="primary" danger icon={<WarningOutlined />} onClick={() => message.success('预警已计入督导系统')}>
                        计入督导预警
                      </Button>
                      <Button icon={<RobotOutlined />} onClick={() => message.info('AI分析请求已发送')}>
                        AI深度审核
                      </Button>
                    </Space>
                  </div>
                )}
              </Card>

              <Card size="small" title={<><RiseOutlined /> 情感时间曲线</>}>
                {curveOption && <ReactECharts option={curveOption} style={{ height: 220 }} />}
              </Card>
            </Col>
          </Row>

          {/* Improvement report */}
          {improvement && (
            <Card title={<><RobotOutlined style={{ color: '#722ed1' }} /> AI综合分析报告</>} style={{ marginTop: 16 }}>
              <div style={{
                background: '#fafafa',
                padding: 16,
                borderRadius: 8,
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace',
                fontSize: 13,
                lineHeight: 1.8,
                color: '#333',
                maxHeight: 300,
                overflow: 'auto',
              }}>
                {improvement.report}
              </div>
            </Card>
          )}
        </>
      )}

      {/* Empty state when no result yet */}
      {!result && file && !analyzing && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
          <RobotOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
          <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>准备就绪</div>
          <div>点击"开始分析"按钮启动语音情感识别分析</div>
        </div>
      )}

      {!file && !result && (
        <Row gutter={16}>
          <Col span={8}>
            <Card style={{ textAlign: 'center', borderLeft: '3px solid #3f7054' }}>
              <AudioOutlined style={{ fontSize: 32, color: '#3f7054', marginBottom: 8 }} />
              <div style={{ fontWeight: 600, marginBottom: 4 }}>语音情感识别</div>
              <div style={{ fontSize: 12, color: '#999' }}>自动识别教师课堂情感状态</div>
            </Card>
          </Col>
          <Col span={8}>
            <Card style={{ textAlign: 'center', borderLeft: '3px solid #52c41a' }}>
              <SafetyCertificateOutlined style={{ fontSize: 32, color: '#52c41a', marginBottom: 8 }} />
              <div style={{ fontWeight: 600, marginBottom: 4 }}>思政融入检测</div>
              <div style={{ fontSize: 12, color: '#999' }}>评估课堂思政元素融入质量</div>
            </Card>
          </Col>
          <Col span={8}>
            <Card style={{ textAlign: 'center', borderLeft: '3px solid #ff4d4f' }}>
              <FileProtectOutlined style={{ fontSize: 32, color: '#ff4d4f', marginBottom: 8 }} />
              <div style={{ fontWeight: 600, marginBottom: 4 }}>敏感词监测</div>
              <div style={{ fontSize: 12, color: '#999' }}>实时检测敏感词并联动预警</div>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default VoiceEmotion;
