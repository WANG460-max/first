import React, { useState } from 'react';
import { Card, Upload, Button, Row, Col, Table, Tag, message, Spin, Tabs, Progress, Statistic, Divider, Badge, Tooltip } from 'antd';
import {
  UploadOutlined,
  VideoCameraOutlined,
  PlayCircleOutlined,
  ExperimentOutlined,
  RobotOutlined,
  ThunderboltOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileImageOutlined,
  InfoCircleOutlined,
  RocketOutlined,
  SafetyCertificateOutlined,
  AimOutlined,
  PictureOutlined,
  CloudUploadOutlined,
} from '@ant-design/icons';
import type { UploadProps } from 'antd';

interface DetectionResult {
  class_name: string;
  class_name_cn: string;
  confidence: number;
  bbox: { x1: number; y1: number; x2: number; y2: number };
}

// 英文到中文的翻译映射
const EN_TO_CN_MAP: Record<string, string> = {
  'folding chair': '折叠椅',
  'chair': '椅子',
  'desk': '课桌',
  'student': '学生',
  'teacher': '教师',
  'person': '学生',
  'hand-raising': '举手',
  'read': '阅读',
  'write': '书写',
  'bowhead': '低头',
  'turnhead': '转头',
  'discuss': '讨论',
  'guide': '指导',
  'answer': '回答问题',
  'on-stage interaction': '讲台互动',
  'blackboard-writing': '板书',
  'blackboard': '黑板',
  'stand': '站立',
  'screen': '屏幕',
  'whiteboard': '白板',
  'projector': '投影仪',
  'book': '书本',
  'notebook': '笔记本',
  'pen': '笔',
  'pencil': '铅笔',
  'laptop': '笔记本电脑',
  'cell phone': '手机',
  'backpack': '背包',
  'cup': '杯子',
  'bottle': '水瓶',
  'folding paper': '折纸',
  'drawing': '绘画',
  'reading':'阅读',

};

// 翻译英文为中文
const translateToChinese = (text: string): string => {
  return EN_TO_CN_MAP[text.toLowerCase()] || text;
};

