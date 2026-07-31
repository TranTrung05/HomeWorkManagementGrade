const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: { type: String, required: true }, // vd: "đã sửa điểm CC"
    targetType: { type: String, required: true }, // vd: "Score", "Student", "User"
    targetId: { type: mongoose.Schema.Types.ObjectId },
    // Lưu tách riêng (denormalize) để lịch sử không bị mất thông tin nếu Score/Student sau này bị xóa/đổi
    studentName: { type: String, default: "" },
    studentCode: { type: String, default: "" },
    fieldLabel: { type: String, default: "" }, // vd: "CC", "Rèn luyện", "Cuối kỳ"
    beforeValue: { type: mongoose.Schema.Types.Mixed },
    afterValue: { type: mongoose.Schema.Types.Mixed },
    note: { type: String, default: "" }, // vd: "8.0 → 7.5"
  },
  { timestamps: true },
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
