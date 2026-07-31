import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { forgotPassword, resetPassword } from '../api/auth.api';

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: nhập email, 2: nhập OTP + mật khẩu mới
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSendOtp(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await forgotPassword(email);
      setMessage(data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await resetPassword(email, otp, newPassword);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'OTP không hợp lệ');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="screen screen-center">
      <div className="login-icon">🔒</div>
      <h1>Quên mật khẩu?</h1>
      <p className="subtitle">
        {step === 1
          ? 'Nhập email đã đăng ký để nhận mã OTP'
          : 'Nhập mã OTP đã gửi tới email của bạn'}
      </p>

      {step === 1 ? (
        <form onSubmit={handleSendOtp} className="form">
          <input
            type="email"
            placeholder="Nhập email của bạn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Đang gửi...' : 'Gửi mã đặt lại'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="form">
          {message && <p className="info-text">{message}</p>}
          <input
            type="text"
            placeholder="Mã OTP (6 số)"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Mật khẩu mới"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
          </button>
        </form>
      )}

      <button className="link-back" onClick={() => navigate('/login')}>
        Quay lại đăng nhập
      </button>
    </div>
  );
}
