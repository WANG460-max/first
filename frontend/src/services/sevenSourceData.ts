/**
 * 七源数据服务 —— 可复用的数据源，供教师模块、班级模块、督导管理等多个模块调用。
 * 当前为 Mock 实现，后续对接真实 API 只需替换本文件中的函数实现。
 *
 * 七源数据：
 *   1. 课堂行为评分 (behavior)
 *   2. 课堂语音分析评分 (voice)
 *   3. 学生评课反馈 (studentEval)
 *   4. 同行教师评课 (peerEval)
 *   5. 教学督导打分 (supervisorScore)
 *   6. 教学信息员评价 (infoReporter)
 *   7. 导师专项评价 (mentorEval)
 */

// ============================================================
// 类型定义
// ============================================================

export interface SevenDimensionScores {
  behavior: number;
  voice: number;
  studentEval: number;
  peerEval: number;
  supervisorScore: number;
  infoReporter: number;
  mentorEval: number;
}

export interface BehaviorDetail {
  category: string;      // 行为类别
  count: number;         // 出现次数
  ratio: number;         // 占比(%)
  trend: 'up' | 'down' | 'stable';
}

export interface ClassRoomData {
  id: string;
  className: string;       // 班级名
  college: string;         // 所属学院
  building: string;        // 教学楼
  room: string;            // 教室号
  courseName: string;      // 课程名
  teacherName: string;     // 教师名
  scores: SevenDimensionScores;
  behaviorDetails: BehaviorDetail[];
  voiceEmotion: string;    // 语音情感
  voiceFocusRate: number;  // 专注占比(%)
  ideologicalRate: number; // 思政达标率(%)
  ethicsRate: number;      // 师德合规率(%)
  highlights: string[];    // 亮点
  issues: string[];        // 问题
}

export interface CollegeSummary {
  name: string;
  avgScore: number;
  scores: SevenDimensionScores;
  classCount: number;
  excellentCount: number;
  problemCount: number;
  summary: string;
}

export interface BriefRecord {
  id: string;
  date: string;
  title: string;
  scope: 'college' | 'school';
  collegeName?: string;
  timeRange: string;
  content: string;
}

// ============================================================
// 常量
// ============================================================

export const DIMENSION_LABELS: { key: keyof SevenDimensionScores; label: string; color: string }[] = [
  { key: 'behavior', label: '课堂行为评分', color: '#3f7054' },
  { key: 'voice', label: '课堂语音分析评分', color: '#1890ff' },
  { key: 'studentEval', label: '学生评课反馈', color: '#722ed1' },
  { key: 'peerEval', label: '同行教师评课', color: '#52c41a' },
  { key: 'supervisorScore', label: '教学督导打分', color: '#fa8c16' },
  { key: 'infoReporter', label: '教学信息员评价', color: '#13c2c2' },
  { key: 'mentorEval', label: '导师专项评价', color: '#eb2f96' },
];

export const COLLEGE_LIST = [
  '计算机与人工智能学院', '商学院', '教育学院', '数学与统计学院',
  '外国语学院', '信息工程学院', '数据科学学院', '文学院',
];

export const TIME_RANGES = [
  { key: 'today', label: '今日' },
  { key: 'week', label: '本周' },
  { key: 'month', label: '近30天' },
  { key: 'semester', label: '本学期' },
] as const;

// ============================================================
// Mock 数据生成工具
// ============================================================

const seedFromStr = (s: string): number => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

const rng = (seed: number, base: number, range: number): number =>
  base + (seed % range);

// ============================================================
// 班级维度 Mock 数据
// ============================================================

