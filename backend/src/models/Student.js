const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studentCode: { type: String, required: true, unique: true, trim: true }, // vd: SV00723
    fullName: { type: String, required: true, trim: true },
    className: { type: String, required: true, trim: true }, // vd: 10A1
    academicYear: { type: Number, min: 1, max: 6, default: 1 }, // Năm thứ mấy (1-6, tùy bậc học)
    term: { type: Number, min: 1, max: 3, default: 1 }, // Học kỳ mấy (1, 2, hoặc 3 - hè)
    semester: { type: String, required: true, trim: true }, // vd: "Năm 1 - Học kỳ 1 - Lớp 10A1" (tự sinh)
    avatarUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

studentSchema.index({ studentCode: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model("Student", studentSchema);