const Detection: React.FC = () => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statistics, setStatistics] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState('image');
  const [detectTime, setDetectTime] = useState<number>(0);

  const startTime = React.useRef<number>(0);

  const uploadProps: UploadProps = {
    name: 'file',
    action: 'http://localhost:8000/api/detection/image',
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: () => {
      setLoading(true);
      startTime.current = Date.now();
      return true;
    },
    onChange(info) {
      if (info.file.status === 'done') {
        setLoading(false);
        setDetectTime(Date.now() - startTime.current);
        const response = info.file.response;
        if (response.success) {
          setImageUrl(`http://localhost:8000${response.image_path}`);
          setDetections(response.detections || []);
          setStatistics(response.statistics || {});
          message.success('检测完成');
        }
      } else if (info.file.status === 'error') {
        setLoading(false);
        message.error('检测失败');
      }
    },
  };

  const videoUploadProps: UploadProps = {
    name: 'file',
    action: 'http://localhost:8000/api/detection/video',
    accept: 'video/*',
    showUploadList: false,
    beforeUpload: () => {
      setVideoLoading(true);
      setUploadProgress(0);
      return true;
    },
    onChange(info) {
      if (info.file.status === 'uploading') {
        setUploadProgress(Math.round(info.file.percent || 0));
      }
      if (info.file.status === 'done') {
        setVideoLoading(false);
        setUploadProgress(100);
        const response = info.file.response;
        if (response.success) {
          setVideoUrl(`http://localhost:8000${response.video_path}`);
          setStatistics(response.statistics || {});
          message.success(`视频检测完成，共处理 ${response.frames_processed} 帧`);
        }
      } else if (info.file.status === 'error') {
        setVideoLoading(false);
        message.error('视频检测失败');
      }
    },
  };

  const behaviorColors: Record<string, { color: string; bg: string }> = {
    '举手': { color: '#52c41a', bg: '#f6ffed' },
    '阅读': { color: '#3f7054', bg: '#f2f7f3' },
    '书写': { color: '#722ed1', bg: '#f9f0ff' },
    '低头': { color: '#ff4d4f', bg: '#fff2f0' },
    '转头': { color: '#fa8c16', bg: '#fff7e6' },
    '讨论': { color: '#13c2c2', bg: '#e6fffb' },
    '指导': { color: '#2f54eb', bg: '#f0f5ff' },
    '回答问题': { color: '#52c41a', bg: '#f6ffed' },
    '台上互动': { color: '#eb2f96', bg: '#fff0f6' },
    '板书': { color: '#faad14', bg: '#fffbe6' },
    '教师': { color: '#3f7054', bg: '#f2f7f3' },
    '站立': { color: '#722ed1', bg: '#f9f0ff' },
    '屏幕': { color: '#8c8c8c', bg: '#fafafa' },
    '黑板': { color: '#8c8c8c', bg: '#fafafa' },
  };

  const columns = [
    {
      title: '行为类型',
      dataIndex: 'class_name_cn',
      key: 'class_name_cn',
      render: (text: string) => {
        const style = behaviorColors[text];
        return <Tag color={style?.color || 'default'} style={{ fontWeight: 600 }}>{text}</Tag>;
      },
    },
    {
      title: '置信度',
      dataIndex: 'confidence',
      key: 'confidence',
      render: (val: number) => {
        const pct = val * 100;
        return <Progress percent={Math.round(pct)} size="small" strokeColor={pct > 80 ? '#52c41a' : pct > 50 ? '#faad14' : '#ff4d4f'} format={() => `${pct.toFixed(1)}%`} style={{ width: 120 }} />;
      },
    },
    {
      title: '位置',
      key: 'bbox',
      render: (_: unknown, record: DetectionResult) => 
        <span style={{ color: '#999', fontSize: 12 }}>({record.bbox.x1}, {record.bbox.y1}) - ({record.bbox.x2}, {record.bbox.y2})</span>,
    },
  ];

  const behaviorCategories = [
    { name: '举手', color: '#52c41a', desc: '学生举手发言', icon: <RocketOutlined /> },
    { name: '阅读', color: '#3f7054', desc: '认真阅读教材', icon: <EyeOutlined /> },
    { name: '书写', color: '#722ed1', desc: '记录笔记/答题', icon: <FileImageOutlined /> },
    { name: '低头', color: '#ff4d4f', desc: '走神/打瞌睡', icon: <ClockCircleOutlined /> },
    { name: '指导', color: '#2f54eb', desc: '教师巡回辅导', icon: <InfoCircleOutlined /> },
  ];

  return (
    <div>
      {/* 顶部横幅 */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        borderRadius: 12, 
        padding: '24px 32px', 
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <h2 style={{ color: '#fff', margin: 0, fontSize: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
            <RobotOutlined style={{ fontSize: 28 }} />
            AI 课堂行为检测演示
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: '8px 0 0', fontSize: 14 }}>
            基于深度学习模型，检测学生和教师课堂行为，支持图片和视频输入
          </p>
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#fff', fontSize: 28, fontWeight: 700 }}>14</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>行为类别</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#fff', fontSize: 28, fontWeight: 700 }}>92.5%</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>mAP@0.5</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#fff', fontSize: 28, fontWeight: 700 }}>&lt;50ms</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>推理速度</div>
          </div>
        </div>
      </div>

      {/* 支持的行为类别标签 */}
      <Row gutter={12} style={{ marginBottom: 20 }}>
        {behaviorCategories.map(item => (
          <Col flex={1} key={item.name}>
            <div style={{ 
              display: 'flex', alignItems: 'center', gap: 10, 
              padding: '10px 16px', borderRadius: 8, 
              background: behaviorColors[item.name]?.bg || '#fafafa',
              border: `1px solid ${item.color}30`,
              transition: 'all 0.3s',
              cursor: 'default',
            }}>
              <div style={{ fontSize: 20, color: item.color }}>{item.icon}</div>
              <div>
                <div style={{ fontWeight: 600, color: item.color, fontSize: 14 }}>{item.name}</div>
                <div style={{ color: '#999', fontSize: 11 }}>{item.desc}</div>
              </div>
            </div>
          </Col>
        ))}
      </Row>
      
      <Row gutter={20}>
        {/* 上传区域 */}
        <Col span={14}>
          <Card 
            title={<span><ExperimentOutlined style={{ marginRight: 8, color: '#3f7054' }} />模型检测</span>}
            bodyStyle={{ padding: 0 }}
          >
            <Tabs 
              activeKey={activeTab} 
              onChange={setActiveTab} 
              centered
              style={{ padding: '0 16px' }}
              items={[
              {
                key: 'image',
                label: <span><PictureOutlined /> 图片检测</span>,
                children: (
                  <div style={{ padding: '0 8px 16px' }}>
                    {!imageUrl && !loading && (
                      <Upload.Dragger {...uploadProps} style={{ padding: 40, borderRadius: 8, border: '2px dashed #d9d9d9', background: '#fafafa' }}>
                        <p style={{ marginBottom: 16 }}>
                          <CloudUploadOutlined style={{ fontSize: 48, color: '#3f7054' }} />
                        </p>
                        <p style={{ fontSize: 16, fontWeight: 500, color: '#333' }}>点击或拖拽图片到此区域</p>
                        <p style={{ color: '#999', fontSize: 13 }}>支持 JPG、PNG 格式图片，上传后自动进行 AI 检测</p>
                      </Upload.Dragger>
                    )}
                    
                    {loading && (
                      <div style={{ textAlign: 'center', padding: 60 }}>
                        <Spin size="large" />
                        <div style={{ marginTop: 16, color: '#3f7054', fontWeight: 500 }}>
                          <ThunderboltOutlined /> AI 模型正在检测中...
                        </div>
                      </div>
                    )}
                    
                    {imageUrl && !loading && (
                      <div>
                        <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '1px solid #f0f0f0' }}>
                          <img 
                            src={imageUrl} 
                            alt="检测结果" 
                            style={{ width: '100%', display: 'block' }} 
                          />
                          <div style={{ position: 'absolute', top: 8, left: 8 }}>
                            <Tag color="green" icon={<CheckCircleOutlined />} style={{ fontSize: 13, padding: '2px 10px' }}>检测完成</Tag>
                          </div>
                          {detectTime > 0 && (
                            <div style={{ position: 'absolute', top: 8, right: 8 }}>
                              <Tag color="blue" icon={<ClockCircleOutlined />}>{detectTime}ms</Tag>
                            </div>
                          )}
                        </div>
                        <div style={{ textAlign: 'center', marginTop: 12 }}>
                          <Upload {...uploadProps}>
                            <Button type="primary" ghost icon={<UploadOutlined />}>重新上传</Button>
                          </Upload>
                        </div>
                      </div>
                    )}
                  </div>
                ),
              },
              {
                key: 'video',
                label: <span><PlayCircleOutlined /> 视频检测</span>,
                children: (
                  <div style={{ padding: '0 8px 16px' }}>
                    {!videoUrl && !videoLoading && (
                      <Upload.Dragger {...videoUploadProps} style={{ padding: 40, borderRadius: 8, border: '2px dashed #d9d9d9', background: '#fafafa' }}>
                        <p style={{ marginBottom: 16 }}>
                          <VideoCameraOutlined style={{ fontSize: 48, color: '#722ed1' }} />
                        </p>
                        <p style={{ fontSize: 16, fontWeight: 500, color: '#333' }}>点击或拖拽视频到此区域</p>
                        <p style={{ color: '#999', fontSize: 13 }}>支持 MP4、AVI、MOV 格式，将逐帧进行行为检测</p>
                      </Upload.Dragger>
                    )}
                    
                    {videoLoading && (
                      <div style={{ textAlign: 'center', padding: 40 }}>
                        <Spin size="large" />
                        <div style={{ marginTop: 16, color: '#722ed1', fontWeight: 500 }}>
                          <ThunderboltOutlined /> 视频处理中...
                        </div>
                        <Progress percent={uploadProgress} style={{ marginTop: 16, width: 240, margin: '16px auto 0' }} strokeColor={{ from: '#667eea', to: '#764ba2' }} />
                      </div>
                    )}
                    
                    {videoUrl && !videoLoading && (
                      <div>
                        <video 
                          src={videoUrl} 
                          controls
                          style={{ width: '100%', borderRadius: 8, border: '1px solid #f0f0f0' }} 
                        />
                        <div style={{ textAlign: 'center', marginTop: 12 }}>
                          <Upload {...videoUploadProps}>
                            <Button type="primary" ghost icon={<UploadOutlined />}>重新上传</Button>
                          </Upload>
                        </div>
                      </div>
                    )}
                  </div>
                ),
              },
            ]} />
          </Card>
        </Col>
        
        {/* 检测结果 */}
        <Col span={10}>
          <Card 
            title={<span><AimOutlined style={{ marginRight: 8, color: '#52c41a' }} />检测结果</span>}
            extra={detections.length > 0 ? <Badge count={detections.length} style={{ backgroundColor: '#52c41a' }} overflowCount={99}><Tag color="green">已检测</Tag></Badge> : <Tag color="default">等待检测</Tag>}
          >
            {/* 统计概览 */}
            {Object.keys(statistics).length > 0 && (
              <>
                <Row gutter={8} style={{ marginBottom: 16 }}>
                  {Object.entries(statistics).map(([key, value]) => {
                    const cnKey = translateToChinese(key);
                    const style = behaviorColors[cnKey] || behaviorColors[key];
                    return (
                      <Col flex={1} key={key}>
                        <div style={{ 
                          textAlign: 'center', padding: '8px 4px', borderRadius: 8, 
                          background: style?.bg || '#fafafa',
                          border: `1px solid ${style?.color || '#d9d9d9'}20`,
                        }}>
                          <div style={{ fontSize: 22, fontWeight: 700, color: style?.color || '#333' }}>{value}</div>
                          <div style={{ fontSize: 11, color: '#999' }}>{cnKey}</div>
                        </div>
                      </Col>
                    );
                  })}
                </Row>
                <Divider style={{ margin: '12px 0' }} />
              </>
            )}
            
            {/* 详细列表 */}
            <Table
              columns={columns}
              dataSource={detections.map((d, i) => ({ ...d, key: i }))}
              pagination={false}
              size="small"
              locale={{ emptyText: (
                <div style={{ padding: 32, textAlign: 'center' }}>
                  <ExperimentOutlined style={{ fontSize: 40, color: '#d9d9d9' }} />
                  <div style={{ marginTop: 12, color: '#999' }}>暂无检测结果</div>
                  <div style={{ color: '#ccc', fontSize: 12 }}>请在左侧上传图片或视频</div>
                </div>
              )}}
            />
          </Card>

          {/* 模型信息 */}
          <Card 
            title={<span><SafetyCertificateOutlined style={{ marginRight: 8, color: '#722ed1' }} />模型信息</span>}
            size="small"
            style={{ marginTop: 16 }}
          >
            <Row gutter={[12, 8]}>
              <Col span={12}><div style={{ color: '#999', fontSize: 12 }}>模型架构</div><div style={{ fontWeight: 600 }}></div></Col>
              <Col span={12}><div style={{ color: '#999', fontSize: 12 }}>训练数据集</div><div style={{ fontWeight: 600 }}>SCB-Dataset5（4子集合并）</div></Col>
              <Col span={12}><div style={{ color: '#999', fontSize: 12 }}>输入分辨率</div><div style={{ fontWeight: 600 }}>640×640</div></Col>
              <Col span={12}><div style={{ color: '#999', fontSize: 12 }}>检测类别数</div><div style={{ fontWeight: 600 }}>14 类</div></Col>
              <Col span={12}><div style={{ color: '#999', fontSize: 12 }}>模型大小</div><div style={{ fontWeight: 600 }}>~22 MB</div></Col>
              <Col span={12}><div style={{ color: '#999', fontSize: 12 }}>推理框架</div><div style={{ fontWeight: 600 }}>ONNX Runtime</div></Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Detection;
