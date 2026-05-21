import type { SevenSourceData } from '../components/SevenSourceAnalysis';

/** Generate mock seven-source data for a teacher */
export const getTeacherSevenSourceData = (teacherName: string): SevenSourceData => {
  const seed = teacherName.length + teacherName.charCodeAt(0);
  const r = (base: number, range: number) => base + (seed % range);
  return {
    behaviorRecognition: {
      score: r(78, 20),
      positiveRate: r(60, 35),
      negativeRate: r(5, 15),
      detail: `通过课堂实时监控视频行为识别分析，${teacherName}的课堂正面行为占比${r(60, 35)}%，互动率${r(40, 30)}%，教师巡回指导覆盖${r(60, 30)}%的学生。`,
    },
    studentFeedback: {
      score: r(75, 22),
      satisfaction: r(70, 28),
      comments: r(50, 80),
      detail: `通过小程序收集学生即时反馈${r(50, 80)}条，整体满意度${r(70, 28)}%。学生对课堂互动和讲解清晰度评价较高，部分建议增加实践环节。`,
    },
    peerReview: {
      score: r(80, 18),
      reviewers: 3,
      dimensions: { 教学内容: r(75, 20), 教学方法: r(78, 18), 课堂管理: r(72, 22), 师生互动: r(80, 15) },
      detail: `同行双盲评审共3位教师参与，各维度评分均在良好以上。教学方法设计新颖，课堂管理有待加强。`,
    },
    expertFeedback: {
      score: r(82, 15),
      level: '良好',
      highlights: ['教学内容体系完整', '案例选择贴近实际', '课堂节奏把控得当'],
      detail: `督导专家认为${teacherName}教学内容体系完整，案例选择贴近实际，课堂节奏把控得当。建议进一步增加学生互动环节，提高参与度。`,
    },
    infoReporter: {
      score: r(76, 20),
      frequency: '每周2次',
      keyFindings: ['课堂秩序良好', '学生前排就座积极', '个别后排学生注意力分散'],
      detail: `教学信息员每周反馈2次，观察记录显示课堂秩序良好，学生前排就座积极，但个别后排学生存在注意力分散现象。`,
    },
    voiceDetection: {
      score: r(74, 22),
      emotion: '积极',
      ideologicalRate: r(60, 30),
      detail: `课堂语音检测显示${teacherName}授课声音饱满、情感积极，思政元素融入率${r(60, 30)}%。语速适中，语言表达清晰。`,
    },
    mentorEvaluation: {
      score: r(78, 18),
      mentor: '王建华教授',
      progress: '第3阶段（共4阶段）',
      detail: `教学导师王建华教授评价：${teacherName}教学态度认真，学习能力强，在课堂管理和互动设计方面有明显进步。建议继续积累教学经验，形成个人教学风格。`,
    },
  };
};

/** Generate mock seven-source data for a class */
export const getClassSevenSourceData = (className: string): SevenSourceData => {
  const seed = className.length + className.charCodeAt(0);
  const r = (base: number, range: number) => base + (seed % range);
  return {
    behaviorRecognition: {
      score: r(76, 22),
      positiveRate: r(55, 40),
      negativeRate: r(5, 18),
      detail: `通过课堂监控视频对${className}进行行为识别分析，全班正面行为占比${r(55, 40)}%，负面行为占比${r(5, 18)}%。举手回答和讨论互动活跃度较高。`,
    },
    studentFeedback: {
      score: r(72, 25),
      satisfaction: r(68, 30),
      comments: r(30, 50),
      detail: `${className}学生通过小程序提交反馈${r(30, 50)}条，整体满意度${r(68, 30)}%。多数学生对课程难度表示适中，建议增加实验实践环节。`,
    },
    peerReview: {
      score: r(78, 20),
      reviewers: 2,
      dimensions: { 班级学风: r(75, 20), 学习氛围: r(70, 25), 纪律表现: r(80, 15), 互动积极性: r(78, 18) },
      detail: `${className}接受同行双盲评审2次，班级学风良好，学习氛围积极向上。课堂纪律表现优秀，互动积极性较高。`,
    },
    expertFeedback: {
      score: r(80, 16),
      level: '良好',
      highlights: ['班级学风端正', '课堂纪律良好', '师生关系融洽'],
      detail: `督导专家认为${className}学风端正，课堂纪律良好，师生关系融洽。学生在课堂中展现出了较强的求知欲和学习主动性。`,
    },
    infoReporter: {
      score: r(74, 22),
      frequency: '每周1次',
      keyFindings: ['班级出勤率稳定', '课堂互动参与度高', '课间学习氛围好'],
      detail: `教学信息员反馈${className}出勤率稳定在${r(90, 8)}%以上，课堂互动参与度高，课间学习氛围好，同学间互助学习风气浓厚。`,
    },
    voiceDetection: {
      score: r(76, 20),
      emotion: '积极',
      ideologicalRate: r(55, 35),
      detail: `课堂语音检测分析显示${className}授课音频中师生对话活跃，教师语音情感积极，思政元素自然融入，学生回应积极。`,
    },
    mentorEvaluation: {
      score: r(76, 20),
      mentor: '李雪梅副教授',
      progress: '常规指导',
      detail: `${className}班主任李雪梅副教授定期与任课教师沟通，关注班级学习状态。班级管理规范，对重点学生有针对性帮扶措施。`,
    },
  };
};

/** Generate mock seven-source briefing content */
export const generateBriefingContent = (
  targetName: string,
  dateRange: string,
  timeMode: 'day' | 'week' | 'month'
): string => {
  const data = getTeacherSevenSourceData(targetName);
  const timeLabel = timeMode === 'day' ? '本日' : timeMode === 'week' ? '本周' : '本月';

  return `
# 教学督导简报

## 基本信息
- **简报对象**：${targetName}
- **时间范围**：${dateRange}
- **生成时间**：${new Date().toLocaleString('zh-CN')}
- **简报类型**：${timeLabel}简报

---

## 一、七源数据分析综述

### 1. 课堂实时监控（行为识别）—— ${data.behaviorRecognition.score}分
${data.behaviorRecognition.detail}

### 2. 学生即时反馈（小程序）—— ${data.studentFeedback.score}分
${data.studentFeedback.detail}

### 3. 同行听评课（双盲评审）—— ${data.peerReview.score}分
${data.peerReview.detail}

### 4. 督导专家反馈（权威诊断）—— ${data.expertFeedback.score}分
${data.expertFeedback.detail}

### 5. 教学信息员反馈（日常观察）—— ${data.infoReporter.score}分
${data.infoReporter.detail}

### 6. 课堂语音检测 —— ${data.voiceDetection.score}分
${data.voiceDetection.detail}

### 7. 新教师导师评价（定向指导）—— ${data.mentorEvaluation.score}分
${data.mentorEvaluation.detail}

---

## 二、综合评价

${targetName}在${timeLabel}教学中综合表现良好。七源数据融合分析显示：
- 优势方面：部分维度表现突出，可继续发挥
- 待改进方面：个别维度需关注提升

---

## 三、改进建议

1. 持续关注班级学生参与度变化趋势
2. 结合学生反馈优化教学内容和方式
3. 定期开展同行交流，借鉴优秀教学经验

---
*本简报由智评优教监控平台自动生成*
`;
};
