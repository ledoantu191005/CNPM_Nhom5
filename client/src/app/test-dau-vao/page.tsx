'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { FileText, Clock, BarChart, ArrowRight, Loader2, History } from 'lucide-react';

// Map level
const levelMap: Record<string, { label: string; color: string }> = {
  beginner: { label: 'Cơ bản', color: 'badge-beginner' },
  elementary: { label: 'Sơ cấp', color: 'badge-elementary' },
  intermediate: { label: 'Trung cấp', color: 'badge-intermediate' },
  'upper-intermediate': { label: 'Trung cao', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs font-semibold px-2.5 py-1 rounded-full' },
  advanced: { label: 'Nâng cao', color: 'badge-advanced' },
};

interface Test {
  _id: string;
  title: string;
  titleVi: string;
  descriptionVi: string;
  level: string;
  duration: number;
  totalQuestions: number;
  totalPoints: number;
  tags: string[];
  attemptCount: number;
}

export default function TestDauVaoPage() {
  const { user } = useAuth();
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState('');

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const params = levelFilter ? `?level=${levelFilter}` : '';
        const res = await api.get(`/tests${params}`);
        if (res.data.success) setTests(res.data.data);
      } catch (err) {
        console.error('Lỗi tải đề thi:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, [levelFilter]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-r from-primary-600 to-cyan-600 py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">Bài Test Đầu Vào TOEIC</h1>
          <p className="text-primary-100 text-lg">
            Kiểm tra trình độ hiện tại — Nhận gợi ý khóa học phù hợp — Lên lộ trình học ngay!
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Filter & History */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex flex-wrap gap-2">
            {[{ value: '', label: 'Tất cả' }, { value: 'beginner', label: 'Cơ bản' }, { value: 'elementary', label: 'Sơ cấp' }, { value: 'intermediate', label: 'Trung cấp' }, { value: 'advanced', label: 'Nâng cao' }].map((f) => (
              <button
                key={f.value}
                onClick={() => setLevelFilter(f.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${levelFilter === f.value ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-400'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {user && (
            <Link href="/test-dau-vao/lich-su" className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
              <History size={16} /> Lịch sử làm bài
            </Link>
          )}
        </div>

        {/* Test list */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 size={32} className="animate-spin text-primary-600" />
          </div>
        ) : tests.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <FileText size={48} className="mx-auto mb-4 opacity-30" />
            <p>Chưa có đề thi nào. Vui lòng chạy seed dữ liệu.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => {
              const lvl = levelMap[test.level] || { label: test.level, color: 'badge-elementary' };
              return (
                <div key={test._id} className="card p-6 group hover:scale-[1.02] transition-transform">
                  <div className="flex items-start justify-between mb-3">
                    <span className={lvl.color}>{lvl.label}</span>
                    <span className="text-xs text-gray-400">{test.attemptCount} lượt làm</span>
                  </div>

                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 line-clamp-2">
                    {test.titleVi || test.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {test.descriptionVi || 'Đề thi luyện TOEIC Reading'}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-5">
                    <div className="flex items-center gap-1.5">
                      <Clock size={15} className="text-primary-500" />
                      {test.duration} phút
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FileText size={15} className="text-blue-500" />
                      {test.totalQuestions} câu
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BarChart size={15} className="text-green-500" />
                      {test.totalPoints} điểm
                    </div>
                  </div>

                  {/* Tags */}
                  {test.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {test.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-lg">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link
                    href={`/test-dau-vao/${test._id}`}
                    className="btn-primary w-full text-sm flex items-center justify-center gap-2 group-hover:gap-3 transition-all"
                  >
                    Làm bài ngay <ArrowRight size={16} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
