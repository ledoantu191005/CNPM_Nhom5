'use client';

import { useState } from 'react';
import Link from 'next/link';
import { forgotPassword } from '@/lib/auth';
import { Mail, Loader2, ArrowLeft, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';

export default function QuenMatKhauPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [mockResetUrl, setMockResetUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setMockResetUrl('');

    if (!email.match(/^\S+@\S+\.\S+$/)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ');
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPassword(email);
      if (res.success) {
        setMessage(res.message || 'Link đặt lại mật khẩu đã được gửi đến email của bạn.');
        if (res.resetUrl) {
          setMockResetUrl(res.resetUrl);
        }
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Không thể gửi yêu cầu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-xl">O</span>
            </div>
            <div>
              <span className="font-black text-2xl text-primary-600">Đậu</span>
              <span className="font-black text-2xl text-gray-800 dark:text-white ml-1">TOEIC</span>
            </div>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Quên mật khẩu</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu
          </p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 flex items-center gap-2 text-red-700 dark:text-red-400 text-sm">
                <AlertCircle size={16} className="flex-shrink-0" />
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 text-green-700 dark:text-green-400 text-sm space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle size={16} className="flex-shrink-0" />
                  {message}
                </div>
                {mockResetUrl && (
                  <div className="pt-2 border-t border-green-200 dark:border-green-800">
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-1">
                      Liên kết mô phỏng (dev mode):
                    </p>
                    <Link
                      href={mockResetUrl.replace(/^https?:\/\/[^/]+/, '')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline break-all"
                    >
                      Đặt lại mật khẩu ngay <ExternalLink size={12} />
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  className="input-field pl-10"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Đang gửi...</> : 'Gửi link đặt lại mật khẩu'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/dang-nhap" className="inline-flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline">
              <ArrowLeft size={15} /> Quay lại đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
