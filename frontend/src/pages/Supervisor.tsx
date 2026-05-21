import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { Card, Row, Col, Slider, Button, Input, Modal, message, Tabs, Table, Tag, Statistic, Progress, Spin, Select, Form, Timeline, Badge, Space, Tooltip, List, Avatar } from 'antd';
import { FileTextOutlined, SettingOutlined, BarChartOutlined, HistoryOutlined, ApiOutlined, LoadingOutlined, CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined, SyncOutlined, RobotOutlined, SendOutlined, UserOutlined, BulbOutlined, RiseOutlined, FallOutlined, TeamOutlined, TrophyOutlined, FireOutlined, EyeOutlined, AudioOutlined } from '@ant-design/icons';

const { TextArea } = Input;

const Supervisor: React.FC = () => {
  const navigate = useNavigate();
  const [voiceWarningCount, setVoiceWarningCount] = useState(0);

  const [weights, setWeights] = useState({
    diversity: 20,
    interaction: 25,
    guidance: 20,
    participation: 20,
    discipline: 15,
  });
  const [briefModalVisible, setBriefModalVisible] = useState(false);
  const [generatedBrief, setGeneratedBrief] = useState('');
  const [generating, setGenerating] = useState(false);
  const [weekRange, setWeekRange] = useState('第10-13周');
  const [semester, setSemester] = useState('2025-2026学年第1学期');
  const [cozeConfigVisible, setCozeConfigVisible] = useState(false);
  const [cozeConfig, setCozeConfig] = useState({ apiKey: '', workflowId: '', botId: '' });
  const [savedBriefs, setSavedBriefs] = useState<{ id: string; date: string; title: string; content: string }[]>([
    { id: '1', date: '2026-01-29', title: '第4周督导简报', content: '...' },
    { id: '2', date: '2026-01-22', title: '第3周督导简报', content: '...' },
    { id: '3', date: '2026-01-15', title: '第2周督导简报', content: '...' },
  ]);

  // 诊改追踪数据
  const [issueList] = useState([
    { id: '1', title: '计算机2301班专注度持续偏低', source: '第3周督导简报', createTime: '2026-01-22', deadline: '2026-02-05', status: 'processing', responsible: '王老师', progress: 60, actions: ['已约谈班主任', '制定改进方案', '实施班级互动策略'] },
    { id: '2', title: '软件工程实验室设备故障频发', source: '信息员反馈', createTime: '2026-01-25', deadline: '2026-02-01', status: 'completed', responsible: '设备科', progress: 100, actions: ['排查故障原因', '更换损坏设备', '建立定期维护机制'] },
    { id: '3', title: '数据结构课程进度过快', source: '信息员反馈', createTime: '2026-01-28', deadline: '2026-02-10', status: 'pending', responsible: '李老师', progress: 0, actions: [] },
    { id: '4', title: '人工智能2301班到课率下降', source: '系统预警', createTime: '2026-01-30', deadline: '2026-02-15', status: 'processing', responsible: '张老师', progress: 30, actions: ['分析缺勤原因'] },
  ]);

  // AI问答
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'assistant'; content: string}[]>([
    { role: 'assistant', content: '您好！我是教学督导AI助手，可以帮您分析教学数据、解答督导相关问题、提供改进建议。请问有什么可以帮您的？' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const totalWeight = weights.diversity + weights.interaction + weights.guidance + weights.participation + weights.discipline;

  const generateBrief = async () => {
    setGenerating(true);
    try {
      const response = await fetch('/api/supervision/generate-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weights,
          week_range: weekRange,
          semester: semester,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setGeneratedBrief(result.content);
        setBriefModalVisible(true);
        message.success('简报生成成功');
      } else {
        message.error(result.error || '生成失败');
      }
    } catch (error) {
      message.error('请求失败，请检查后端服务');
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  const saveCozeConfig = async () => {
    try {
      const response = await fetch('/api/supervision/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cozeConfig),
      });
      const result = await response.json();
      if (result.success) {
        message.success('扣子配置保存成功');
        setCozeConfigVisible(false);
      }
    } catch (error) {
      message.error('配置保存失败');
    }
  };

  const saveBrief = () => {
    const newBrief = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      title: `${semester}${weekRange}督导简报`,
      content: generatedBrief,
    };
    setSavedBriefs([newBrief, ...savedBriefs]);
    message.success('简报保存成功');
    setBriefModalVisible(false);
  };

  // AI问答发送消息
  const sendChatMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    setChatLoading(true);
    
    // 模拟AI回复
    setTimeout(() => {
      let response = '';
      if (userMsg.includes('专注度') || userMsg.includes('注意力')) {
        response = '根据最近4周数据分析，全校平均专注度为87.5%，环比上周提升2.3%。\n\n**专注度较低的班级：**\n1. 计算机2301班 - 78.2%（已列入诊改追踪）\n2. 数据科学2302班 - 81.5%\n\n**建议措施：**\n- 增加班级互动环节\n- 采用案例教学法\n- 适当调整课程节奏';
      } else if (userMsg.includes('到课率') || userMsg.includes('出勤')) {
        response = '本周全校平均到课率为94.8%，较上周提升0.7%。\n\n**到课率预警班级：**\n1. 人工智能2301班 - 88.2%（已发出预警）\n\n**主要缺勤原因：**\n- 课程冲突 35%\n- 身体不适 28%\n- 其他原因 37%';
      } else if (userMsg.includes('建议') || userMsg.includes('改进')) {
        response = '基于当前教学数据，我有以下改进建议：\n\n1. **班级互动优化**：建议增加小组讨论和案例分析环节\n2. **教学进度调整**：部分课程反馈进度过快，建议适当放缓\n3. **实验设备维护**：加强实验室设备定期检查\n4. **学生关怀**：对缺勤较多学生进行一对一沟通';
      } else {
        response = '感谢您的提问。根据当前教学监控数据：\n\n- 本周综合教学质量评分：87.2分\n- 优秀班级：8个\n- 预警班级：3个\n\n您可以问我关于专注度、到课率、教学建议等方面的问题，我会为您提供详细分析。';
      }
      setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setChatLoading(false);
    }, 1500);
  };

  const evaluationData = [
    { dimension: '教学多样性', weight: weights.diversity, score: 85.6, status: '良好' },
    { dimension: '师生互动率', weight: weights.interaction, score: 88.3, status: '良好' },
    { dimension: '巡回指导率', weight: weights.guidance, score: 72.5, status: '一般' },
    { dimension: '学生参与度', weight: weights.participation, score: 81.2, status: '良好' },
    { dimension: '课堂纪律度', weight: weights.discipline, score: 93.1, status: '优秀' },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
        <EyeOutlined style={{ color: '#3f7054' }} /> 督导简报管理
        <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 4 }}>权重配置、趋势分析与诊改追踪</span>
      </h2>

      <Tabs defaultActiveKey="weights" items={[
        {
          key: 'weights',
          label: <><SettingOutlined /> 权重设置</>,
          children: (
            <Row gutter={16}>
              <Col span={12}>
                <Card title="影响因素权重配置">
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>教学多样性权重</span>
                      <span style={{ color: '#3f7054', fontWeight: 500 }}>{weights.diversity}%</span>
                    </div>
                    <Slider value={weights.diversity} onChange={v => setWeights({ ...weights, diversity: v })}
                      marks={{ 0: '0%', 50: '50%', 100: '100%' }} />
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>师生互动率权重</span>
                      <span style={{ color: '#52c41a', fontWeight: 500 }}>{weights.interaction}%</span>
                    </div>
                    <Slider value={weights.interaction} onChange={v => setWeights({ ...weights, interaction: v })}
                      marks={{ 0: '0%', 50: '50%', 100: '100%' }} />
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>巡回指导率权重</span>
                      <span style={{ color: '#faad14', fontWeight: 500 }}>{weights.guidance}%</span>
                    </div>
                    <Slider value={weights.guidance} onChange={v => setWeights({ ...weights, guidance: v })}
                      marks={{ 0: '0%', 50: '50%', 100: '100%' }} />
                  </div>
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>学生参与度权重</span>
                      <span style={{ color: '#722ed1', fontWeight: 500 }}>{weights.participation}%</span>
                    </div>
                    <Slider value={weights.participation} onChange={v => setWeights({ ...weights, participation: v })}
                      marks={{ 0: '0%', 50: '50%', 100: '100%' }} />
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span>课堂纪律度权重</span>
                      <span style={{ color: '#eb2f96', fontWeight: 500 }}>{weights.discipline}%</span>
                    </div>
                    <Slider value={weights.discipline} onChange={v => setWeights({ ...weights, discipline: v })}
                      marks={{ 0: '0%', 50: '50%', 100: '100%' }} />
                  </div>

                  <Card size="small" style={{ background: totalWeight === 100 ? '#f6ffed' : '#fff2f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>权重总和</span>
                      <span style={{ fontSize: 24, fontWeight: 600, color: totalWeight === 100 ? '#52c41a' : '#ff4d4f' }}>
                        {totalWeight}%
                      </span>
                    </div>
                    {totalWeight !== 100 && (
                      <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 8 }}>
                        建议将权重总和调整为100%以获得准确的综合评分
                      </div>
                    )}
                  </Card>
                </Card>
              </Col>

              <Col span={12}>
                <Card title="权重分布与评估预览" size="small">
                  <Row gutter={16}>
                    <Col span={12}>
                      <ReactECharts
                        option={{
                          tooltip: { trigger: 'item', formatter: '{b}: {d}%' },
                          series: [{
                            type: 'pie',
                            radius: ['45%', '70%'],
                            center: ['50%', '50%'],
                            label: { formatter: '{b}\n{d}%', fontSize: 11 },
                            data: [
                              { value: weights.diversity, name: '教学多样性', itemStyle: { color: '#3f7054' } },
                              { value: weights.interaction, name: '师生互动率', itemStyle: { color: '#52c41a' } },
                              { value: weights.guidance, name: '巡回指导率', itemStyle: { color: '#faad14' } },
                              { value: weights.participation, name: '学生参与度', itemStyle: { color: '#722ed1' } },
                              { value: weights.discipline, name: '课堂纪律度', itemStyle: { color: '#eb2f96' } },
                            ],
                          }],
                        }}
                        style={{ height: 200 }}
                      />
                    </Col>
                    <Col span={12}>
                      <ReactECharts
                        option={{
                          series: [{
                            type: 'gauge',
                            radius: '90%',
                            startAngle: 200,
                            endAngle: -20,
                            min: 0,
                            max: 100,
                            axisLine: { lineStyle: { width: 15, color: [[0.6, '#ff4d4f'], [0.8, '#faad14'], [1, '#52c41a']] } },
                            pointer: { itemStyle: { color: 'auto' }, width: 4 },
                            axisTick: { show: false },
                            splitLine: { show: false },
                            axisLabel: { show: false },
                            title: { offsetCenter: [0, '70%'], fontSize: 13, color: '#999' },
                            detail: { valueAnimation: true, formatter: '{value}分', fontSize: 22, fontWeight: 700, offsetCenter: [0, '40%'], color: '#52c41a' },
                            data: [{ value: 88.5, name: '综合加权得分' }],
                          }],
                        }}
                        style={{ height: 200 }}
                      />
                    </Col>
                  </Row>
                  <Table size="small" pagination={false} dataSource={evaluationData} rowKey="dimension"
                    columns={[
                      { title: '评估维度', dataIndex: 'dimension' },
                      { title: '权重', dataIndex: 'weight', render: (v: number) => <Tag color="blue">{v}%</Tag> },
                      { title: '当前得分', dataIndex: 'score', render: (v: number) => <span style={{ fontWeight: 600 }}>{v}分</span> },
                      {
                        title: '状态',
                        dataIndex: 'status',
                        render: (v: string) => (
                          <Tag color={v === '优秀' ? 'green' : v === '良好' ? 'blue' : 'orange'}>{v}</Tag>
                        ),
                      },
                    ]} />
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'generate',
          label: <><FileTextOutlined /> 简报生成</>,
          children: (
            <Row gutter={16}>
              <Col span={12}>
                <Card title="生成督导简报" extra={<Button icon={<ApiOutlined />} onClick={() => setCozeConfigVisible(true)}>配置智能体</Button>}>
                  <div style={{ marginBottom: 24 }}>
                    <Row gutter={16}>
                      <Col span={12}>
                        <div style={{ marginBottom: 8, color: '#666' }}>学期</div>
                        <Select style={{ width: '100%' }} value={semester} onChange={setSemester}
                          options={[
                            { value: '2025-2026学年第1学期', label: '2025-2026学年第1学期' },
                            { value: '2025-2026学年第2学期', label: '2025-2026学年第2学期' },
                            { value: '2024-2025学年第2学期', label: '2024-2025学年第2学期' },
                          ]} />
                      </Col>
                      <Col span={12}>
                        <div style={{ marginBottom: 8, color: '#666' }}>周次范围</div>
                        <Select 
                          style={{ width: '100%' }} 
                          value={weekRange} 
                          onChange={setWeekRange}
                          showSearch
                          allowClear
                          placeholder="选择或输入周次范围"
                          options={[
                            { value: '第1-4周', label: '第1-4周' },
                            { value: '第5-8周', label: '第5-8周' },
                            { value: '第9-12周', label: '第9-12周' },
                            { value: '第13-16周', label: '第13-16周' },
                            { value: '第17-20周', label: '第17-20周' },
                            { value: '第1-8周', label: '第1-8周（上半学期）' },
                            { value: '第9-16周', label: '第9-16周（下半学期）' },
                            { value: '第1-16周', label: '第1-16周（全学期）' },
                          ]}
                          filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                          }
                        />
                      </Col>
                    </Row>
                  </div>
                  <div style={{ textAlign: 'center', padding: 24 }}>
                    <FileTextOutlined style={{ fontSize: 64, color: '#3f7054', marginBottom: 16 }} />
                    <h3>智能督导简报生成</h3>
                    <p style={{ color: '#999', marginBottom: 24 }}>
                      根据当前权重设置和各项教学数据，调用智能体工作流自动生成督导简报
                    </p>
                    <Button type="primary" size="large" onClick={generateBrief} icon={generating ? <LoadingOutlined /> : <FileTextOutlined />} loading={generating}>
                      {generating ? '正在生成...' : '生成督导简报'}
                    </Button>
                  </div>
                </Card>
              </Col>

              <Col span={12}>
                <Card title="生成说明">
                  <ul style={{ lineHeight: 2.5 }}>
                    <li>简报将基于当前设置的权重配置进行评分</li>
                    <li>自动汇总本周所有班级和教师的教学数据</li>
                    <li>识别主要问题并提供改进建议</li>
                    <li>突出展示优秀案例供参考学习</li>
                    <li>生成后可编辑修改，满意后保存</li>
                  </ul>

                  <Card size="small" style={{ marginTop: 16, background: '#f6ffed' }}>
                    <div><strong>当前权重配置：</strong></div>
                    <Progress percent={weights.diversity} size="small" format={() => `教学多样性 ${weights.diversity}%`} />
                    <Progress percent={weights.interaction} size="small" strokeColor="#52c41a" format={() => `师生互动率 ${weights.interaction}%`} />
                    <Progress percent={weights.guidance} size="small" strokeColor="#faad14" format={() => `巡回指导率 ${weights.guidance}%`} />
                    <Progress percent={weights.participation} size="small" strokeColor="#722ed1" format={() => `学生参与度 ${weights.participation}%`} />
                    <Progress percent={weights.discipline} size="small" strokeColor="#eb2f96" format={() => `课堂纪律度 ${weights.discipline}%`} />
                  </Card>
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'history',
          label: <><HistoryOutlined /> 历史简报</>,
          children: (
            <Card title="已保存的督导简报">
              <Table dataSource={savedBriefs} rowKey="id"
                columns={[
                  { title: '日期', dataIndex: 'date', width: 120 },
                  { title: '标题', dataIndex: 'title' },
                  {
                    title: '操作',
                    key: 'action',
                    width: 200,
                    render: (_: unknown, record: { content: string }) => (
                      <>
                        <Button type="link" onClick={() => { setGeneratedBrief(record.content); setBriefModalVisible(true); }}>
                          查看
                        </Button>
                        <Button type="link">下载</Button>
                        <Button type="link" danger>删除</Button>
                      </>
                    ),
                  },
                ]} />
            </Card>
          ),
        },
        {
          key: 'statistics',
          label: <><BarChartOutlined /> 趋势分析</>,
          children: (() => {
            const trendData = [
              { week: '第1周', attendance: 91.2, attention: 82.5, participation: 68.3, behavior: 88.5, score: 80.2 },
              { week: '第2周', attendance: 92.3, attention: 84.2, participation: 71.5, behavior: 89.2, score: 82.5 },
              { week: '第3周', attendance: 93.5, attention: 85.8, participation: 73.2, behavior: 90.1, score: 84.1 },
              { week: '第4周', attendance: 93.8, attention: 85.2, participation: 74.5, behavior: 90.5, score: 84.8 },
              { week: '第5周', attendance: 94.1, attention: 86.5, participation: 75.8, behavior: 91.0, score: 85.8 },
              { week: '第6周', attendance: 94.5, attention: 87.0, participation: 76.5, behavior: 91.2, score: 86.5 },
              { week: '第7周', attendance: 94.2, attention: 86.8, participation: 77.2, behavior: 90.8, score: 86.2 },
              { week: '第8周', attendance: 94.8, attention: 87.5, participation: 78.2, behavior: 91.5, score: 87.2 },
            ];
            const deptData = [
              { dept: '计算机学院', attention: 86.5, participation: 75.2, score: 84.8 },
              { dept: '软件学院', attention: 85.8, participation: 77.5, score: 85.2 },
              { dept: '人工智能学院', attention: 88.2, participation: 72.3, score: 83.5 },
              { dept: '数据科学学院', attention: 84.5, participation: 70.8, score: 81.2 },
            ];
            return (
            <Row gutter={12}>
              <Col span={6}>
                <Card size="small" style={{ borderLeft: '3px solid #3f7054', background: '#f2f7f3' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Statistic title="本周平均专注度" value={87.5} suffix="%" valueStyle={{ color: '#3f7054', fontSize: 24 }} />
                    <div style={{ fontSize: 28, color: '#3f7054', opacity: 0.3 }}><RiseOutlined /></div>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ borderLeft: '3px solid #52c41a', background: '#f6ffed' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Statistic title="环比上周" value={2.3} prefix="+" suffix="%" valueStyle={{ color: '#52c41a', fontSize: 24 }} />
                    <div style={{ fontSize: 28, color: '#52c41a', opacity: 0.3 }}><RiseOutlined /></div>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ borderLeft: '3px solid #ff4d4f', background: '#fff1f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Statistic title="预警班级数" value={3} suffix="个" valueStyle={{ color: '#ff4d4f', fontSize: 24 }} />
                    <div style={{ fontSize: 28, color: '#ff4d4f', opacity: 0.3 }}><ExclamationCircleOutlined /></div>
                  </div>
                </Card>
              </Col>
              <Col span={6}>
                <Card size="small" style={{ borderLeft: '3px solid #faad14', background: '#fffbe6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Statistic title="优秀班级数" value={8} suffix="个" valueStyle={{ color: '#faad14', fontSize: 24 }} />
                    <div style={{ fontSize: 28, color: '#faad14', opacity: 0.3 }}><TrophyOutlined /></div>
                  </div>
                </Card>
              </Col>
              
              <Col span={16} style={{ marginTop: 12 }}>
                <Card title={<><BarChartOutlined /> 近8周教学质量趋势</>} size="small">
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis' },
                      legend: { data: ['到课率', '专注度', '参与度', '行为规范', '综合得分'], top: 0 },
                      grid: { left: 45, right: 15, top: 40, bottom: 25 },
                      xAxis: { type: 'category', data: trendData.map(d => d.week), boundaryGap: false },
                      yAxis: { type: 'value', min: 60, max: 100, axisLabel: { formatter: '{value}%' } },
                      series: [
                        { name: '到课率', type: 'line', smooth: true, data: trendData.map(d => d.attendance), lineStyle: { width: 2 }, itemStyle: { color: '#3f7054' } },
                        { name: '专注度', type: 'line', smooth: true, data: trendData.map(d => d.attention), lineStyle: { width: 2 }, itemStyle: { color: '#52c41a' } },
                        { name: '参与度', type: 'line', smooth: true, data: trendData.map(d => d.participation), lineStyle: { width: 2 }, itemStyle: { color: '#faad14' }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(250,173,20,0.2)' }, { offset: 1, color: 'rgba(250,173,20,0.02)' }] } } },
                        { name: '行为规范', type: 'line', smooth: true, data: trendData.map(d => d.behavior), lineStyle: { width: 2 }, itemStyle: { color: '#722ed1' } },
                        { name: '综合得分', type: 'line', smooth: true, data: trendData.map(d => d.score), lineStyle: { width: 3, type: 'dashed' }, itemStyle: { color: '#ff4d4f' }, symbol: 'diamond', symbolSize: 8 },
                      ],
                    }}
                    style={{ height: 280 }}
                  />
                </Card>
              </Col>
              
              <Col span={8} style={{ marginTop: 12 }}>
                <Card title={<><BulbOutlined /> AI趋势预测</>} size="small" style={{ marginBottom: 12 }}>
                  <div style={{ padding: '4px 0' }}>
                    <p style={{ marginBottom: 8, fontWeight: 600, fontSize: 13 }}>下周预测：</p>
                    <div style={{ background: '#f6ffed', padding: 10, borderRadius: 6, marginBottom: 10, borderLeft: '3px solid #52c41a' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>预计综合得分</span>
                        <span style={{ color: '#52c41a', fontWeight: 600 }}>87.8分</span>
                      </div>
                      <Progress percent={87.8} showInfo={false} strokeColor="#52c41a" size="small" />
                    </div>
                    <p style={{ fontSize: 12, color: '#666', margin: 0 }}>
                      教学质量呈持续上升趋势，预计下周专注度将达88%，参与度有望突破80%。
                    </p>
                  </div>
                </Card>
                
                <Card title="重点关注事项" size="small">
                  {[
                    { tag: '高优', color: 'red', bg: '#fff1f0', border: '#ff4d4f', text: '计算机2301班专注度需持续关注' },
                    { tag: '中优', color: 'orange', bg: '#fffbe6', border: '#faad14', text: '参与度整体偏低，建议增加互动' },
                    { tag: '提示', color: 'blue', bg: '#f2f7f3', border: '#3f7054', text: '第9周将进入期中复习阶段' },
                  ].map((item, i) => (
                    <div key={i} style={{ marginBottom: 8, padding: '6px 10px', background: item.bg, borderRadius: 4, borderLeft: `3px solid ${item.border}`, fontSize: 13 }}>
                      <Tag color={item.color} style={{ marginRight: 6 }}>{item.tag}</Tag>{item.text}
                    </div>
                  ))}
                </Card>
              </Col>
              
              <Col span={12} style={{ marginTop: 12 }}>
                <Card title={<><TeamOutlined /> 各学院教学质量对比</>} size="small">
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                      legend: { data: ['专注度', '参与度', '综合得分'], top: 0 },
                      grid: { left: 100, right: 20, top: 35, bottom: 10 },
                      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
                      yAxis: { type: 'category', data: deptData.map(d => d.dept) },
                      series: [
                        { name: '专注度', type: 'bar', data: deptData.map(d => d.attention), barWidth: 10, itemStyle: { color: '#3f7054', borderRadius: [0, 4, 4, 0] } },
                        { name: '参与度', type: 'bar', data: deptData.map(d => d.participation), barWidth: 10, itemStyle: { color: '#faad14', borderRadius: [0, 4, 4, 0] } },
                        { name: '综合得分', type: 'bar', data: deptData.map(d => d.score), barWidth: 10, itemStyle: { color: '#52c41a', borderRadius: [0, 4, 4, 0] } },
                      ],
                    }}
                    style={{ height: 220 }}
                  />
                </Card>
              </Col>
              
              <Col span={12} style={{ marginTop: 12 }}>
                <Card title="本学期阶段性总结" size="small">
                  <Row gutter={16} style={{ marginBottom: 12 }}>
                    <Col span={12}>
                      <div style={{ background: '#f2f7f3', padding: 12, borderRadius: 6, textAlign: 'center', borderLeft: '3px solid #3f7054' }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: '#3f7054' }}>84.6</div>
                        <div style={{ fontSize: 12, color: '#999' }}>学期平均得分</div>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ background: '#f6ffed', padding: 12, borderRadius: 6, textAlign: 'center', borderLeft: '3px solid #52c41a' }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: '#52c41a' }}>+3.2%</div>
                        <div style={{ fontSize: 12, color: '#999' }}>较上学期提升</div>
                      </div>
                    </Col>
                  </Row>
                  <div style={{ padding: 12, background: '#fafafa', borderRadius: 6, borderLeft: '3px solid #722ed1' }}>
                    <p style={{ margin: 0, fontSize: 13, color: '#666' }}>
                      <strong>总结：</strong>本学期教学质量整体呈上升趋势，到课率和行为规范表现优秀，参与度仍有提升空间。建议各学院加强班级互动设计，提升学生参与积极性。
                    </p>
                  </div>
                </Card>
              </Col>
            </Row>
            );
          })(),
        },
        {
          key: 'rectification',
          label: <><SyncOutlined /> 诊改追踪</>,
          children: (
            <Row gutter={16}>
              {[
                { title: '待处理问题', value: issueList.filter(i => i.status === 'pending').length, icon: <ClockCircleOutlined />, color: '#faad14', bg: '#fffbe6' },
                { title: '整改中', value: issueList.filter(i => i.status === 'processing').length, icon: <SyncOutlined />, color: '#3f7054', bg: '#f2f7f3' },
                { title: '已完成', value: issueList.filter(i => i.status === 'completed').length, icon: <CheckCircleOutlined />, color: '#52c41a', bg: '#f6ffed' },
                { title: '整改完成率', value: Math.round(issueList.filter(i => i.status === 'completed').length / issueList.length * 100), suffix: '%', icon: <TrophyOutlined />, color: '#722ed1', bg: '#f9f0ff' },
                { title: '语音违规', value: voiceWarningCount, suffix: '次', icon: <AudioOutlined />, color: voiceWarningCount > 0 ? '#ff4d4f' : '#52c41a', bg: voiceWarningCount > 0 ? '#fff1f0' : '#f6ffed' },
              ].map((item, i) => (
                <Col span={Math.floor(24 / 5)} key={i}>
                  <Card size="small" style={{ borderLeft: `3px solid ${item.color}`, background: item.bg }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Statistic title={item.title} value={item.value} suffix={item.suffix} valueStyle={{ color: item.color, fontSize: 24 }} />
                      <div style={{ fontSize: 28, color: item.color, opacity: 0.3 }}>{item.icon}</div>
                    </div>
                  </Card>
                </Col>
              ))}

              <Col span={24} style={{ marginTop: 16 }}>
                <Card title="问题追踪列表" extra={<Button type="primary" icon={<ExclamationCircleOutlined />}>新增问题</Button>}>
                  <Table dataSource={issueList} rowKey="id" columns={[
                    { title: '问题描述', dataIndex: 'title', width: 250 },
                    { title: '来源', dataIndex: 'source', width: 120, render: (v: string) => <Tag>{v}</Tag> },
                    { title: '责任人', dataIndex: 'responsible', width: 80 },
                    { title: '截止日期', dataIndex: 'deadline', width: 110 },
                    { title: '状态', dataIndex: 'status', width: 100, render: (s: string) => (
                      <Tag color={s === 'completed' ? 'green' : s === 'processing' ? 'blue' : 'orange'} icon={s === 'completed' ? <CheckCircleOutlined /> : s === 'processing' ? <SyncOutlined spin /> : <ClockCircleOutlined />}>
                        {s === 'completed' ? '已完成' : s === 'processing' ? '整改中' : '待处理'}
                      </Tag>
                    )},
                    { title: '进度', dataIndex: 'progress', width: 150, render: (v: number) => <Progress percent={v} size="small" status={v === 100 ? 'success' : 'active'} /> },
                    { title: '操作', key: 'action', render: () => <Space><Button type="link" size="small">查看详情</Button><Button type="link" size="small">更新进度</Button></Space> },
                  ]} expandable={{
                    expandedRowRender: (record: any) => (
                      <div style={{ padding: '8px 0' }}>
                        <strong>整改措施：</strong>
                        {record.actions.length > 0 ? (
                          <Timeline style={{ marginTop: 12 }} items={record.actions.map((a: string, i: number) => ({ children: a, color: i === record.actions.length - 1 ? 'blue' : 'green' }))} />
                        ) : <span style={{ color: '#999', marginLeft: 8 }}>暂无整改措施</span>}
                      </div>
                    ),
                  }} />
                </Card>
              </Col>
            </Row>
          ),
        },
        {
          key: 'ai-assistant',
          label: <><RobotOutlined /> AI助手</>,
          children: (
            <Row gutter={16}>
              <Col span={16}>
                <Card title={<><RobotOutlined /> 教学督导AI助手</>} style={{ height: 500 }} bodyStyle={{ height: 'calc(100% - 57px)', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16, padding: '8px 0' }}>
                    <List dataSource={chatMessages} renderItem={(msg) => (
                      <List.Item style={{ border: 'none', padding: '8px 0', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', maxWidth: '80%', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                          <Avatar icon={msg.role === 'user' ? <UserOutlined /> : <RobotOutlined />} style={{ backgroundColor: msg.role === 'user' ? '#3f7054' : '#52c41a', margin: msg.role === 'user' ? '0 0 0 8px' : '0 8px 0 0' }} />
                          <div style={{ background: msg.role === 'user' ? '#3f7054' : '#f5f5f5', color: msg.role === 'user' ? '#fff' : '#333', padding: '8px 12px', borderRadius: 8, whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                        </div>
                      </List.Item>
                    )} />
                    {chatLoading && <div style={{ textAlign: 'center', padding: 16 }}><Spin tip="AI正在思考..." /></div>}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Input placeholder="输入问题，如：本周专注度情况如何？" value={chatInput} onChange={e => setChatInput(e.target.value)} onPressEnter={sendChatMessage} />
                    <Button type="primary" icon={<SendOutlined />} onClick={sendChatMessage} loading={chatLoading}>发送</Button>
                  </div>
                </Card>
              </Col>
              <Col span={8}>
                <Card title={<><BulbOutlined /> 常见问题</>} style={{ height: 500 }}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {['本周专注度情况如何？', '哪些班级需要重点关注？', '到课率趋势分析', '给我一些教学改进建议', '本学期教学质量总结'].map(q => (
                      <Button key={q} block style={{ textAlign: 'left' }} onClick={() => { setChatInput(q); }}>{q}</Button>
                    ))}
                  </Space>
                  <Card size="small" style={{ marginTop: 16, background: '#f6ffed' }}>
                    <h4><RobotOutlined /> AI能力说明</h4>
                    <ul style={{ fontSize: 12, color: '#666', paddingLeft: 16, margin: 0 }}>
                      <li>分析教学质量数据</li>
                      <li>识别问题并提供建议</li>
                      <li>生成数据报告摘要</li>
                      <li>回答督导相关问题</li>
                    </ul>
                  </Card>
                </Card>
              </Col>
            </Row>
          ),
        },
      ]} />

      <Modal
        title="督导简报"
        open={briefModalVisible}
        onCancel={() => setBriefModalVisible(false)}
        width={900}
        footer={[
          <Button key="copy" onClick={() => { navigator.clipboard.writeText(generatedBrief); message.success('已复制到剪贴板'); }}>
            复制内容
          </Button>,
          <Button key="close" onClick={() => setBriefModalVisible(false)}>
            关闭
          </Button>,
          <Button key="save" type="primary" onClick={saveBrief}>
            保存简报
          </Button>,
        ]}
      >
        <TextArea
          value={generatedBrief}
          onChange={e => setGeneratedBrief(e.target.value)}
          rows={25}
          style={{ fontFamily: 'monospace', fontSize: 13 }}
        />
      </Modal>

      <Modal
        title="配置扣子(Coze)智能体工作流"
        open={cozeConfigVisible}
        onCancel={() => setCozeConfigVisible(false)}
        onOk={saveCozeConfig}
        okText="保存配置"
        cancelText="取消"
      >
        <div style={{ marginBottom: 24 }}>
          <p style={{ color: '#666', marginBottom: 16 }}>
            配置扣子智能体工作流后，可使用AI自动生成更专业的督导简报。
            如未配置，将使用本地模板生成。
          </p>
        </div>
        <Form layout="vertical">
          <Form.Item label="API Key" required>
            <Input.Password 
              placeholder="请输入扣子API Key" 
              value={cozeConfig.apiKey}
              onChange={e => setCozeConfig({...cozeConfig, apiKey: e.target.value})}
            />
          </Form.Item>
          <Form.Item label="工作流 ID" required>
            <Input 
              placeholder="请输入工作流ID" 
              value={cozeConfig.workflowId}
              onChange={e => setCozeConfig({...cozeConfig, workflowId: e.target.value})}
            />
          </Form.Item>
          <Form.Item label="Bot ID（可选）">
            <Input 
              placeholder="请输入Bot ID" 
              value={cozeConfig.botId}
              onChange={e => setCozeConfig({...cozeConfig, botId: e.target.value})}
            />
          </Form.Item>
        </Form>
        <Card size="small" style={{ background: '#f5f5f5' }}>
          <h4>工作流设计建议</h4>
          <ul style={{ fontSize: 12, color: '#666', paddingLeft: 16 }}>
            <li>输入节点：接收权重配置、教学数据</li>
            <li>数据处理：汇总分析各班级和教师数据</li>
            <li>LLM节点：根据模板生成督导简报</li>
            <li>输出节点：返回格式化的简报内容</li>
          </ul>
        </Card>
      </Modal>

      <div style={{ marginTop: 24, textAlign: 'center' }}>
        <Button type="primary" icon={<RobotOutlined />} size="large"
          style={{ background: 'linear-gradient(135deg, #3f7054, #2d5240)', borderColor: '#3f7054', borderRadius: 8, fontWeight: 600, padding: '0 32px', height: 42, boxShadow: '0 4px 12px rgba(63,112,84,0.35)' }}
          onClick={() => navigate('/ai-diagnosis?type=supervision')}>
          生成AI督导评教诊断报告
        </Button>
      </div>
    </div>
  );
};

export default Supervisor;
