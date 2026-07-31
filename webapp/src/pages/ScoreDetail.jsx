import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getScore } from '../api/score.api';

export default function ScoreDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [score, setScore] = useState(null);

  useEffect(() => {
    getScore(id).then(setScore);
  }, [id]);

  if (!score) return <div className="screen">Đang tải...</div>;

  const rows = [
    { label: 'Điểm CC (Chuyên cần)', value: score.diligenceScore, max: 10 },
    { label: 'Điểm rèn luyện', value: score.trainingScore, max: 100 },
    { label: 'Điểm cuối kỳ', value: score.finalExamScore, max: 10 },
  ];

  const badgeClass =
    score.classification === 'Xuất sắc'
      ? 'badge badge-excellent'
      : score.classification === 'Giỏi'
      ? 'badge badge-good'
      : score.classification === 'Khá'
      ? 'badge badge-fair'
      : score.classification === 'Trung bình'
      ? 'badge badge-average'
      : 'badge badge-weak';

  return (
    <div className="screen">
      <button className="link-back" onClick={() => navigate(-1)}>
        ← Quay lại
      </button>

      <div className="student-item-left" style={{ marginBottom: 16 }}>
        <div className="avatar-placeholder large">{score.student?.fullName?.[0]?.toUpperCase()}</div>
        <div>
          <h1 style={{ margin: 0 }}>{score.student?.fullName}</h1>
          <p className="subtitle" style={{ margin: 0 }}>
            {score.student?.studentCode} • Lớp {score.student?.className}
          </p>
          <span className="subject-chip">Môn: {score.subject}</span>
        </div>
      </div>

      <div className="score-circle-wrapper">
        <div className="score-circle">{score.totalScore}</div>
        <span className={badgeClass}>{score.classification}</span>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>CHI TIẾT ĐIỂM</h3>
        {rows.map((r) => (
          <div key={r.label} className="progress-row">
            <div className="progress-row-header">
              <span>{r.label}</span>
              <span>
                {r.value}/{r.max}
              </span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${Math.min(100, ((r.value || 0) / r.max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
        <p className="update-time">
          Cập nhật lần cuối: {new Date(score.updatedAt).toLocaleString('vi-VN')}
        </p>
      </div>

      <button className="btn-primary" onClick={() => navigate(`/score-edit/${score._id}`)}>
        Sửa điểm
      </button>
    </div>
  );
}