const CLASS_ROOM_POOL: Omit<ClassRoomData, 'scores' | 'behaviorDetails' | 'voiceEmotion' | 'voiceFocusRate' | 'ideologicalRate' | 'ethicsRate' | 'highlights' | 'issues'>[] = [
  { id: 'c1', className: '软件工程1班', college: '计算机与人工智能学院', building: '教3楼', room: '101', courseName: '软件工程', teacherName: '王建华' },
  { id: 'c2', className: '计科2班', college: '计算机与人工智能学院', building: '教3楼', room: '203', courseName: '数据结构', teacherName: '李雪梅' },
  { id: 'c3', className: '人工智能1班', college: '计算机与人工智能学院', building: '教2楼', room: '305', courseName: '机器学习', teacherName: '赵丽娜' },
  { id: 'c4', className: '市营2班', college: '商学院', building: '教2楼', room: '301', courseName: '市场营销', teacherName: '陈伟东' },
  { id: 'c5', className: '会计1班', college: '商学院', building: '教4楼', room: '102', courseName: '财务管理', teacherName: '张明远' },
  { id: 'c6', className: '教育学1班', college: '教育学院', building: '教1楼', room: '201', courseName: '教育学原理', teacherName: '刘芳' },
  { id: 'c7', className: '英语3班', college: '外国语学院', building: '教5楼', room: '401', courseName: '综合英语', teacherName: '周丽华' },
  { id: 'c8', className: '数学1班', college: '数学与统计学院', building: '教3楼', room: '502', courseName: '高等数学', teacherName: '吴志强' },
  { id: 'c9', className: '网工2班', college: '信息工程学院', building: '教6楼', room: '103', courseName: '计算机网络', teacherName: '郑明' },
  { id: 'c10', className: '大数据1班', college: '数据科学学院', building: '教7楼', room: '202', courseName: '大数据分析', teacherName: '孙涛' },
  { id: 'c11', className: '计科1班', college: '计算机与人工智能学院', building: '教3楼', room: '105', courseName: '操作系统', teacherName: '杨帆' },
  { id: 'c12', className: '汉语言2班', college: '文学院', building: '教1楼', room: '303', courseName: '现代文学', teacherName: '林文静' },
];

const BEHAVIOR_CATEGORIES = ['玩手机', '举手回答', '低头', '讨论互动', '睡觉', '记笔记', '看黑板', '站立回答'];

function buildBehaviorDetails(seed: number): BehaviorDetail[] {
  const total = 200 + (seed % 100);
  let remaining = total;
  const details: BehaviorDetail[] = [];
  BEHAVIOR_CATEGORIES.forEach((cat, i) => {
    const count = i === BEHAVIOR_CATEGORIES.length - 1
      ? remaining
      : Math.floor((15 + (seed * (i + 3)) % 25) / 100 * total);
    remaining -= count;
    details.push({
      category: cat,
      count: Math.max(0, count),
      ratio: +((count / total) * 100).toFixed(1),
      trend: (seed + i) % 3 === 0 ? 'up' : (seed + i) % 3 === 1 ? 'down' : 'stable',
    });
  });
  return details;
}

/** 生成单个班级的完整七源数据 */
export function getClassRoomData(classroom: typeof CLASS_ROOM_POOL[number], weekOffset = 0): ClassRoomData {
  const seed = seedFromStr(classroom.id + classroom.className) + weekOffset * 7;
  const r = (base: number, range: number) => rng(seed, base, range);

  const scores: SevenDimensionScores = {
    behavior: r(70, 28),
    voice: r(72, 26),
    studentEval: r(68, 30),
    peerEval: r(75, 23),
    supervisorScore: r(73, 25),
    infoReporter: r(70, 28),
    mentorEval: r(72, 24),
  };

  const highlights: string[] = [];
  const issues: string[] = [];
  if (scores.behavior >= 85) highlights.push('课堂行为规范优秀');
  else if (scores.behavior < 75) issues.push('课堂行为评分偏低，需加强纪律管理');
  if (scores.voice >= 85) highlights.push('语音分析表现突出');
  else if (scores.voice < 75) issues.push('语音分析评分待提升');
  if (scores.studentEval >= 85) highlights.push('学生满意度高');
  if (scores.peerEval >= 85) highlights.push('同行评价优秀');

  const voiceFocusRate = r(60, 35);
  const ideologicalRate = r(65, 30);
  const ethicsRate = r(75, 25);

  return {
    ...classroom,
    scores,
    behaviorDetails: buildBehaviorDetails(seed),
    voiceEmotion: voiceFocusRate >= 85 ? '积极' : voiceFocusRate >= 70 ? '中性' : '消极',
    voiceFocusRate,
    ideologicalRate,
    ethicsRate,
    highlights: highlights.length > 0 ? highlights : ['整体表现中等，有提升空间'],
    issues: issues.length > 0 ? issues : ['暂无突出问题'],
  };
}

/** 获取所有班级数据 */
export function getAllClassRooms(weekOffset = 0): ClassRoomData[] {
  return CLASS_ROOM_POOL.map(c => getClassRoomData(c, weekOffset));
}

// ============================================================
// 学院维度 Mock 数据
// ============================================================

