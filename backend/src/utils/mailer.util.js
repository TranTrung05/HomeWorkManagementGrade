const nodemailer = require('nodemailer');

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 số
}

async function sendOtpEmail(toEmail, otp) {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"GradeMaster" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: 'Mã OTP đặt lại mật khẩu - GradeMaster',
    html: `
      <p>Xin chào,</p>
      <p>Mã OTP để đặt lại mật khẩu của bạn là:</p>
      <h2 style="letter-spacing:4px;">${otp}</h2>
      <p>Mã có hiệu lực trong 10 phút. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
    `,
  });
}

module.exports = { generateOtp, sendOtpEmail };
