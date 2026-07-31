const Score = require("../models/Score");
const AuditLog = require("../models/AuditLog");
const Student = require("../models/Student");

// Nhãn tiếng Việt cho từng trường điểm - dùng khi ghi Audit Log
const FIELD_LABELS = {
  diligenceScore: "CC",
  trainingScore: "Rèn luyện",
  finalExamScore: "Cuối kỳ",
};

// Helper dùng chung: so sánh trước/sau, chỉ ghi audit log cho trường THỰC SỰ thay đổi
async function logScoreFieldChanges({
  actor,
  score,
  studentDoc,
  before,
  after,
  actionPrefix,
}) {
  const changedFields = Object.keys(FIELD_LABELS).filter(
    (field) => before[field] !== after[field],
  );
  if (changedFields.length === 0) return;

  await AuditLog.insertMany(
    changedFields.map((field) => ({
      actor,
      action: `${actionPrefix} ${FIELD_LABELS[field]}`,
      targetType: "Score",
      targetId: score._id,
      studentName: studentDoc?.fullName || "",
      studentCode: studentDoc?.studentCode || "",
      fieldLabel: FIELD_LABELS[field],
      beforeValue: before[field] === undefined ? "—" : before[field],
      afterValue: after[field],
      note: `${before[field] === undefined ? "—" : before[field]} → ${after[field]}`,
    })),
  );
}

// GET /api/scores?studentId=&subject=
exports.listScores = async (req, res, next) => {
  try {
    const { studentId, subject } = req.query;
    const filter = {};
    if (studentId) filter.student = studentId;
    if (subject) filter.subject = subject;

    const scores = await Score.find(filter)
      .populate("student", "studentCode fullName className avatarUrl")
      .sort({ createdAt: -1 });

    res.json({ scores });
  } catch (err) {
    next(err);
  }
};

// GET /api/scores/:id  -> dùng cho màn "Student Score Detail"
exports.getScore = async (req, res, next) => {
  try {
    const score = await Score.findById(req.params.id).populate("student");
    if (!score) return res.status(404).json({ message: "Không tìm thấy điểm" });
    res.json({ score });
  } catch (err) {
    next(err);
  }
};

// POST /api/scores  -> dùng cho "Score Entry Form" (Lưu điểm)
// Tự UPSERT: nếu sinh viên này ĐÃ có điểm cho đúng môn học này rồi -> CẬP NHẬT bản ghi cũ
// (không tạo bản ghi mới) - tránh tình trạng nhập lại cùng 1 môn tạo ra 2 điểm trùng nhau.
exports.createScore = async (req, res, next) => {
  try {
    const { student, subject, diligenceScore, trainingScore, finalExamScore } =
      req.body;
    if (!student || !subject) {
      return res
        .status(400)
        .json({ message: "student và subject là bắt buộc" });
    }

    const studentDoc = await Student.findById(student);
    if (!studentDoc)
      return res.status(404).json({ message: "Không tìm thấy sinh viên" });

    const existing = await Score.findOne({ student, subject });

    if (existing) {
      // Đã có điểm môn này rồi -> cập nhật thay vì tạo mới
      const before = {
        diligenceScore: existing.diligenceScore,
        trainingScore: existing.trainingScore,
        finalExamScore: existing.finalExamScore,
      };
      existing.diligenceScore = diligenceScore;
      existing.trainingScore = trainingScore;
      existing.finalExamScore = finalExamScore;
      existing.updatedBy = req.user.id;
      await existing.save();

      const after = {
        diligenceScore: existing.diligenceScore,
        trainingScore: existing.trainingScore,
        finalExamScore: existing.finalExamScore,
      };
      await logScoreFieldChanges({
        actor: req.user.id,
        score: existing,
        studentDoc,
        before,
        after,
        actionPrefix: "đã sửa điểm",
      });

      return res.status(200).json({ score: existing, wasUpdated: true });
    }

    // Chưa có điểm môn này -> tạo mới
    const score = await Score.create({
      student,
      subject,
      diligenceScore,
      trainingScore,
      finalExamScore,
      updatedBy: req.user.id,
    });

    await logScoreFieldChanges({
      actor: req.user.id,
      score,
      studentDoc,
      before: {},
      after: {
        diligenceScore: score.diligenceScore,
        trainingScore: score.trainingScore,
        finalExamScore: score.finalExamScore,
      },
      actionPrefix: "đã nhập điểm",
    });

    res.status(201).json({ score, wasUpdated: false });
  } catch (err) {
    // Trường hợp hiếm: 2 request cùng lúc cùng tạo 1 cặp student+subject -> vi phạm unique index
    if (err.code === 11000) {
      return res
        .status(409)
        .json({
          message:
            "Môn học này đã có điểm, vui lòng tải lại và sửa điểm thay vì tạo mới",
        });
    }
    next(err);
  }
};

