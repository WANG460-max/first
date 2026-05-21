/** 语音情感识别模块模拟数据 */

export interface EmotionCurvePoint {
  time: number;
  emotion: string;
  intensity: number;
}

export interface VoiceAnalysisResult {
  success: boolean;
  analysisId: string;
  transcription?: {
    text: string;
    segments_count: number;
    duration: number;
    language: string;
  };
  emotion: {
    primary: string;
    percentages: Record<string, number>;
    curve: EmotionCurvePoint[];
  };
  ideological: {
    score: number;
    keywords: { word: string; count: number }[];
    categories_summary?: Record<string, number>;
    suggestions: string[];
  };
  sensitive: {
    violations: {
      word: string;
      timestamp: string;
      severity: 'high' | 'medium' | 'low';
      context: string;
      category_name?: string;
    }[];
    warningCount: number;
    statistics?: {
      total: number;
      high_severity: number;
      medium_severity: number;
      low_severity: number;
      categories: Record<string, number>;
      risk_level: string;
    };
  };
}

export interface VoiceImprovementResult {
  teacherSuggestions: string[];
  ideologicalSuggestions: string[];
  report: string;
}

export function generateMockAnalysis(fileName: string): VoiceAnalysisResult {
  const mockEmotions = ['joyful', 'serious', 'neutral', 'sad', 'angry'];
  const primary = mockEmotions[Math.floor(Math.random() * 3)];

  const emotionPercentages: Record<string, number> = {
    joyful: Math.floor(Math.random() * 30) + 30,
    serious: Math.floor(Math.random() * 20) + 20,
    neutral: Math.floor(Math.random() * 15) + 5,
    sad: Math.floor(Math.random() * 10) + 2,
    angry: Math.floor(Math.random() * 8) + 1,
  };

  // Normalize to 100
  const total = Object.values(emotionPercentages).reduce((a, b) => a + b, 0);
  Object.keys(emotionPercentages).forEach(k => {
    emotionPercentages[k] = Math.round((emotionPercentages[k] / total) * 100);
  });

  const curve: EmotionCurvePoint[] = [];
  for (let t = 0; t <= 2700; t += 180) {
    const e = mockEmotions[Math.floor(Math.random() * 3)];
    curve.push({
      time: t,
      emotion: e,
      intensity: parseFloat((Math.random() * 0.5 + 0.4).toFixed(2)),
    });
  }

  const keywordPool = [
    '爱国主义', '工匠精神', '社会主义核心价值观', '家国情怀',
    '民族自信', '文化传承', '科学精神', '人文关怀', '社会责任',
    '创新精神', '团队协作', '诚实守信', '法治意识', '生态文明',
    '劳动教育', '美育素养', '健康生活', '全球视野', '历史担当',
  ];

  const keywords = keywordPool
    .sort(() => Math.random() - 0.5)
    .slice(0, 6)
    .map(w => ({ word: w, count: Math.floor(Math.random() * 5) + 1 }));

  const suggestionPool = [
    '建议增加社会主义核心价值观案例',
    '可在课程中融入爱国主义教育元素',
    '建议结合专业知识点讲授工匠精神',
    '增加中华优秀传统文化相关内容',
    '建议在案例教学中体现社会责任意识',
    '可引入科技创新中的民族自信案例',
  ];

  const suggestions = suggestionPool.sort(() => Math.random() - 0.5).slice(0, 2);

  const violationsPool = [
    { word: '示例敏感词A', severity: 'high' as const, context: '在课堂讨论中出现了不当言论…' },
    { word: '示例敏感词B', severity: 'medium' as const, context: '学生回答问题时使用…' },
    { word: '示例敏感词C', severity: 'low' as const, context: '案例分析时提及…' },
  ];

  const hasViolations = Math.random() > 0.5;
  const violations = hasViolations
    ? violationsPool.slice(0, Math.floor(Math.random() * 2) + 1).map(v => ({
        ...v,
        timestamp: `00:${String(Math.floor(Math.random() * 45) + 10).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
      }))
    : [];

  return {
    success: true,
    analysisId: `va_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    emotion: {
      primary,
      percentages: emotionPercentages,
      curve,
    },
    ideological: {
      score: Math.floor(Math.random() * 20) + 75,
      keywords,
      suggestions,
    },
    sensitive: {
      violations,
      warningCount: violations.length,
    },
  };
}

export function generateMockImprovement(data: {
  analysisId: string;
  emotionData: any;
  ideologicalScore: number;
  sensitiveWords: any[];
}): VoiceImprovementResult {
  return {
    teacherSuggestions: [
      '主讲教师语音情感以积极正向为主，建议在讲解重点难点时适当增加严肃语气以引起学生重视',
      '课堂节奏把控良好，可在课程后半段增加互动环节，提升学生参与感',
      '建议在开场和总结环节使用更加富有感染力的语调，增强课堂感染力',
    ],
    ideologicalSuggestions: [
      '可进一步在专业课程中挖掘思政元素，如将专业发展史与民族复兴相结合',
      '建议增加1-2个体现时代精神的案例，如科技创新、脱贫攻坚等主题',
      '在课堂小结时适当引导学生思考专业知识的社会价值',
    ],
    report: `## 语音情感分析报告

**分析ID**: ${data.analysisId}
**分析时间**: ${new Date().toLocaleString('zh-CN')}

### 一、教师情感分析
教师课堂语音以正向情感为主，情感状态稳定，适合教学场景。建议在重难点讲解时适当加强语气变化。

### 二、思政融入评估
思政元素融入评分：${data.ideologicalScore}分。课堂中已包含部分思政关键词，尚有提升空间。

### 三、敏感词监测
${data.sensitiveWords.length > 0 ? `检测到${data.sensitiveWords.length}处疑似违规内容，建议及时复核。` : '未检测到敏感词，课堂内容合规。'}

### 四、综合建议
教师语音表达清晰流畅，课堂组织有序。建议持续关注思政元素的有机融入，提升课程育人效果。`,
  };
}

export function getTeacherLatestAnalysis(teacherId: string): VoiceAnalysisResult {
  return {
    success: true,
    analysisId: `va_teacher_${teacherId}`,
    emotion: {
      primary: 'joyful',
      percentages: { joyful: 48, serious: 30, neutral: 15, sad: 4, angry: 3 },
      curve: [
        { time: 0, emotion: 'neutral', intensity: 0.6 },
        { time: 300, emotion: 'joyful', intensity: 0.75 },
        { time: 600, emotion: 'joyful', intensity: 0.85 },
        { time: 900, emotion: 'serious', intensity: 0.7 },
        { time: 1200, emotion: 'joyful', intensity: 0.8 },
        { time: 1500, emotion: 'neutral', intensity: 0.55 },
        { time: 1800, emotion: 'serious', intensity: 0.72 },
        { time: 2100, emotion: 'joyful', intensity: 0.78 },
        { time: 2400, emotion: 'joyful', intensity: 0.82 },
        { time: 2700, emotion: 'neutral', intensity: 0.5 },
      ],
    },
    ideological: {
      score: 86,
      keywords: [
        { word: '爱国主义', count: 4 },
        { word: '工匠精神', count: 3 },
        { word: '文化传承', count: 2 },
        { word: '科学精神', count: 2 },
        { word: '社会责任', count: 1 },
      ],
      suggestions: ['建议增加社会主义核心价值观案例', '可在小结环节融入家国情怀元素'],
    },
    sensitive: { violations: [], warningCount: 0 },
  };
}
