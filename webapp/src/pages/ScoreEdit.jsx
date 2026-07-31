import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getScore, updateScore } from '../api/score.api';

function calcExpectedTotal(diligence, training, finalExam) {
  const d = Number(diligence) || 0;
  const t = Number(training) || 0;
  const f = Number(finalExam) || 0;
  return Number((d * 0.1 + (t / 10) * 0.2 + f * 0.7).toFixed(2));
}

export default function ScoreEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [subject, setSubject] = useState('');
  const [diligenceScore, setDiligenceScore] = useState('');
  const [trainingScore, setTrainingScore] = useState('');
  const [finalExamScore, setFinalExamScore] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getScore(id).then((score) => {
      setStudent(score.student);
      setSubject(score.subject);
      setDiligenceScore(score.diligenceScore);
      setTrainingScore(score.trainingScore);
      setFinalExamScore(score.finalExamScore);
      setLoading(false);
    });
  }, [id]);

  const expectedTotal = calcExpectedTotal(diligenceScore, trainingScore, finalExamScore);

  async function handleSave() {
    setError('');
    setSaving(true);
    try {
      await updateScore(id, {
        diligenceScore: Number(diligenceScore) || 0,
        trainingScore: Number(trainingScore) || 0,
        finalExamScore: Number(finalExamScore) || 0,
      });
      setMessage('Cập nhật thành công!');
      setTimeout(() => navigate(`/score-detail/${id}`), 800);
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="screen">Đang tải...</div>;

  return (
    <div className="screen">
      <button className="link-back" onClick={() => navigate(-1)}>
        ← Quay lại
      </button>
      <h1>Sửa điểm</h1>

      <div className="card">
        <div className="student-item-left" style={{ marginBottom: 12 }}>
          <div className="avatar-placeholder">{student?.fullName?.[0]?.toUpperCase()}</div>
          <div>
            <h3 style={{ margin: 0 }}>{student?.fullName}</h3>
            <p className="student-code" style={{ margin: 0 }}>
              MSV: {student?.studentCode}
            </p>
          </div>
        </div>
        <span className="subject-chip">Môn: {subject}</span>

        <label>Điểm CC (Chuyên cần) — thang 0-10</label>
        <input
          type="number"
          min="0"
          max="10"
          value={diligenceScore}
          onChange={(e) => setDiligenceScore(e.target.value)}
        />
        <label>Điểm rèn luyện — thang 0-100</label>
        <input
          type="number"
          min="0"
          max="100"
          value={trainingScore}
          onChange={(e) => setTrainingScore(e.target.value)}
        />
        <label>Điểm cuối kỳ — thang 0-10</label>
        <input
          type="number"
          min="0"
          max="10"
          value={finalExamScore}
          onChange={(e) => setFinalExamScore(e.target.value)}
        />

        <div className="expected-total-box">
          <p className="expected-total-label">Tổng điểm dự kiến</p>
          <p className="expected-total-value">{expectedTotal}</p>
        </div>

        {error && <p className="error-text">{error}</p>}
        {message && <p className="info-text">{message}</p>}

        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Đang lưu...' : 'Cập nhật điểm'}
        </button>
      </div>
    </div>
  );
}