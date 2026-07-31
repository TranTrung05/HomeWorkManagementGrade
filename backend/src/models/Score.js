const mongoose = require("mongoose");

const scoreSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    subject: { type: String, required: true, trim: true }, // vd: "Toán"
    diligenceScore: { type: Number, min: 0, max: 10, default: 0 }, // Điểm CC (Chuyên cần)
    trainingScore: { type: Number, min: 0, max: 100, default: 0 }, // Điểm rèn luyện
    finalExamScore: { type: Number, min: 0, max: 10, default: 0 }, // Điểm cuối kỳ
    totalScore: { type: Number, min: 0, max: 10, default: 0 }, // Tổng điểm quy đổi
    classification: {
      type: String,
      enum: ["Xuất sắc", "Giỏi", "Khá", "Trung bình", "Yếu"],
      default: "Yếu",
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

// Tự tính tổng điểm + xếp loại trước khi lưu
// Công thức: finalScore = (cc * 0.1) + ((rl / 10) * 0.2) + (ck * 0.7)
// rl (điểm rèn luyện) thang 0-100 nên quy đổi về thang 0-10 (chia 10) trước khi nhân trọng số
scoreSchema.pre("save", function (next) {
  this.totalScore = Number(
    (
      this.diligenceScore * 0.1 +
      (this.trainingScore / 10) * 0.2 +
      this.finalExamScore * 0.7
    ).toFixed(2),
  );

  if (this.totalScore >= 9) this.classification = "Xuất sắc";
  else if (this.totalScore >= 8) this.classification = "Giỏi";
  else if (this.totalScore >= 6.5) this.classification = "Khá";
  else if (this.totalScore >= 5) this.classification = "Trung bình";
  else this.classification = "Yếu";

  next();
});

// Mỗi sinh viên chỉ có DUY NHẤT 1 bản ghi điểm cho mỗi môn học -
// ngăn việc nhập điểm 2 lần cho cùng 1 môn tạo ra 2 document riêng biệt (bug đã gặp)
scoreSchema.index({ student: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model("Score", scoreSchema);