/** 根据班级数据汇总学院数据 */
export function getCollegeSummaries(classrooms: ClassRoomData[]): CollegeSummary[] {
  const map = new Map<string, ClassRoomData[]>();
  classrooms.forEach(c => {
    const arr = map.get(c.college) || [];
    arr.push(c);
    map.set(c.college, arr);
  });

  return Array.from(map.entries()).map(([name, list]) => {
    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const scores: SevenDimensionScores = {
      behavior: +avg(list.map(c => c.scores.behavior)).toFixed(1),
      voice: +avg(list.map(c => c.scores.voice)).toFixed(1),
      studentEval: +avg(list.map(c => c.scores.studentEval)).toFixed(1),
      peerEval: +avg(list.map(c => c.scores.peerEval)).toFixed(1),
      supervisorScore: +avg(list.map(c => c.scores.supervisorScore)).toFixed(1),
      infoReporter: +avg(list.map(c => c.scores.infoReporter)).toFixed(1),
      mentorEval: +avg(list.map(c => c.scores.mentorEval)).toFixed(1),
    };
    const avgScore = +avg(Object.values(scores) as number[]).toFixed(1);
    const excellentCount = list.filter(c => getAvgScore(c.scores) >= 85).length;
    const problemCount = list.filter(c => getAvgScore(c.scores) < 75).length;

    let summary = '';
    if (avgScore >= 85) summary = '学院整体教学质量优秀，七源数据各维度表现均衡，师生互动活跃。';
    else if (avgScore >= 80) summary = '学院教学质量良好，多数指标达标，部分维度有提升空间。';
    else if (avgScore >= 70) summary = '学院教学质量一般，需重点关注薄弱维度，加强教学管理。';
    else summary = '学院教学质量需改进，建议制定专项提升计划。';

    return { name, avgScore, scores, classCount: list.length, excellentCount, problemCount, summary };
  });
}

/** 获取全校汇总 */
export function getSchoolSummary(colleges: CollegeSummary[]) {
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const totalAvg = +avg(colleges.map(c => c.avgScore)).toFixed(1);
  return {
    totalAvg,
    totalColleges: colleges.length,
    totalClasses: colleges.reduce((s, c) => s + c.classCount, 0),
    excellentColleges: colleges.filter(c => c.avgScore >= 85).length,
    problemColleges: colleges.filter(c => c.avgScore < 75).length,
  };
}

// ============================================================
// 工具函数
// ============================================================

export function getAvgScore(scores: SevenDimensionScores): number {
  const vals = Object.values(scores) as number[];
  return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
}

export function getGrade(score: number): { text: string; color: string } {
  if (score >= 90) return { text: '优秀', color: '#52c41a' };
  if (score >= 80) return { text: '良好', color: '#3f7054' };
  if (score >= 70) return { text: '一般', color: '#faad14' };
  return { text: '需改进', color: '#ff4d4f' };
}

/** 获取优秀典型案例（评分最高的几个班级） */
export function getExcellentCases(classrooms: ClassRoomData[], topN = 3): ClassRoomData[] {
  return [...classrooms]
    .sort((a, b) => getAvgScore(b.scores) - getAvgScore(a.scores))
    .slice(0, topN);
}

/** 获取不良问题案例（评分最低的几个班级） */
export function getProblemCases(classrooms: ClassRoomData[], topN = 3): ClassRoomData[] {
  return [...classrooms]
    .sort((a, b) => getAvgScore(a.scores) - getAvgScore(b.scores))
    .slice(0, topN);
}

/** 按学院筛选 */
export function filterByCollege(classrooms: ClassRoomData[], college?: string): ClassRoomData[] {
  if (!college) return classrooms;
  return classrooms.filter(c => c.college === college);
}

/** 生成七源评分趋势数据（按日期） */
export function getScoreTrend(days: number, baseSeed = 42): { date: string; behavior: number; voice: number; studentEval: number; peerEval: number; supervisorScore: number; infoReporter: number; mentorEval: number }[] {
  const now = new Date();
  const result: ReturnType<typeof getScoreTrend> = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
    const seed = baseSeed + i;
    result.push({
      date: dateStr,
      behavior: rng(seed, 75, 22),
      voice: rng(seed + 1, 73, 24),
      studentEval: rng(seed + 2, 72, 25),
      peerEval: rng(seed + 3, 76, 20),
      supervisorScore: rng(seed + 4, 74, 23),
      infoReporter: rng(seed + 5, 71, 26),
      mentorEval: rng(seed + 6, 73, 22),
    });
  }
  return result;
}

