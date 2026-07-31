import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { listStudents, createStudent } from '../api/student.api';
import { createScore, listScores } from '../api/score.api';

// Công thức tính điểm dự kiến - PHẢI khớp với backend/src/models/Score.js (pre-save hook)
// finalScore = (cc * 0.1) + ((rl / 10) * 0.2) + (ck * 0.7)
function calcExpectedTotal(diligence, training, finalExam) {
  const d = Number(diligence) || 0;
  const t = Number(training) || 0;
  const f = Number(finalExam) || 0;
  return Number((d * 0.1 + (t / 10) * 0.2 + f * 0.7).toFixed(2));
}

export default function ScoreEntry() {
  const navigate = useNavigate();
  const location = useLocation();
  const presetStudentId = location.state?.presetStudentId;
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentScores, setStudentScores] = useState([]); // các môn đã có điểm của SV đang chọn
  const [subject, setSubject] = useState('Toán');
  const [diligenceScore, setDiligenceScore] = useState('');
  const [trainingScore, setTrainingScore] = useState('');
  const [finalExamScore, setFinalExamScore] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Form thêm sinh viên mới
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudentCode, setNewStudentCode] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newAcademicYear, setNewAcademicYear] = useState('1');
  const [newTerm, setNewTerm] = useState('1');
  const [addingStudent, setAddingStudent] = useState(false);
  const [addStudentError, setAddStudentError] = useState('');

  function reloadStudents() {
    return listStudents({ search }).then(setStudents);
  }

  useEffect(() => {
    reloadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Nếu được điều hướng tới từ 1 sinh viên "chưa có điểm" ở trang Grades -> tự chọn luôn
  useEffect(() => {
    if (presetStudentId && students.length > 0 && !selectedStudent) {
      const found = students.find((s) => s._id === presetStudentId);
      if (found) setSelectedStudent(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetStudentId, students]);

  // Khi chọn 1 sinh viên -> tải danh sách các môn đã có điểm của họ
  useEffect(() => {
    if (!selectedStudent) {
      setStudentScores([]);
      return;
    }
    listScores({ studentId: selectedStudent._id }).then(setStudentScores);
  }, [selectedStudent]);

  // Đang nhập MÔN nào -> nếu môn đó đã có điểm rồi thì tự điền lại điểm cũ để sửa,
  // thay vì để trống làm người dùng tưởng chưa có điểm (bug đã gặp trước đó)
  const existingScoreForSubject = studentScores.find(
    (s) => s.subject.trim().toLowerCase() === subject.trim().toLowerCase()
  );

  useEffect(() => {
    if (existingScoreForSubject) {
      setDiligenceScore(existingScoreForSubject.diligenceScore);
      setTrainingScore(existingScoreForSubject.trainingScore);
      setFinalExamScore(existingScoreForSubject.finalExamScore);
    } else {
      setDiligenceScore('');
      setTrainingScore('');
      setFinalExamScore('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingScoreForSubject?._id, selectedStudent?._id]);

  const expectedTotal = calcExpectedTotal(diligenceScore, trainingScore, finalExamScore);

  async function handleSave() {
    if (!selectedStudent || !subject) {
      setError('Vui lòng chọn sinh viên và môn học');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await createScore({
        student: selectedStudent._id,
        subject,
        diligenceScore: Number(diligenceScore) || 0,
        trainingScore: Number(trainingScore) || 0,
        finalExamScore: Number(finalExamScore) || 0,
      });
      setMessage('Lưu thành công!');
      setTimeout(() => navigate('/classification'), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Lưu điểm thất bại');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddStudent(e) {
    e.preventDefault();
    setAddStudentError('');
    if (!newStudentCode || !newStudentName || !newClassName) {
      setAddStudentError('Vui lòng nhập đủ MSV, họ tên, lớp');
      return;
    }
    setAddingStudent(true);
    try {
      const student = await createStudent({
        studentCode: newStudentCode,
        fullName: newStudentName,
        className: newClassName,
        academicYear: Number(newAcademicYear),
        term: Number(newTerm),
      });
      await reloadStudents();
      setSelectedStudent(student);
      setShowAddStudent(false);
      setNewStudentCode('');
      setNewStudentName('');
      setNewClassName('');
      setNewAcademicYear('1');
      setNewTerm('1');
    } catch (err) {
      setAddStudentError(err.response?.data?.message || 'Thêm sinh viên thất bại');
    } finally {
      setAddingStudent(false);
    }
  }

  return (
    <div className="screen">
      <button className="link-back" onClick={() => navigate('/classification')}>
        ← Quay lại
      </button>
      <h1>Nhập điểm</h1>

      <input
        type="text"
        placeholder="Tìm kiếm sinh viên..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button className="btn-outline" onClick={() => setShowAddStudent((v) => !v)}>
        {showAddStudent ? '✕ Đóng' : '+ Thêm sinh viên mới'}
      </button>

      {showAddStudent && (
        <form onSubmit={handleAddStudent} className="form card">
          <input
            type="text"
            placeholder="Mã số sinh viên (vd: SV00811)"
            value={newStudentCode}
            onChange={(e) => setNewStudentCode(e.target.value)}
          />
          <input
            type="text"
            placeholder="Họ và tên"
            value={newStudentName}
            onChange={(e) => setNewStudentName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Lớp (vd: 10A1)"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label>Năm thứ</label>
              <select value={newAcademicYear} onChange={(e) => setNewAcademicYear(e.target.value)}>
                {[1, 2, 3, 4].map((y) => (
                  <option key={y} value={y}>
                    Năm {y}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label>Học kỳ</label>
              <select value={newTerm} onChange={(e) => setNewTerm(e.target.value)}>
                {[1, 2, 3].map((t) => (
                  <option key={t} value={t}>
                    Học kỳ {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {addStudentError && <p className="error-text">{addStudentError}</p>}
          <button type="submit" className="btn-primary" disabled={addingStudent}>
            {addingStudent ? 'Đang thêm...' : 'Thêm sinh viên'}
          </button>
        </form>
      )}

      <ul className="student-list">
        {students.map((s) => (
          <li
            key={s._id}
            className={selectedStudent?._id === s._id ? 'student-item selected' : 'student-item'}
            onClick={() => setSelectedStudent(s)}
          >
            <div className="student-item-left">
              <div className="avatar-placeholder">{s.fullName?.[0]?.toUpperCase()}</div>
              <div>
                <p className="student-name">{s.fullName}</p>
                <p className="student-code">{s.studentCode}</p>
              </div>
            </div>
          </li>
        ))}
        {students.length === 0 && <p>Không tìm thấy sinh viên</p>}
      </ul>

      {selectedStudent && (
        <div className="card">
          <div className="student-item-left" style={{ marginBottom: 12 }}>
            <div className="avatar-placeholder">{selectedStudent.fullName?.[0]?.toUpperCase()}</div>
            <div>
              <h3 style={{ margin: 0 }}>{selectedStudent.fullName}</h3>
              <p className="student-code" style={{ margin: 0 }}>
                MSV: {selectedStudent.studentCode}
              </p>
            </div>
          </div>

          {studentScores.length > 0 && (
            <div className="existing-subjects-hint">
              Đã có điểm môn: {studentScores.map((s) => s.subject).join(', ')}
            </div>
          )}

          <label>Môn học</label>
          <input
            type="text"
            placeholder="Môn học"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          {existingScoreForSubject && (
            <p className="info-text" style={{ margin: '4px 0' }}>
              Môn này đã có điểm - đang SỬA lại điểm cũ, không tạo bản ghi mới
            </p>
          )}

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
            <p className="expected-total-note">Dựa trên trọng số môn học hiện tại</p>
          </div>

          {error && <p className="error-text">{error}</p>}
          {message && <p className="info-text">{message}</p>}

          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Đang lưu...' : existingScoreForSubject ? 'Cập nhật điểm' : 'Lưu điểm'}
          </button>
        </div>
      )}
    </div>
  );
}