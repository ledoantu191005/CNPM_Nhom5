'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { GraduationCap, PlayCircle, ArrowRight, Loader2, BookOpen } from 'lucide-react';

const levelLabel: Record<string, string> = {
  beginner: 'Cơ bản', elementary: 'Sơ cấp', intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao', advanced: 'Nâng cao',
};

function KhoaHocCuaToiContent() {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrolled = async () => {
      try {
        const res = await api.get('/courses/my/enrolled');
        if (res.data.success) setEnrollments(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEnrolled();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              <GraduationCap size={28} className="text-primary-600" /> Khóa học của tôi
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Tiếp tục bài học đang dang dở của bạn</p>
          </div>
          <Link href="/khoa-hoc" className="btn-secondary text-sm">
            Khám phá thêm khóa học
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={32} className="animate-spin text-primary-600" />
          </div>
        ) : enrollments.length === 0 ? (
          <div className="card p-10 text-center">
            <GraduationCap size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 mb-4">Bạn chưa đăng ký khóa học nào.</p>
            <Link href="/khoa-hoc" className="btn-primary inline-flex items-center gap-2">
              Xem danh sách khóa học <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {enrollments.map((enr) => {
              const c = enr.course;
              if (!c) return null;
              const lessonQuery = enr.currentLesson ? `?lesson=${enr.currentLesson}` : '';
              return (
                <div key={enr._id} className="card p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`badge-${c.level}`}>{levelLabel[c.level] || c.level}</span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <BookOpen size={13} /> {c.totalLessons} bài học
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{c.title}</h3>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-500">Tiến độ hoàn thành</span>
                        <span className="font-bold text-primary-600">{enr.progress || 0}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-600 rounded-full" style={{ width: `${enr.progress || 0}%` }} />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        href={`/khoa-hoc/${c._id}/hoc${lessonQuery}`}
                        className="btn-primary flex-1 text-sm flex items-center justify-center gap-2"
                      >
                        <PlayCircle size={16} /> Mở tiếp bài đang học
                      </Link>
                      <Link href={`/khoa-hoc/${c._id}`} className="btn-secondary text-sm px-3">
                        Chi tiết
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function KhoaHocCuaToiPage() {
  return (
    <ProtectedRoute>
      <KhoaHocCuaToiContent />
    </ProtectedRoute>
  );
}
