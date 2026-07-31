import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';
import logoApp from '../assets/login.png';
import toast, { Toaster } from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

 async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      setUser(user);
      
      // Hiển thị thông báo đăng nhập thành công
      toast.success('Đăng nhập thành công!');

      // Chờ 1 giây để người dùng kịp nhìn thấy thông báo rồi mới chuyển trang
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);

    } catch (err) {
      const errMsg = err.response?.data?.message || 'Đăng nhập thất bại';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="screen screen-center">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="login-icon">
        <img 
          src={logoApp} 
          alt="GradeMaster Logo" 
          style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '16px' }} 
        />
      </div>
      <h1>Đăng nhập</h1>
      <form onSubmit={handleSubmit} className="form">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error-text">{error}</p>}
        <Link to="/forgot-password" className="link-right">
          Quên mật khẩu?
        </Link>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  );
}
