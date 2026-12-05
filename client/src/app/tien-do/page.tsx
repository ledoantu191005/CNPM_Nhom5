'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { TrendingUp, FileText, GraduationCap, Award, Loader2, ArrowRight } from 'lucide-react';

const levelLabels: Record<string, string> = {
  beginner: 'Cơ bản',
  elementary: 'Sơ cấp',
  intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao',
  advanced: 'Nâng cao',
};

function TienDoContent() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const res = await api.get('/users/progress');
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Tiến độ học tập</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Theo dõi kết quả làm bài test và tiến độ các khóa học của bạn</p>
        </div>

        {/* Thống kê tổng quan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-600">
              <FileText size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Số bài test đã làm</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{data?.totalTests || 0}</p>
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center text-green-600">
              <Award size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Điểm trung bình</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{data?.averageScore || 0}%</p>
            </div>
          </div>

          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600">
              <GraduationCap size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Khóa học đã đăng ký</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{data?.enrollments?.length || 0}</p>
            </div>
          </div>
        </div>

        {/* Khóa học đang theo */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <GraduationCap size={20} className="text-primary-600" /> Khóa học của tôi
            </h2>
            <Link href="/khoa-hoc" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              Khám phá thêm <ArrowRight size={14} />
            </Link>
          </div>

          {!data?.enrollments?.length ? (
            <p className="text-sm text-gray-500 py-4">Bạn chưa đăng ký khóa học nào.</p>
          ) : (
            <div className="space-y-3">
              {data.enrollments.map((enr: any) => (
                <Link
                  key={enr._id}
                  href={`/khoa-hoc/${enr.course?._id}`}
                  className="block p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white">{enr.course?.title}</span>
                    <span className="text-sm font-bold text-primary-600">{enr.progress || 0}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-600 rounded-full" style={{ width: `${enr.progress || 0}%` }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Lịch sử làm bài test */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp size={20} className="text-primary-600" /> Lịch sử làm bài test
            </h2>
            <Link href="/test-dau-vao" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              Làm bài mới <ArrowRight size={14} />
            </Link>
          </div>

          {!data?.testAttempts?.length ? (
            <p className="text-sm text-gray-500 py-4">Bạn chưa hoàn thành bài test nào.</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {data.testAttempts.map((att: any) => (
                <div key={att._id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{att.test?.title || 'Bài test'}</p>
                    <p className="text-xs text-gray-400">
                      {att.completedAt ? new Date(att.completedAt).toLocaleString('vi-VN') : ''}
                      {att.suggestedLevel && ` • Gợi ý: ${levelLabels[att.suggestedLevel] || att.suggestedLevel}`}
                    </p>
                  </div>
                  <span className={`font-bold text-sm px-3 py-1 rounded-full ${att.percentage >= 70 ? 'bg-green-100 text-green-700' : att.percentage >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {att.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TienDoPage() {
  return (
    <ProtectedRoute>
      <TienDoContent />
    </ProtectedRoute>
  );
}
