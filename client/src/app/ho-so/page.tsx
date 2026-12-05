'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/lib/AuthContext';
import api from '@/lib/api';
import { User, Lock, Save, Loader2, CheckCircle, AlertCircle, Shield } from 'lucide-react';

// Avatar gợi ý
const presetAvatars = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Leo',
];

const levelLabels: Record<string, string> = {
  beginner: 'Cơ bản',
  elementary: 'Sơ cấp',
  intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao',
  advanced: 'Nâng cao',
};

function HoSoContent() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (!fullName.trim()) {
      setProfileMsg({ type: 'error', text: 'Họ tên không được để trống' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.put('/users/profile', { fullName: fullName.trim(), avatar: avatar.trim() || null });
      if (res.data.success) {
        await refreshUser();
        setProfileMsg({ type: 'success', text: 'Cập nhật hồ sơ thành công!' });
      }
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err?.response?.data?.message || 'Cập nhật thất bại' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);

    if (passwords.newPassword.length < 8) {
      setPassMsg({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 8 ký tự' });
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPassMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp' });
      return;
    }

    setSavingPass(true);
    try {
      const res = await api.put('/users/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      if (res.data.success) {
        setPassMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err: any) {
      setPassMsg({ type: 'error', text: err?.response?.data?.message || 'Đổi mật khẩu thất bại' });
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="card p-6 flex flex-col sm:flex-row items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center overflow-hidden border-4 border-primary-200 dark:border-primary-800 flex-shrink-0">
            {avatar ? (
              <img src={avatar} alt={fullName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-black text-primary-600 dark:text-primary-400">
                {user?.fullName?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.fullName}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                <Shield size={12} /> {user?.role === 'admin' ? 'Quản trị viên' : 'Học viên'}
              </span>
              {user?.level && (
                <span className={`badge-${user.level}`}>
                  Trình độ: {levelLabels[user.level] || user.level}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Form cập nhật hồ sơ */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <User size={20} className="text-primary-600" /> Thông tin cá nhân
          </h2>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            {profileMsg && (
              <div className={`rounded-xl p-3 flex items-center gap-2 text-sm border ${profileMsg.type === 'success' ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400'}`}>
                {profileMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {profileMsg.text}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Họ và tên</label>
              <input
                type="text"
                className="input-field"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">URL Ảnh đại diện (Avatar)</label>
              <input
                type="url"
                className="input-field"
                placeholder="https://example.com/avatar.png"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
              />
              <p className="text-xs text-gray-400 mt-2 mb-2">Hoặc chọn nhanh avatar mẫu:</p>
              <div className="flex flex-wrap gap-2">
                {presetAvatars.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setAvatar(url)}
                    className={`w-11 h-11 rounded-full overflow-hidden border-2 transition-all ${avatar === url ? 'border-primary-600 scale-110' : 'border-gray-200 dark:border-gray-700 hover:border-primary-400'}`}
                  >
                    <img src={url} alt="Avatar" className="w-full h-full object-cover" />
                  </button>
                ))}
                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="px-3 py-1 text-xs text-gray-500 hover:text-red-500 border border-gray-200 dark:border-gray-700 rounded-full"
                  >
                    Xóa ảnh
                  </button>
                )}
              </div>
            </div>

            <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2">
              {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Lưu thay đổi
            </button>
          </form>
        </div>

        {/* Form đổi mật khẩu */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Lock size={20} className="text-primary-600" /> Đổi mật khẩu
          </h2>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {passMsg && (
              <div className={`rounded-xl p-3 flex items-center gap-2 text-sm border ${passMsg.type === 'success' ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400'}`}>
                {passMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {passMsg.text}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Mật khẩu hiện tại</label>
              <input
                type="password"
                className="input-field"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords(p => ({ ...p, currentPassword: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Mật khẩu mới</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="Tối thiểu 8 ký tự"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Xác nhận mật khẩu mới</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="Nhập lại mật khẩu mới"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))}
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={savingPass} className="btn-secondary flex items-center gap-2">
              {savingPass ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
              Cập nhật mật khẩu
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function HoSoPage() {
  return (
    <ProtectedRoute>
      <HoSoContent />
    </ProtectedRoute>
  );
}
