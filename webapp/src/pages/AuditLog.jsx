import { useEffect, useState } from 'react';
import { listAuditLogs } from '../api/auditLog.api';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';

// Chỉ số/chuỗi/boolean mới an toàn để render trực tiếp ra <span> -
// object (vd: cả 1 document Score) sẽ làm React crash nếu render thẳng
function isPrimitive(value) {
  return value !== undefined && value !== null && typeof value !== 'object';
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listAuditLogs({ limit: 50 })
      .then((data) => setLogs(data.logs))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="screen-with-nav">
      <div className="screen-scroll-area">
        <Header title="GradeMaster" />
        <h1>Lịch sử chỉnh sửa điểm</h1>

        {loading && <p>Đang tải...</p>}

        <ul className="audit-list">
          {logs.map((log) => (
            <li key={log._id} className="audit-item">
              <div className="avatar-placeholder">
                {log.actor?.fullName?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="audit-content">
                <p className="audit-title">
                  <strong>{log.actor?.fullName || 'Hệ thống'}</strong> {log.action}
                  {log.studentName && (
                    <>
                      {' '}
                      của <strong>{log.studentName}</strong>
                    </>
                  )}
                </p>

                {isPrimitive(log.beforeValue) || isPrimitive(log.afterValue) ? (
                  <div className="audit-diff">
                    {isPrimitive(log.beforeValue) && (
                      <span className="audit-diff-before">{String(log.beforeValue)}</span>
                    )}
                    {isPrimitive(log.beforeValue) && <span className="audit-diff-arrow">→</span>}
                    <span className="audit-diff-after">{String(log.afterValue)}</span>
                  </div>
                ) : (
                  log.note && <p className="audit-note">{log.note}</p>
                )}

                <p className="audit-time">
                  {new Date(log.createdAt).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  - {new Date(log.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
            </li>
          ))}
          {!loading && logs.length === 0 && <p>Chưa có lịch sử chỉnh sửa</p>}
        </ul>
      </div>

      <BottomNav active="audit-log" />
    </div>
  );
}