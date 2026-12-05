// Quản lý xác thực
import api from './api';
import Cookies from 'js-cookie';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  level?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
  message?: string;
}

// Lưu token và user vào localStorage và cookie
const saveAuth = (token: string, user: User, remember = false) => {
  if (remember) {
    Cookies.set('token', token, { expires: 7 });
  } else {
    Cookies.set('token', token);
  }
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }
};

// Đăng ký
export const register = async (data: { fullName: string; email: string; password: string; confirmPassword: string }) => {
  const res = await api.post<AuthResponse>('/auth/register', data);
  if (res.data.success) {
    saveAuth(res.data.token, res.data.user);
  }
  return res.data;
};

// Đăng nhập
export const login = async (data: { email: string; password: string; remember?: boolean }) => {
  const res = await api.post<AuthResponse>('/auth/login', { email: data.email, password: data.password });
  if (res.data.success) {
    saveAuth(res.data.token, res.data.user, data.remember);
  }
  return res.data;
};

// Đăng xuất
export const logout = () => {
  Cookies.remove('token');
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Lấy user từ localStorage
export const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

// Kiểm tra đã đăng nhập
export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('token');
};

// Quên mật khẩu
export const forgotPassword = async (email: string) => {
  const res = await api.post('/auth/forgot-password', { email });
  return res.data;
};

// Đặt lại mật khẩu
export const resetPassword = async (token: string, password: string) => {
  const res = await api.post(`/auth/reset-password/${token}`, { password });
  return res.data;
};
