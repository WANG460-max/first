import React, { useState } from "react";
import ReactECharts from "echarts-for-react";
import { Row, Col, Card, Tag, Avatar, List, Tabs, Progress, Descriptions, Statistic, Table, Rate } from "antd";
import {
  UserOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  BookOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FilePptOutlined,
  EyeOutlined,
  FireOutlined,
  RiseOutlined,
  StarOutlined,
  CheckCircleOutlined,
  BarChartOutlined,
  TrophyOutlined,
  LikeOutlined,
  DislikeOutlined,
  AimOutlined,
} from "@ant-design/icons";

const CourseMonitor: React.FC = () => {
  const [selectedLesson, setSelectedLesson] = useState(2);

  const courseInfo = {
    name: "数据结构与算法",
    code: "CS2023001",
    teacher: "赵丽娜",
    title: "教授",
    dept: "计算机学院",
    classGroup: "计算机科学与技术5班1组5组",
    studentCount: 50,
    startDate: "2025-03-13",
    schedule: "22时28期课，22节理论课，6节实践课",
    completedRate: 17,
    totalLessons: 32,
    progress: 56,
  };

  const lessonList = [
    { date: "2025-05-23", sections: "1-2节", title: "综合楼8号1层301教室", status: "completed" },
    { date: "2025-05-25", sections: "1-2节", title: "综合楼8号1层301教室", status: "completed" },
    { date: "2025-05-26", sections: "3-4节", title: "综合楼6号1层105教室", status: "completed" },
    { date: "2025-05-30", sections: "1-2节", title: "综合楼A51层105教室", status: "completed" },
    { date: "2025-06-01", sections: "1-2节", title: "综合楼8号1层302教室", status: "completed" },
    { date: "2025-06-02", sections: "1-2节", title: "综合楼8号1层302教室", status: "active" },
    { date: "2025-06-03", sections: "3-4节", title: "综合楼8号3层302教室", status: "pending" },
    { date: "2025-06-05", sections: "1-2节", title: "综合楼8号3层302教室", status: "pending" },
    { date: "2025-06-09", sections: "1-2节", title: "综合楼8号1层301教室", status: "pending" },
    { date: "2025-06-12", sections: "1-2节", title: "综合楼8号1层301教室", status: "pending" },
    { date: "2025-06-13", sections: "1-2节", title: "综合楼6号1层105教室", status: "pending" },
    { date: "2025-06-16", sections: "3-4节", title: "综合楼8号3层302教室", status: "pending" },
    { date: "2025-06-19", sections: "1-2节", title: "综合楼A5层105教室", status: "pending" },
  ];

  const courseResources = [
    { name: "数据结构与算法.PPT", type: "ppt", icon: <FilePptOutlined style={{ color: "#fa541c" }} />, size: "2.3MB", downloads: 128 },
    { name: "《数据结构与算法》教学大纲.word", type: "word", icon: <FileWordOutlined style={{ color: "#3f7054" }} />, size: "1.1MB", downloads: 95 },
    { name: "计算机科学与技术专业教学资料.PPT", type: "ppt", icon: <FilePptOutlined style={{ color: "#fa541c" }} />, size: "5.4MB", downloads: 76 },
  ];

  const attendanceData = {
    labels: ["第1周", "第2周", "第3周", "第4周", "第5周", "第6周", "第7周", "第8周"],
    attendance: [98, 96, 94, 97, 92, 95, 93, 96],
    interaction: [65, 72, 68, 75, 70, 78, 82, 80],
  };

  const teachingPrepare = {
    homework: 3,
    experiment: 10,
    discussion: 3,
    quiz: 2,
    project: 1,
    categories: [
      { name: "课前备课", done: true },
      { name: "教学设计", done: true },
      { name: "实验指导书", done: true },
      { name: "课后作业布置", done: false },
    ],
  };

  const evaluationStats = {
    total: 78,
    avgScore: 4.5,
    distribution: [
      { label: "非常满意", count: 45, percent: 58, color: "#52c41a" },
      { label: "满意", count: 20, percent: 26, color: "#3f7054" },
      { label: "一般", count: 8, percent: 10, color: "#faad14" },
      { label: "较差", count: 3, percent: 4, color: "#ff7a45" },
      { label: "不满意", count: 2, percent: 2, color: "#ff4d4f" },
    ],
  };

  const gradeDistribution = [
    { range: "90-100", count: 12, color: "#52c41a" },
    { range: "80-89", count: 18, color: "#3f7054" },
    { range: "70-79", count: 10, color: "#faad14" },
    { range: "60-69", count: 7, color: "#ff7a45" },
    { range: "<60", count: 3, color: "#ff4d4f" },
  ];

  const goalAchievement = [
    { name: "课程目标1", value: 0.88, label: "理解数据结构基本概念" },
    { name: "课程目标2", value: 0.78, label: "掌握常用算法设计" },
    { name: "课程目标3", value: 0.70, label: "分析算法复杂度" },
    { name: "课程目标4", value: 0.90, label: "编程实现数据结构" },
  ];

  return (
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <span style={{ color: "#3f7054", cursor: "pointer", fontSize: 13 }}>课程列表</span>
          <span style={{ color: "#999", margin: "0 8px" }}>&gt;&gt;</span>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{courseInfo.name}</span>
        </div>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "#3f7054" }}>
          <BookOutlined style={{ marginRight: 8 }} />
          课程教学质量监控
        </h2>
      </div>

      <Row gutter={12}>
        {/* 左侧：课程列表 */}
        <Col span={4} style={{ display: "flex" }}>
          <Card title={<><BookOutlined /> {courseInfo.name}</>} size="small" style={{ flex: 1 }} bodyStyle={{ padding: 0, overflowY: "auto" }}>
            <List
              dataSource={lessonList}
              renderItem={(item, idx) => (
                <List.Item
                  onClick={() => setSelectedLesson(idx)}
                  style={{
                    padding: "8px 12px",
                    cursor: "pointer",
                    background: idx === selectedLesson ? "#f2f7f3" : item.status === "active" ? "#f0f9ff" : "transparent",
                    borderLeft: idx === selectedLesson ? "3px solid #3f7054" : "3px solid transparent",
                  }}
                >
                  <div style={{ width: "100%" }}>
                    <div style={{ fontSize: 12, fontWeight: idx === selectedLesson ? 600 : 400, marginBottom: 2 }}>
                      {item.status === "completed" && <CheckCircleOutlined style={{ color: "#52c41a", marginRight: 4 }} />}
                      {item.status === "active" && <FireOutlined style={{ color: "#3f7054", marginRight: 4 }} />}
                      {item.date} {item.sections}
                    </div>
                    <div style={{ fontSize: 11, color: "#999" }}>{item.title}</div>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 中间：主要信息 */}
        <Col span={13}>
          {/* 教师+课程基本信息 */}
          <Row gutter={12} style={{ marginBottom: 12 }}>
            <Col span={12}>
              <Card title={<><UserOutlined /> 教师基本信息</>} size="small" bodyStyle={{ padding: "8px 12px" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <Avatar size={48} icon={<UserOutlined />} style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 12 }}>
                    <div style={{ marginBottom: 4 }}><b>{courseInfo.teacher}</b> · <Tag color="blue" style={{ fontSize: 10 }}>{courseInfo.title}</Tag></div>
                    <div style={{ color: "#999" }}>省级名师 · 入职: 2019-02-12</div>
                    <div style={{ color: "#999" }}>教龄: 6年 · 当天: 第4节课</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col span={12}>
              <Card title={<><BookOutlined /> 课程基本信息</>} size="small" bodyStyle={{ padding: "8px 12px" }}>
                <div style={{ fontSize: 12, lineHeight: 2 }}>
                  <div>课程: <b>{courseInfo.name}</b></div>
                  <div>开课: {courseInfo.dept} · <Tag color="blue" style={{ fontSize: 10 }}>必修</Tag></div>
                  <div>学生: {courseInfo.studentCount}人 · 进度: <Tag color="processing" style={{ fontSize: 10 }}>已上{courseInfo.completedRate}/{courseInfo.totalLessons}课时</Tag></div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* 教学内容与出勤度 */}
          <Card title={<><BarChartOutlined /> 教学内容与教学日出勤度</>} size="small" style={{ marginBottom: 12 }}>
            <Row gutter={16}>
              <Col span={16}>
                <ReactECharts
                  option={{
                    tooltip: { trigger: "axis" },
                    legend: { data: ["出勤率", "互动率"], top: 0, textStyle: { fontSize: 11 } },
                    grid: { left: 35, right: 15, top: 30, bottom: 20 },
                    xAxis: { type: "category", boundaryGap: false, data: attendanceData.labels, axisLabel: { fontSize: 10 } },
                    yAxis: { type: "value", max: 100, axisLabel: { fontSize: 10, formatter: "{value}%" } },
                    series: [
                      { name: "出勤率", type: "line", smooth: true, data: attendanceData.attendance, lineStyle: { color: "#3f7054" }, itemStyle: { color: "#3f7054" }, areaStyle: { color: "rgba(63,112,84,0.1)" } },
                      { name: "互动率", type: "line", smooth: true, data: attendanceData.interaction, lineStyle: { color: "#52c41a" }, itemStyle: { color: "#52c41a" }, areaStyle: { color: "rgba(82,196,26,0.1)" } },
                    ],
                  }}
                  style={{ height: 220 }}
                />
              </Col>
              <Col span={8}>
                <div style={{ fontSize: 12, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <div style={{ fontWeight: 600, marginBottom: 12 }}>课程进度总览</div>
                  <Progress percent={courseInfo.progress} strokeColor={{ from: "#3f7054", to: "#52c41a" }} style={{ marginBottom: 16 }} />
                  <Table
                    size="small"
                    pagination={false}
                    dataSource={[
                      { key: 1, item: "已完成课时", value: courseInfo.completedRate },
                      { key: 2, item: "待授课时数", value: 10 },
                      { key: 3, item: "授课完成比例", value: `${courseInfo.progress}%` },
                      { key: 4, item: "实践环节完成", value: 4 },
                    ]}
                    columns={[
                      { title: "项目", dataIndex: "item", key: "item" },
                      { title: "数值", dataIndex: "value", key: "value", align: "right" as const },
                    ]}
                  />
                </div>
              </Col>
            </Row>
          </Card>

          {/* 课程资料 + 教学准备 */}
          <Row gutter={12}>
            <Col span={14}>
              <Card title={<><FileTextOutlined /> 课程资料</>} size="small">
                <List
                  size="small"
                  dataSource={courseResources}
                  renderItem={item => (
                    <List.Item style={{ padding: "6px 0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
                        <span style={{ fontSize: 18 }}>{item.icon}</span>
                        <span style={{ flex: 1, fontSize: 12 }}>{item.name}</span>
                        <Tag style={{ fontSize: 10 }}>{item.size}</Tag>
                        <span style={{ color: "#999", fontSize: 11 }}>下载{item.downloads}</span>
                      </div>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
            <Col span={10}>
              <Card title={<><CheckCircleOutlined /> 教学准备</>} size="small">
                <Row gutter={8} style={{ marginBottom: 8 }}>
                  {[
                    { label: "作业", value: teachingPrepare.homework, color: "#3f7054" },
                    { label: "实验", value: teachingPrepare.experiment, color: "#52c41a" },
                    { label: "讨论", value: teachingPrepare.discussion, color: "#faad14" },
                    { label: "测验", value: teachingPrepare.quiz, color: "#ff4d4f" },
                  ].map((item, i) => (
                    <Col span={6} key={i}>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 20, fontWeight: 700, color: item.color }}>{item.value}</div>
                        <div style={{ fontSize: 10, color: "#999" }}>{item.label}</div>
                      </div>
                    </Col>
                  ))}
                </Row>
                {teachingPrepare.categories.map((c, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, fontSize: 12 }}>
                    <CheckCircleOutlined style={{ color: c.done ? "#52c41a" : "#ccc" }} />
                    <span style={{ color: c.done ? "#333" : "#999" }}>{c.name}</span>
                  </div>
                ))}
              </Card>
            </Col>
          </Row>
        </Col>

        {/* 右侧：评课统计 + 学情分析 + 目标达成 */}
        <Col span={7}>
          {/* 评课数据统计 */}
          <Card title={<><StarOutlined /> 评课数据统计</>} size="small" style={{ marginBottom: 12 }}>
            <Row gutter={8} style={{ marginBottom: 8 }}>
              {[
                { label: "总评课平均分", value: courseInfo.completedRate ? 78 : 0 },
                { label: "督导评平均分", value: 70 },
                { label: "参评学生", value: `${evaluationStats.total}/${courseInfo.studentCount * 7}` },
                { label: "教师间互评", value: `22/362` },
              ].map((item, i) => (
                <Col span={12} key={i} style={{ marginBottom: 8 }}>
                  <div style={{ background: "#f8f9fa", borderRadius: 6, padding: "8px 10px", textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#3f7054" }}>{item.value}</div>
                    <div style={{ fontSize: 10, color: "#999" }}>{item.label}</div>
                  </div>
                </Col>
              ))}
            </Row>
          </Card>

          {/* 课程短评反馈分布 */}
          <Card title={<><LikeOutlined /> 课程短评结果反馈分布</>} size="small" style={{ marginBottom: 12 }}>
            <ReactECharts
              option={{
                tooltip: { trigger: "item" },
                series: [{
                  type: "pie",
                  radius: ["40%", "65%"],
                  center: ["50%", "50%"],
                  data: evaluationStats.distribution.map(d => ({ value: d.count, name: d.label, itemStyle: { color: d.color } })),
                  label: { show: true, fontSize: 10, formatter: "{b}\n{d}%" },
                  emphasis: { label: { fontWeight: 600 } },
                }],
                graphic: [{
                  type: "text", left: "center", top: "42%",
                  style: { text: `${evaluationStats.total}`, fill: "#333", fontSize: 20, fontWeight: 700, textAlign: "center" },
                }, {
                  type: "text", left: "center", top: "55%",
                  style: { text: "总评价", fill: "#999", fontSize: 10, textAlign: "center" },
                }],
              }}
              style={{ height: 180 }}
            />
          </Card>

          {/* 学情分析 - 成绩分布 */}
          <Card title={<><BarChartOutlined /> 学情分析</>} size="small" style={{ marginBottom: 12 }}>
            <ReactECharts
              option={{
                tooltip: { trigger: "axis" },
                grid: { left: 35, right: 10, top: 10, bottom: 25 },
                xAxis: { type: "category", data: gradeDistribution.map(d => d.range), axisLabel: { fontSize: 10 } },
                yAxis: { type: "value", axisLabel: { fontSize: 10 } },
                series: [{
                  type: "bar",
                  barWidth: 30,
                  data: gradeDistribution.map(d => ({ value: d.count, itemStyle: { color: d.color, borderRadius: [4, 4, 0, 0] } })),
                  label: { show: true, position: "top", fontSize: 11, fontWeight: 600 },
                }],
              }}
              style={{ height: 150 }}
            />
          </Card>

          {/* 课程目标达成度 */}
          <Card title={<><AimOutlined /> 课程目标达成度</>} size="small">
            {goalAchievement.map((item, idx) => (
              <div key={idx} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                  <span>{item.name}</span>
                  <span style={{ color: item.value >= 0.8 ? "#52c41a" : item.value >= 0.7 ? "#faad14" : "#ff4d4f", fontWeight: 600 }}>{(item.value * 100).toFixed(0)}%</span>
                </div>
                <Progress
                  percent={item.value * 100}
                  showInfo={false}
                  strokeColor={item.value >= 0.8 ? "#52c41a" : item.value >= 0.7 ? "#faad14" : "#ff4d4f"}
                  size="small"
                />
                <div style={{ fontSize: 10, color: "#999" }}>{item.label}</div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CourseMonitor;
