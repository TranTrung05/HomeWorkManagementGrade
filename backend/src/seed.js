require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Student = require("./models/Student");
const Score = require("./models/Score");
const AuditLog = require("./models/AuditLog");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("[Seed] Connected to MongoDB");

  await Promise.all([
    User.deleteMany({}),
    Student.deleteMany({}),
    Score.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  const passwordHash = await User.hashPassword("123456");
  const teacher = await User.create({
    fullName: "GS. Trung",
    email: "trung@gmail.com",
    phone: "0912345678",
    role: "teacher",
    passwordHash,
  });

  const studentsData = [
    {
      studentCode: "SV00723",
      fullName: "Nguyễn Văn An",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00724",
      fullName: "Trần Thị Bích",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00725",
      fullName: "Lê Hoàng Cường",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00726",
      fullName: "Phạm Thu Dung",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00727",
      fullName: "Đỗ Minh E",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00728",
      fullName: "Vũ Thanh Phong",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00729",
      fullName: "Ngô Thị Giang",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00730",
      fullName: "Bùi Văn Hùng",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00731",
      fullName: "Đặng Thị Lan",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00732",
      fullName: "Hoàng Văn Khoa",
      className: "10A1",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00801",
      fullName: "Trịnh Thị Mai",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00802",
      fullName: "Lý Văn Nam",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00803",
      fullName: "Phan Thị Oanh",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00804",
      fullName: "Vương Đức Phát",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00805",
      fullName: "Đinh Thị Quỳnh",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00806",
      fullName: "Tô Văn Sơn",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00807",
      fullName: "Chu Thị Thảo",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00808",
      fullName: "Mai Văn Tuấn",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00809",
      fullName: "Lâm Thị Uyên",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
    {
      studentCode: "SV00810",
      fullName: "Kiều Văn Việt",
      className: "10A2",
      academicYear: 1,
      term: 1,
    },
  ];

  const students = await Student.insertMany(
    studentsData.map((s) => ({
      ...s,
      semester: `Năm ${s.academicYear} - Học kỳ ${s.term} - Lớp ${s.className}`,
    })),
  );

  // Đa dạng mức điểm để phủ đủ 5 mức xếp loại: Xuất sắc / Giỏi / Khá / Trung bình / Yếu
  const scorePlans = [
    { diligenceScore: 9.5, trainingScore: 95, finalExamScore: 9.7 }, // Xuất sắc
    { diligenceScore: 8.2, trainingScore: 80, finalExamScore: 8.0 }, // Giỏi
    { diligenceScore: 7.0, trainingScore: 70, finalExamScore: 6.8 }, // Khá
    { diligenceScore: 5.5, trainingScore: 60, finalExamScore: 5.0 }, // Trung bình
    { diligenceScore: 4.0, trainingScore: 45, finalExamScore: 3.8 }, // Yếu
    { diligenceScore: 8.2, trainingScore: 82, finalExamScore: 8.1 }, // Giỏi
    { diligenceScore: 9.2, trainingScore: 92, finalExamScore: 9.3 }, // Xuất sắc
    { diligenceScore: 6.8, trainingScore: 68, finalExamScore: 6.5 }, // Khá
    { diligenceScore: 7.5, trainingScore: 75, finalExamScore: 7.2 }, // Khá
    { diligenceScore: 5.0, trainingScore: 55, finalExamScore: 4.8 }, // Trung bình
    { diligenceScore: 8.8, trainingScore: 88, finalExamScore: 9.0 }, // Xuất sắc
    { diligenceScore: 3.5, trainingScore: 40, finalExamScore: 3.0 }, // Yếu
    { diligenceScore: 8.0, trainingScore: 79, finalExamScore: 8.3 }, // Giỏi
    { diligenceScore: 6.5, trainingScore: 65, finalExamScore: 6.9 }, // Khá
    { diligenceScore: 7.8, trainingScore: 78, finalExamScore: 7.6 }, // Khá
    { diligenceScore: 9.0, trainingScore: 90, finalExamScore: 8.9 }, // Xuất sắc
    { diligenceScore: 5.8, trainingScore: 58, finalExamScore: 5.5 }, // Trung bình
    { diligenceScore: 8.4, trainingScore: 84, finalExamScore: 8.2 }, // Giỏi
    { diligenceScore: 6.2, trainingScore: 62, finalExamScore: 6.7 }, // Khá
    { diligenceScore: 4.5, trainingScore: 48, finalExamScore: 4.2 }, // Yếu
  ];

  for (let i = 0; i < students.length; i++) {
    const score = new Score({
      student: students[i]._id,
      subject: "Toán",
      updatedBy: teacher._id,
      ...scorePlans[i],
    });
    await score.save(); // trigger pre('save') tính totalScore + classification

    await AuditLog.create({
      actor: teacher._id,
      action: "đã nhập điểm Cuối kỳ",
      targetType: "Score",
      targetId: score._id,
      studentName: students[i].fullName,
      studentCode: students[i].studentCode,
      fieldLabel: "Cuối kỳ",
      afterValue: score.finalExamScore,
      note: `— → ${score.finalExamScore}`,
    });
  }

  console.log("[Seed] Xong! Tài khoản demo:");
  console.log("  Email: trung@gmail.com");
  console.log("  Mật khẩu: 123456");
  console.log(`[Seed] Đã tạo ${students.length} sinh viên + điểm mẫu`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("[Seed] Lỗi:", err);
  process.exit(1);
});
