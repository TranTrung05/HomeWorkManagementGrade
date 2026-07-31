const Student = require("../models/Student");
const Score = require("../models/Score");
const AuditLog = require("../models/AuditLog");

// GET /api/students?search=&className=&semester=
exports.listStudents = async (req, res, next) => {
  try {
    const { search, className, semester } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { studentCode: { $regex: search, $options: "i" } },
      ];
    }
    if (className) filter.className = className;
    if (semester) filter.semester = semester;

    const students = await Student.find(filter).sort({ fullName: 1 });
    res.json({ students });
  } catch (err) {
    next(err);
  }
};

// GET /api/students/:id
exports.getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student)
      return res.status(404).json({ message: "Không tìm thấy sinh viên" });
    res.json({ student });
  } catch (err) {
    next(err);
  }
};

// POST /api/students
exports.createStudent = async (req, res, next) => {
  try {
    const { studentCode, fullName, className, academicYear, term, avatarUrl } =
      req.body;
    if (!studentCode || !fullName || !className || !academicYear || !term) {
      return res
        .status(400)
        .json({
          message:
            "studentCode, fullName, className, academicYear, term là bắt buộc",
        });
    }

    const semester = `Năm ${academicYear} - Học kỳ ${term} - Lớp ${className}`;

    const student = await Student.create({
      studentCode,
      fullName,
      className,
      academicYear,
      term,
      semester,
      avatarUrl,
    });
    res.status(201).json({ student });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "Mã sinh viên đã tồn tại trong học kỳ này" });
    }
    next(err);
  }
};

// PUT /api/students/:id
exports.updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student)
      return res.status(404).json({ message: "Không tìm thấy sinh viên" });
    res.json({ student });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/students/:id
// Xóa hoàn toàn sinh viên khỏi database, kèm cascade xóa toàn bộ điểm liên quan
// (Audit Log được giữ lại vì đã lưu tách riêng studentName/studentCode - không phụ thuộc Student còn tồn tại hay không)
exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student)
      return res.status(404).json({ message: "Không tìm thấy sinh viên" });

    const { deletedCount } = await Score.deleteMany({ student: student._id });

    await AuditLog.create({
      actor: req.user.id,
      action: "đã xóa sinh viên",
      targetType: "Student",
      targetId: student._id,
      studentName: student.fullName,
      studentCode: student.studentCode,
      note: `Đã xóa ${deletedCount} bản ghi điểm liên quan`,
    });

    res.json({ message: "Đã xóa sinh viên", deletedScoresCount: deletedCount });
  } catch (err) {
    next(err);
  }
};