/** 生成行为问题类型分布 */
export function getBehaviorDistribution(classrooms: ClassRoomData[]): { category: string; count: number }[] {
  const map = new Map<string, number>();
  classrooms.forEach(c => {
    c.behaviorDetails.forEach(d => {
      map.set(d.category, (map.get(d.category) || 0) + d.count);
    });
  });
  // 只取负向行为
  const negativeBehaviors = ['玩手机', '低头', '睡觉'];
  return negativeBehaviors.map(cat => ({ category: cat, count: map.get(cat) || 0 }));
}

// ============================================================
// 简报内容生成（Mock —— 后续替换为 API 调用或 AI 生成）
// ============================================================

export interface BriefGenerateConfig {
  scope: 'college' | 'school';
  collegeName?: string;
  timeMode: 'day' | 'week' | 'month';
  dateRange: string; // 显示用的时间范围文本
  exportFormat: 'pdf' | 'word';
}

/** 生成简报期号 */
let briefIssueCounter = 159;
export function getNextIssueNumber(): number {
  briefIssueCounter++;
  return briefIssueCounter;
}

/** 生成优秀案例的详细评价文本（模拟督导专家听课记录格式） */
function generateExcellentEvaluation(c: ClassRoomData): string {
  const avg = getAvgScore(c.scores);
  const dims = DIMENSION_LABELS.map(d => ({ ...d, score: c.scores[d.key] }));
  const topDims = [...dims].sort((a, b) => b.score - a.score).slice(0, 3);

  return `①教学目标明确，教学内容充实，重难点突出。课堂七源综合评分为${avg}分，评级为"${getGrade(avg).text}"。${topDims.map((d, i) => `${i === 0 ? '其中' : ''}"${d.label}"${d.score}分`).join('，')}，表现突出。

②教师备课充分，教学方法灵活多样。通过案例分析、小组讨论等多种教学形式，有效激发学生学习积极性。课堂语音检测显示教师表达清晰、情感积极，语音专注率达${c.voiceFocusRate}%。

③课堂管理规范，学生参与度高。学生前排就座积极，师生互动频繁，课堂气氛活跃。行为检测显示正面行为占比高，学生在课堂中展现出了较强的学习主动性。

班级管理情况良好。`;
}

/** 生成问题案例的详细评价文本 */
function generateProblemEvaluation(c: ClassRoomData): string {
  const avg = getAvgScore(c.scores);
  const worstDim = (Object.entries(c.scores) as [string, number][]).sort((a, b) => a[1] - b[1])[0];
  const dimLabel = DIMENSION_LABELS.find(d => d.key === worstDim[0])?.label || worstDim[0];
  const worstBehavior = [...c.behaviorDetails].sort((a, b) => b.count - a.count)[0];

  return `①该班级七源综合评分为${avg}分，评级为"${getGrade(avg).text}"，低于全校平均水平。其中"${dimLabel}"仅为${worstDim[1]}分，是主要薄弱维度。

②课堂行为检测显示，"${worstBehavior?.category || '非学习行为'}"行为出现${worstBehavior?.count || 0}次（占${worstBehavior?.ratio || 0}%），需要重点关注。${c.issues.join('；')}。

③建议任课教师加强课堂管理，增加互动环节设计，关注后排学生听课状态。建议将该班级纳入诊改追踪名单，定期反馈改进情况。`;
}

