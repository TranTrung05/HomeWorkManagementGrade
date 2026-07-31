import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { listStudents } from '../api/student.api';
import { getClassificationSummary } from '../api/score.api';
import { listAuditLogs } from '../api/auditLog.api';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import DonutChart from '../components/DonutChart';

const CLASS_ORDER = ['Xuất sắc', 'Giỏi', 'Khá', 'Trung bình', 'Yếu'];
const CLASS_COLOR = {
  'Xuất sắc': '#22C55E',
  'Giỏi': '#3B82F6',
  'Khá': '#38BDF8',
  'Trung bình': '#F59E0B',
  'Yếu': '#EF4444',
};

function countFor(summary, label) {
  return summary.find((s) => s._id === label)?.count || 0;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [totalStudents, setTotalStudents] = useState(0);
  const [summary, setSummary] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [students, classSummary, logs] = await Promise.all([
          listStudents(),
          getClassificationSummary(),
          listAuditLogs({ limit: 3 }),
        ]);
        setTotalStudents(students.length);
        setSummary(classSummary.summary);
        setRecentLogs(logs.logs);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const totalClassified = summary.reduce((s, i) => s + i.count, 0);
  const pct = (label) =>
    totalClassified ? Math.round((countFor(summary, label) / totalClassified) * 100) : 0;

  return (
    <div className="screen">
      <Header title="GradeMaster" />
      <h1>Xin chào, {user?.fullName || 'Giáo viên'} 👋</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <p className="stat-label">Tổng SV</p>
          <p className="stat-value">{totalStudents}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Xuất sắc</p>
          <p className="stat-value" style={{ color: CLASS_COLOR['Xuất sắc'] }}>
            {countFor(summary, 'Xuất sắc')}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Giỏi</p>
          <p className="stat-value" style={{ color: CLASS_COLOR['Giỏi'] }}>
            {countFor(summary, 'Giỏi')}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Trung bình</p>
          <p className="stat-value" style={{ color: CLASS_COLOR['Trung bình'] }}>
            {countFor(summary, 'Trung bình')}
          </p>
        </div>
      </div>

      <div className="card">
        <h3>Phân loại học lực</h3>
        <p className="subtitle" style={{ margin: '0 0 12px' }}>
          Tỷ lệ phần trăm sinh viên theo xếp loại trong kỳ hiện tại.
        </p>
        {loading ? (
          <p>Đang tải...</p>
        ) : (
          <ul className="classification-list">
            {CLASS_ORDER.map((label) => (
              <li key={label}>
                <span className="dot" style={{ background: CLASS_COLOR[label] }} />
                {label}
                <span className="classification-pct">{pct(label)}%</span>
              </li>
            ))}
          </ul>
        )}
        <div className="donut-chart-center-wrapper">
          <DonutChart
            segments={CLASS_ORDER.map((label) => ({
              label,
              value: countFor(summary, label),
              color: CLASS_COLOR[label],
            }))}
            centerLabel="Tổng"
          />
        </div>
      </div>

      <div className="card">
        <h3>Hoạt động gần đây</h3>
        {recentLogs.length === 0 && <p>Chưa có hoạt động nào</p>}
        <ul className="activity-list">
          {recentLogs.map((log) => (
            <li key={log._id}>
              <strong>{log.action}</strong>
              {log.studentName && <span> của {log.studentName}</span>}
              {log.note && <span> — {log.note}</span>}
              <div className="activity-time">
                {new Date(log.createdAt).toLocaleString('vi-VN')}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <BottomNav active="dashboard" />
    </div>
  );
}