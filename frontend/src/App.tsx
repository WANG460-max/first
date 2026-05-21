import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Detection from './pages/Detection';
import Statistics from './pages/Statistics';
import Settings from './pages/Settings';
import BigScreen from './pages/BigScreen';
import ClassManage from './pages/ClassManage';
import Supervisor from './pages/Supervisor';
import SupervisorExpert from './pages/SupervisorExpert';
import InfoReporter from './pages/InfoReporter';
import ClassroomMonitor from './pages/ClassroomMonitor';
import CourseMonitor from './pages/CourseMonitor';
import TeacherManage from './pages/TeacherManage';
import AIDiagnosis from './pages/AIDiagnosis';
import AlertCenter from './pages/AlertCenter';
import ClassObservation from './pages/ClassObservation';
import VoiceEmotion from './pages/VoiceEmotion';
import ObservationRecords from './pages/user/ObservationRecords';
import MentorManage from './pages/user/MentorManage';
import BriefManage from './pages/supervision/BriefManage';
import BriefGenerate from './pages/supervision/BriefGenerate';
import CaseLibrary from './pages/supervision/CaseLibrary';
import SupervisionManage from './pages/supervision/SupervisionManage';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* 独立全屏大屏路由（不嵌套MainLayout，无侧边栏/Header） */}
        <Route path="/bigscreen-fullscreen" element={<BigScreen fullscreen />} />
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/bigscreen" replace />} />

          {/* 主菜单 */}
          <Route path="bigscreen" element={<BigScreen />} />
          <Route path="teacher-manage" element={<TeacherManage />} />
          <Route path="class" element={<ClassManage />} />

          {/* 督导管理 */}
          <Route path="supervisor-expert" element={<SupervisorExpert />} />
          <Route path="class-observation" element={<ClassObservation />} />
          <Route path="alert-center" element={<AlertCenter />} />
          <Route path="supervision/manage" element={<SupervisionManage />} />
          <Route path="supervision/briefs" element={<BriefManage />} />
          <Route path="supervision/brief-generate" element={<BriefGenerate />} />
          <Route path="supervision/case-library" element={<CaseLibrary />} />

          {/* 教学信息管理 */}
          <Route path="supervisor" element={<Supervisor />} />
          <Route path="info-reporter" element={<InfoReporter />} />
          <Route path="user/mentor" element={<MentorManage />} />
          <Route path="user/observation" element={<ObservationRecords />} />

          {/* 保留子页面路由（通过教师/班级管理内部Tab访问） */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="classroom-monitor" element={<ClassroomMonitor />} />
          <Route path="course-monitor" element={<CourseMonitor />} />
          <Route path="statistics" element={<Statistics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="supervisor-expert-review" element={<SupervisorExpert />} />

          {/* 旧AI模块路径重定向到教师管理（保留直接访问能力） */}
          <Route path="detection" element={<Detection />} />
          <Route path="ai-diagnosis" element={<AIDiagnosis />} />
          <Route path="voice-emotion" element={<VoiceEmotion />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