/** 根据配置动态生成简报文本（匹配正式教学督导简报模板格式） */
export function generateBriefContent(config: BriefGenerateConfig, classrooms: ClassRoomData[]): string {
  const scopeLabel = config.scope === 'school' ? '全校' : config.collegeName || '';
  const filtered = config.scope === 'college' && config.collegeName
    ? filterByCollege(classrooms, config.collegeName)
    : classrooms;

  const allAvg = filtered.length > 0
    ? +(filtered.reduce((s, c) => s + getAvgScore(c.scores), 0) / filtered.length).toFixed(1)
    : 0;

  const schoolAvg = classrooms.length > 0
    ? +(classrooms.reduce((s, c) => s + getAvgScore(c.scores), 0) / classrooms.length).toFixed(1)
    : 0;

  const excellent = getExcellentCases(filtered, 4);
  const problems = getProblemCases(filtered, 3);
  const collegeSummaries = getCollegeSummaries(filtered);

  // 总体数据
  const totalClasses = filtered.length;
  const excellentCount = filtered.filter(c => getAvgScore(c.scores) >= 85).length;
  const problemCount = filtered.filter(c => getAvgScore(c.scores) < 75).length;
  const goodCount = totalClasses - excellentCount - problemCount;

  const issueNum = getNextIssueNumber();
  const now = new Date();
  const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  const semester = now.getMonth() >= 8 ? `${now.getFullYear()}-${now.getFullYear() + 1}学年第1学期` : `${now.getFullYear() - 1}-${now.getFullYear()}学年第2学期`;

  // 维度平均分
  const dimAvgs = DIMENSION_LABELS.map(d => ({
    ...d,
    avg: filtered.length > 0 ? +(filtered.reduce((s, c) => s + c.scores[d.key], 0) / filtered.length).toFixed(1) : 0,
  }));

  // 整改建议
  const allIssues = new Set<string>();
  problems.forEach(p => p.issues.forEach(i => allIssues.add(i)));
  const suggestions: string[] = [];
  allIssues.forEach(issue => {
    if (issue.includes('纪律')) suggestions.push('加强课堂纪律管理，减少学生非学习行为，提升前排就坐率。');
    else if (issue.includes('互动') || issue.includes('参与')) suggestions.push('增加课堂互动提问环节，鼓励学生积极参与讨论，提升学生参与度。');
    else if (issue.includes('语音') || issue.includes('表达')) suggestions.push('优化教学语言表达，提升课堂感染力和吸引力。');
    else if (issue.includes('前排') || issue.includes('就坐')) suggestions.push('加强前排就坐率管理，营造良好学习氛围。');
    else suggestions.push(`针对"${issue}"制定专项改进措施，持续跟踪整改效果。`);
  });
  if (suggestions.length === 0) {
    suggestions.push('持续关注班级学生参与度变化趋势，定期分析七源数据。');
    suggestions.push('结合学生反馈优化教学内容和方式，提升教学质量。');
    suggestions.push('定期开展同行交流，借鉴优秀教学经验，共同提升。');
    suggestions.push('对教学评分较低的班级建立诊改追踪机制，定期反馈整改情况。');
  }

  return `
# 教学督导简报
## ${now.getFullYear()}年第${issueNum}期（总第${issueNum}期）
### 教学质量管理处 ${dateStr}
#### ${semester} ${config.dateRange}督导简报

---

## 一、教学督导总体情况

### （一）基本情况

本周期内，智评优教监控平台共覆盖${config.scope === 'school' ? `${collegeSummaries.length}个学院、` : ''}${totalClasses}个班级。七源数据（课堂行为识别、课堂语音分析、学生评课反馈、同行教师评课、教学督导打分、教学信息员评价、导师专项评价）融合分析显示：

- **综合评分**：${allAvg}分，评级为"${getGrade(allAvg).text}"
- **全校平均分**：${schoolAvg}分${allAvg >= schoolAvg ? '，高于全校平均水平' : '，低于全校平均水平，需重点关注'}
- **优秀班级（≥85分）**：${excellentCount}个，占比${totalClasses > 0 ? ((excellentCount / totalClasses) * 100).toFixed(1) : 0}%
- **良好班级（75-84分）**：${goodCount}个，占比${totalClasses > 0 ? ((goodCount / totalClasses) * 100).toFixed(1) : 0}%
- **需改进班级（<75分）**：${problemCount}个，占比${totalClasses > 0 ? ((problemCount / totalClasses) * 100).toFixed(1) : 0}%

### （二）七源数据各维度评分

${dimAvgs.map(d => `- **${d.label}**：${d.avg}分（${getGrade(d.avg).text}）`).join('\n')}

---

## 二、优秀典型案例

${excellent.length > 0 ? excellent.map((e, i) => {
  const avg = getAvgScore(e.scores);
  return `### ${i + 1}. ${e.college} · ${e.className}

**听课节次**：${config.dateRange} · **班级**：${e.className}
**教室**：${e.building}${e.room}室 · **课程**：${e.courseName}
**教师/辅导员**：${e.teacherName} · **所属学院**：${e.college}

七源综合评分：**${avg}分**（${getGrade(avg).text}）

${generateExcellentEvaluation(e)}
`;
}).join('\n---\n\n') : '暂无突出优秀案例。'}

---

## 三、不良问题案例

${problems.length > 0 ? problems.map((p, i) => {
  const avg = getAvgScore(p.scores);
  return `### ${i + 1}. ${p.college} · ${p.className}

**听课节次**：${config.dateRange} · **班级**：${p.className}
**教室**：${p.building}${p.room}室 · **课程**：${p.courseName}
**教师/辅导员**：${p.teacherName} · **所属学院**：${p.college}

七源综合评分：**${avg}分**（${getGrade(avg).text}）

${generateProblemEvaluation(p)}
`;
}).join('\n---\n\n') : '暂无突出问题案例。'}

---

## 四、督导整改意见与建议

${suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

${config.scope === 'school' ? `
此外，建议各学院充分利用七源数据做好教学质量监控工作：
- 一方面要关注整体教学质量趋势，及时发现共性问题；
- 另一方面要针对评分较低的班级和教师提供定向帮扶；
- 建立诊改追踪机制，定期反馈整改情况，形成"监测→诊断→改进→复查"的闭环管理。
` : ''}

---

## 五、数据可视化分析

> 以下为${config.dateRange}期间七源数据可视化图表，直观展示教学评分趋势、学院对比及班级能力雷达分析。
>
> **图表1**：七源评分趋势折线图——展示各维度评分在时间范围内的变化趋势。
>
> **图表2**：学院综合评分对比柱状图——展示各学院在关键维度上的横向对比。
>
> **图表3**：优秀与问题班级雷达图——七维度能力展示，直观对比优秀班级与需改进班级的差异。

<!-- CHART_PLACEHOLDER -->

---

## 六、数据统计速览

| 指标 | 数值 | 说明 |
|------|------|------|
| 覆盖范围 | ${config.scope === 'school' ? `${collegeSummaries.length}个学院` : scopeLabel} | ${config.scope === 'school' ? '全校' : '院级'}简报 |
| 覆盖班级数 | ${totalClasses}个 | |
| 综合平均分 | ${allAvg}分 | 评级：${getGrade(allAvg).text} |
| 优秀班级（≥85分） | ${excellentCount}个 | 占比${totalClasses > 0 ? ((excellentCount / totalClasses) * 100).toFixed(1) : 0}% |
| 需改进班级（<75分） | ${problemCount}个 | 占比${totalClasses > 0 ? ((problemCount / totalClasses) * 100).toFixed(1) : 0}% |
| 全校平均分 | ${schoolAvg}分 | 对比基准 |

---

> *本简报由智评优教监控平台基于七源数据（课堂行为识别、课堂语音分析、学生评课反馈、同行教师评课、教学督导打分、教学信息员评价、导师专项评价）自动生成。*
> *生成时间：${new Date().toLocaleString('zh-CN')}*
`;
}

