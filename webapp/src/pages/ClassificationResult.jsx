import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listScores } from '../api/score.api';
import { listStudents, deleteStudent } from '../api/student.api';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import SwipeableRow from '../components/SwipeableRow';

const FILTERS = ['Tất cả', 'Xuất sắc', 'Giỏi', 'Khá', 'Trung bình', 'Yếu'];

const badgeClass = {
  'Xuất sắc': 'badge badge-excellent',
  'Giỏi': 'badge badge-good',
  'Khá': 'badge badge-fair',
  'Trung bình': 'badge badge-average',
  'Yếu': 'badge badge-weak',
};

export default function ClassificationResult() {
  const [students, setStudents] = useState([]);
  const [scores, setScores] = useState([]);
  const [filter, setFilter] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  function reload() {
    Promise.all([listStudents(), listScores()]).then(([s, sc]) => {
      setStudents(s);
      setScores(sc);
    });
  }

  useEffect(() => {
    reload();
  }, []);

  async function handleDeleteStudent(studentId) {
    const prevStudents = students;
    const prevScores = scores;
    setStudents((prev) => prev.filter((s) => s._id !== studentId));
    setScores((prev) => prev.filter((s) => s.student?._id !== studentId));
    try {
      await deleteStudent(studentId);
    } catch (err) {
      setStudents(prevStudents);
      setScores(prevScores);
      alert('Xóa thất bại: ' + (err.response?.data?.message || 'Lỗi không xác định'));
    }
  }

  const search_ = search.trim().toLowerCase();

  // Ghép mỗi sinh viên với TẤT CẢ điểm theo môn của họ (có thể 0, 1, hoặc nhiều môn)
  const studentsWithScores = students
    .filter(
      (s) =>
        !search_ ||
        s.fullName.toLowerCase().includes(search_) ||
        s.studentCode.toLowerCase().includes(search_)
    )
    .map((student) => ({
      student,
      scores: scores.filter((sc) => sc.student?._id === student._id),
    }))
    .filter(({ scores: studentScores }) => {
      if (filter === 'Tất cả') return true;
      return studentScores.some((sc) => sc.classification === filter);
    });

  // Nhóm theo lớp
  const groupedByClass = studentsWithScores.reduce((acc, item) => {
    const cls = item.student.className || 'Chưa xếp lớp';
    if (!acc[cls]) acc[cls] = [];
    acc[cls].push(item);
    return acc;
  }, {});
  const classNames = Object.keys(groupedByClass).sort();

  return (
    <div className="screen">
      <Header title="GradeMaster" />

      <div className="grades-top-row">
        <h1 style={{ margin: 0 }}>Xếp loại sinh viên</h1>
        <button className="fab-add-btn" onClick={() => navigate('/score-entry')} aria-label="Thêm điểm mới">
          +
        </button>
      </div>

      <input
        type="text"
        placeholder="Tìm kiếm sinh viên..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="filter-row">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={filter === f ? 'chip chip-active' : 'chip'}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <p className="swipe-hint"> Vuốt sang trái/phải trên 1 sinh viên để xóa hoàn toàn (kèm điểm)</p>

      {classNames.map((cls) => (
        <div key={cls} className="class-group">
          <h3 className="class-group-title">Lớp {cls}</h3>
          <ul className="score-list">
            {groupedByClass[cls].map(({ student, scores: studentScores }) => (
              <SwipeableRow
                key={student._id}
                onDelete={() => {
                  if (
                    window.confirm(
                      `Xóa hoàn toàn sinh viên "${student.fullName}"? Toàn bộ điểm của sinh viên này cũng sẽ bị xóa.`
                    )
                  ) {
                    handleDeleteStudent(student._id);
                  }
                }}
                onClick={() => {
                  if (studentScores.length > 0) {
                    navigate(`/score-detail/${studentScores[0]._id}`);
                  } else {
                    navigate('/score-entry', { state: { presetStudentId: student._id } });
                  }
                }}
              >
                <li className="score-item">
                  <div className="student-item-left">
                    <div className="avatar-placeholder">{student.fullName?.[0]?.toUpperCase()}</div>
                    <div>
                      <p className="student-name">{student.fullName}</p>
                      <p className="student-code">{student.studentCode}</p>
                    </div>
                  </div>

                  {studentScores.length === 0 ? (
                    <span className="badge badge-no-score">Chưa có điểm</span>
                  ) : (
                    <div className="score-subjects-col">
                      {studentScores.map((sc) => (
                        <div key={sc._id} className="score-subject-row">
                          <span className="score-subject-label">{sc.subject}</span>
                          <span className="score-number">{sc.totalScore}</span>
                          <span className={badgeClass[sc.classification]}>{sc.classification}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              </SwipeableRow>
            ))}
          </ul>
        </div>
      ))}

      {classNames.length === 0 && <p>Không có dữ liệu</p>}

      <BottomNav active="grades" />
    </div>
  );
}