// PUT /api/scores/:id -> dùng cho "Cập nhật" điểm, tự ghi Audit Log chi tiết theo từng trường
exports.updateScore = async (req, res, next) => {
  try {
    const oldScore = await Score.findById(req.params.id).populate("student");
    if (!oldScore)
      return res.status(404).json({ message: "Không tìm thấy điểm" });

    const studentDoc = oldScore.student;
    const before = {
      diligenceScore: oldScore.diligenceScore,
      trainingScore: oldScore.trainingScore,
      finalExamScore: oldScore.finalExamScore,
    };

    const { diligenceScore, trainingScore, finalExamScore, subject } = req.body;
    if (diligenceScore !== undefined) oldScore.diligenceScore = diligenceScore;
    if (trainingScore !== undefined) oldScore.trainingScore = trainingScore;
    if (finalExamScore !== undefined) oldScore.finalExamScore = finalExamScore;
    if (subject !== undefined) oldScore.subject = subject;
    oldScore.updatedBy = req.user.id;

    await oldScore.save(); // pre('save') sẽ tự tính lại totalScore + classification

    const after = {
      diligenceScore: oldScore.diligenceScore,
      trainingScore: oldScore.trainingScore,
      finalExamScore: oldScore.finalExamScore,
    };

    await logScoreFieldChanges({
      actor: req.user.id,
      score: oldScore,
      studentDoc,
      before,
      after,
      actionPrefix: "đã sửa điểm",
    });

    res.json({ score: oldScore });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/scores/:id
exports.deleteScore = async (req, res, next) => {
  try {
    const score = await Score.findByIdAndDelete(req.params.id).populate(
      "student",
    );
    if (!score) return res.status(404).json({ message: "Không tìm thấy điểm" });

    await AuditLog.create({
      actor: req.user.id,
      action: "đã xóa điểm",
      targetType: "Score",
      targetId: score._id,
      studentName: score.student?.fullName || "",
      studentCode: score.student?.studentCode || "",
      note: `Môn ${score.subject} - Tổng điểm: ${score.totalScore} - Xếp loại: ${score.classification}`,
    });

    res.json({ message: "Đã xóa điểm" });
  } catch (err) {
    next(err);
  }
};

// GET /api/scores/classification-summary -> dùng cho biểu đồ tròn "Phân loại học lực" ở Dashboard
// Đếm theo SỐ SINH VIÊN DUY NHẤT (không đếm theo số bản ghi điểm) - nếu 1 sinh viên có
// điểm nhiều môn, chỉ tính xếp loại của môn được cập nhật GẦN NHẤT của sinh viên đó.
exports.getClassificationSummary = async (req, res, next) => {
  try {
    const summary = await Score.aggregate([
      { $sort: { updatedAt: -1 } },
      {
        $group: {
          _id: "$student",
          classification: { $first: "$classification" },
        },
      },
      {
        $group: {
          _id: "$classification",
          count: { $sum: 1 },
        },
      },
    ]);
    const total = summary.reduce((sum, item) => sum + item.count, 0);
    res.json({ summary, total });
  } catch (err) {
    next(err);
  }
};