// ============================================================
// 历史简报 localStorage 管理
// ============================================================

const STORAGE_KEY = 'supervision_brief_history';

export function loadBriefHistory(): BriefRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBriefToHistory(record: BriefRecord): void {
  const history = loadBriefHistory();
  history.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function deleteBriefFromHistory(id: string): void {
  const history = loadBriefHistory().filter(b => b.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function clearBriefHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// 初始化一些示例历史简报
export function initDemoBriefs(): void {
  const existing = loadBriefHistory();
  if (existing.length > 0) return;

  const demos: BriefRecord[] = [
    {
      id: 'demo-1',
      date: '2026-05-01',
      title: '2026年4月第4周督导简报',
      scope: 'school',
      timeRange: '2026年4月第4周',
      content: generateBriefContent(
        { scope: 'school', timeMode: 'week', dateRange: '2026年4月第4周', exportFormat: 'pdf' },
        getAllClassRooms(0)
      ),
    },
    {
      id: 'demo-2',
      date: '2026-04-25',
      title: '2026年4月第3周督导简报',
      scope: 'school',
      timeRange: '2026年4月第3周',
      content: generateBriefContent(
        { scope: 'school', timeMode: 'week', dateRange: '2026年4月第3周', exportFormat: 'pdf' },
        getAllClassRooms(1)
      ),
    },
    {
      id: 'demo-3',
      date: '2026-04-18',
      title: '计算机与人工智能学院4月第2周督导简报',
      scope: 'college',
      collegeName: '计算机与人工智能学院',
      timeRange: '2026年4月第2周',
      content: generateBriefContent(
        { scope: 'college', collegeName: '计算机与人工智能学院', timeMode: 'week', dateRange: '2026年4月第2周', exportFormat: 'pdf' },
        getAllClassRooms(2)
      ),
    },
  ];

  demos.forEach(b => saveBriefToHistory(b));
}
