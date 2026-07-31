import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logout, updateMe } from '../api/auth.api';
import { nativeBridge } from '../bridge/nativeBridge';
import BottomNav from '../components/BottomNav';

export default function Profile() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState('');

  async function handleChangeAvatar() {
    setAvatarError('');
    setAvatarUploading(true);
    try {
      const imageBase64 = await nativeBridge.openCamera();
      // TODO: nên upload lên cloud storage (S3/Cloudinary) rồi lưu URL thay vì lưu base64
      // trực tiếp vào MongoDB - base64 làm phình document, chỉ phù hợp demo/prototype
      const updated = await updateMe({ avatarUrl: imageBase64 });
      setUser(updated);
    } catch (err) {
      // Hiện lỗi rõ ràng cho người dùng - trước đây chỉ console.warn nên nhìn như
      // "không có gì xảy ra", làm tưởng tính năng bị hỏng
      setAvatarError(
        err.response?.data?.message || err.message || 'Không đổi được ảnh đại diện, vui lòng thử lại'
      );
    } finally {
      setAvatarUploading(false);
    }
  }

  async function handleSaveInfo(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const updated = await updateMe({ fullName, phone });
      setUser(updated);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    setUser(null);
    navigate('/login');
  }

  return (
    <div className="screen">
      <h1>Cá nhân</h1>

      <div className="profile-header">
        <div className="profile-avatar-wrapper">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="avatar" className="avatar-placeholder large profile-avatar-img" />
          ) : (
            <div className="avatar-placeholder large">{user?.fullName?.[0]?.toUpperCase() || '?'}</div>
          )}
          <button
            className="avatar-edit-badge"
            onClick={handleChangeAvatar}
            disabled={avatarUploading}
            aria-label="Đổi ảnh đại diện"
          >
            {avatarUploading ? (
              <span className="avatar-edit-spinner" />
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4 12.5-12.5z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>
        {avatarError && <p className="error-text" style={{ marginTop: 4 }}>{avatarError}</p>}
        <h2 style={{ marginBottom: 2 }}>{user?.fullName}</h2>
        <span className="badge badge-good">
          {user?.role === 'teacher' ? 'Giảng viên chính' : user?.role}
        </span>
      </div>

      {!editing ? (
        <>
          <div className="card">
            <div className="detail-row">
              <span>Email</span>
              <span>{user?.email}</span>
            </div>
            <div className="detail-row">
              <span>Số điện thoại</span>
              <span>{user?.phone || '—'}</span>
            </div>
            <div className="detail-row">
              <span>Vai trò</span>
              <span>{user?.role === 'teacher' ? 'Giảng viên chính' : user?.role}</span>
            </div>
          </div>

          <button className="btn-outline" onClick={() => setEditing(true)}>
            Sửa thông tin cá nhân
          </button>
        </>
      ) : (
        <form onSubmit={handleSaveInfo} className="form card">
          <label>Họ và tên</label>
          <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <label>Số điện thoại</label>
          <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
          {error && <p className="error-text">{error}</p>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn-outline"
              style={{ flex: 1 }}
              onClick={() => {
                setEditing(false);
                setFullName(user?.fullName || '');
                setPhone(user?.phone || '');
              }}
            >
              Hủy
            </button>
            <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      )}

      <div className="card menu-list">
        <button className="menu-item" onClick={() => navigate('/change-password')}>
          Đổi mật khẩu
        </button>
        <button className="menu-item">Cài đặt thông báo</button>
        <button className="menu-item">Trợ giúp</button>
      </div>

      <button className="btn-danger" onClick={handleLogout}>
        Đăng xuất
      </button>

      <BottomNav active="profile" />
    </div>
  );
}
