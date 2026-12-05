'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import {
  GraduationCap, BookOpen, Clock, CheckCircle, PlayCircle,
  ChevronDown, ChevronUp, ArrowLeft, Loader2, Users, Lock
} from 'lucide-react';

const levelLabel: Record<string, string> = {
  beginner: 'Cơ bản', elementary: 'Sơ cấp', intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao', advanced: 'Nâng cao',
};
const skillLabel: Record<string, string> = {
  reading: 'Đọc hiểu', writing: 'Viết', vocab: 'Từ vựng', mixed: 'Tổng hợp',
};

export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/courses/${params.id}`);
        if (res.data.success) {
          setCourse(res.data.data);
          setEnrollment(res.data.enrollment);
          setCompletedIds(res.data.completedLessonIds || []);
          // Mở sẵn tất cả chương
          const openMap: Record<string, boolean> = {};
          (res.data.data.modules || []).forEach((m: any) => { openMap[m._id] = true; });
          setOpenModules(openMap);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [params.id]);

  const handleEnroll = async () => {
    if (!user) {
      router.push(`/dang-nhap?redirect=/khoa-hoc/${params.id}`);
      return;
    }
    setEnrolling(true);
    try {
      const res = await api.post(`/courses/${params.id}/enroll`);
      if (res.data.success) {
        setEnrollment(res.data.data);
        router.push(`/khoa-hoc/${params.id}/hoc`);
      }
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Không thể đăng ký khóa học');
    } finally {
      setEnrolling(false);
    }
  };

  const toggleModule = (id: string) => {
    setOpenModules(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={36} className="animate-spin text-primary-600" />
      </div>
    );
  }

  if (!course) {
    return <div className="text-center py-20 text-gray-500">Không tìm thấy khóa học</div>;
  }

  const targetLesson = enrollment?.currentLesson ? `?lesson=${enrollment.currentLesson}` : '';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Banner */}
      <div className="bg-gradient-to-r from-primary-700 to-cyan-600 py-12 px-4 text-white">
        <div className="max-w-5xl mx-auto">
          <Link href="/khoa-hoc" className="inline-flex items-center gap-1.5 text-sm text-primary-100 hover:text-white mb-4">
            <ArrowLeft size={16} /> Quay lại danh sách khóa học
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {levelLabel[course.level] || course.level}
                </span>
                <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Kỹ năng: {skillLabel[course.skill] || course.skill}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black">{course.title}</h1>
              <p className="text-primary-100 text-base leading-relaxed">{course.description}</p>
              <div className="flex flex-wrap items-center gap-5 text-sm text-primary-100 pt-1">
                <span className="flex items-center gap-1.5"><BookOpen size={16} /> {course.totalLessons} bài học</span>
                <span className="flex items-center gap-1.5"><Users size={16} /> {course.enrollCount} học viên</span>
              </div>
            </div>

            {/* Action Card */}
            <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl p-6 shadow-xl w-full lg:w-80 flex-shrink-0">
              {enrollment ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="text-gray-500">Tiến độ của bạn</span>
                      <span className="font-bold text-primary-600">{enrollment.progress || 0}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-600 rounded-full transition-all" style={{ width: `${enrollment.progress || 0}%` }} />
                    </div>
                  </div>
                  <Link
                    href={`/khoa-hoc/${course._id}/hoc${targetLesson}`}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    <PlayCircle size={18} />
                    {enrollment.progress > 0 ? 'Tiếp tục học' : 'Bắt đầu học'}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center">
                    <span className="text-2xl font-black text-primary-600">Miễn phí</span>
                    <p className="text-xs text-gray-500 mt-1">
                      {user ? 'Truy cập toàn bộ bài giảng & bài tập' : 'Đăng nhập để đăng ký và học toàn bộ bài giảng'}
                    </p>
                  </div>
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {enrolling ? <Loader2 size={18} className="animate-spin" /> : <GraduationCap size={18} />}
                    {user ? 'Đăng ký học' : 'Đăng nhập để đăng ký học'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        {/* Mục tiêu khóa học */}
        {course.objectives?.length > 0 && (
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Bạn sẽ học được gì?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {course.objectives.map((obj: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300">
                  <CheckCircle size={17} className="text-green-500 flex-shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Danh sách chương & bài học */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Nội dung khóa học</h2>
          <div className="space-y-4">
            {(course.modules || [])
              .slice()
              .sort((a: any, b: any) => a.order - b.order)
              .map((mod: any, mIdx: number) => {
                const isOpen = !!openModules[mod._id];
                return (
                  <div key={mod._id} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                    <button
                      onClick={() => toggleModule(mod._id)}
                      className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors text-left"
                    >
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-base">
                          {mod.title || `Chương ${mIdx + 1}`}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">{mod.lessons?.length || 0} bài học</p>
                      </div>
                      {isOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {(mod.lessons || [])
                          .slice()
                          .sort((a: any, b: any) => a.order - b.order)
                          .map((lesson: any, lIdx: number) => {
                            const isDone = completedIds.includes(lesson._id);
                            return (
                              <div key={lesson._id} className="p-4 flex items-center justify-between gap-4 bg-white dark:bg-gray-900/40">
                                <div className="flex items-center gap-3">
                                  {isDone ? (
                                    <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                                  ) : (
                                    <PlayCircle size={18} className="text-primary-500 flex-shrink-0" />
                                  )}
                                  <div>
                                    <p className="font-medium text-sm text-gray-900 dark:text-white">
                                      Bài {lIdx + 1}: {lesson.title}
                                    </p>
                                    {lesson.description && (
                                      <p className="text-xs text-gray-500 mt-0.5">{lesson.description}</p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 flex-shrink-0">
                                  <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <Clock size={13} /> {lesson.duration || 15}p
                                  </span>
                                  {enrollment ? (
                                    <Link
                                      href={`/khoa-hoc/${course._id}/hoc?lesson=${lesson._id}`}
                                      className="text-xs font-semibold text-primary-600 hover:underline"
                                    >
                                      {isDone ? 'Xem lại' : 'Học'}
                                    </Link>
                                  ) : (
                                    <span className="text-xs text-gray-400 flex items-center gap-1" title="Đăng ký khóa học để mở khóa">
                                      <Lock size={13} />
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
