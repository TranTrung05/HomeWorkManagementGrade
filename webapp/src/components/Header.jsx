import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header({ title = 'GradeMaster' }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="app-header">
      <button className="header-menu-btn" aria-label="Menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      <span className="header-title">{title}</span>

      <button
        className="header-avatar-btn"
        onClick={() => navigate('/profile')}
        aria-label="Trang cá nhân"
      >
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt="avatar" className="header-avatar-img" />
        ) : (
          <span className="header-avatar-fallback">{user?.fullName?.[0]?.toUpperCase() || '?'}</span>
        )}
      </button>
    </div>
  );
}