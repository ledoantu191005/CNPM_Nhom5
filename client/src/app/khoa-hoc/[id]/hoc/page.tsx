'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import {
  CheckCircle, PlayCircle, ArrowLeft, ChevronLeft, ChevronRight,
  BookOpen, HelpCircle, Loader2, Award, AlertCircle
} from 'lucide-react';

function CourseLearningContent({ courseId }: { courseId: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [activeLessonId, setActiveLessonId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  // State bài tập cuối bài
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<number, string>>({});
  const [exerciseChecked, setExerciseChecked] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.get(`/courses/${courseId}`);
        if (res.data.success) {
          const c = res.data.data;
          setCourse(c);
          setEnrollment(res.data.enrollment);
          setCompletedIds(new Set(res.data.completedLessonIds || []));

          if (!res.data.enrollment) {
            router.replace(`/khoa-hoc/${courseId}`);
            return;
          }

          const paramLesson = searchParams.get('lesson');
          const fallbackLesson = res.data.enrollment.currentLesson || c.modules?.[0]?.lessons?.[0]?._id || '';
          setActiveLessonId(paramLesson || fallbackLesson);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId, searchParams, router]);

  // Danh sách phẳng tất cả bài học để điều hướng Trước / Sau
  const flatLessons = useMemo(() => {
    if (!course) return [];
    const list: any[] = [];
    (course.modules || [])
      .slice()
      .sort((a: any, b: any) => a.order - b.order)
      .forEach((m: any) => {
        (m.lessons || [])
          .slice()
          .sort((a: any, b: any) => a.order - b.order)
          .forEach((l: any) => list.push({ ...l, moduleTitle: m.title }));
      });
    return list;
  }, [course]);

  const activeIdx = flatLessons.findIndex(l => l._id === activeLessonId);
  const activeLesson = activeIdx >= 0 ? flatLessons[activeIdx] : flatLessons[0];

  const selectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setExerciseAnswers({});
    setExerciseChecked(false);
    router.replace(`/khoa-hoc/${courseId}/hoc?lesson=${lessonId}`);
  };

  const handleCompleteLesson = async () => {
    if (!activeLesson || completing) return;
    setCompleting(true);
    try {
      let score = 0;
      if (activeLesson.exercises?.length) {
        const correct = activeLesson.exercises.filter((ex: any, i: number) => exerciseAnswers[i] === ex.correctAnswer).length;
        score = Math.round((correct / activeLesson.exercises.length) * 100);
      }
      const res = await api.post(`/courses/${courseId}/lessons/${activeLesson._id}/complete`, { exerciseScore: score });
      if (res.data.success) {
        setCompletedIds(prev => {
          const next = new Set(prev);
          next.add(activeLesson._id);
          return next;
        });
        setEnrollment((prev: any) => ({ ...prev, progress: res.data.progress }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={36} className="animate-spin text-primary-600" />
      </div>
    );
  }

  if (!course || !activeLesson) {
    return <div className="text-center py-20 text-gray-500">Không tìm thấy nội dung bài học</div>;
  }

  const progressPercent = enrollment?.progress || 0;
  const isLessonCompleted = completedIds.has(activeLesson._id);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Top Bar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href={`/khoa-hoc/${courseId}`} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">{course.title}</h1>
              <p className="text-xs text-gray-500">{activeLesson.moduleTitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-64">
            <div className="flex-1 h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-primary-600 rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="text-xs font-bold text-primary-600 whitespace-nowrap">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar danh mục bài */}
        <aside className="lg:col-span-1 order-2 lg:order-1">
          <div className="card p-4 sticky top-20 max-h-[80vh] overflow-y-auto">
            <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
              <BookOpen size={16} className="text-primary-600" /> Danh mục bài học
            </h2>
            <div className="space-y-4">
              {(course.modules || [])
                .slice()
                .sort((a: any, b: any) => a.order - b.order)
                .map((mod: any) => (
                  <div key={mod._id}>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">{mod.title}</p>
                    <div className="space-y-1">
                      {(mod.lessons || [])
                        .slice()
                        .sort((a: any, b: any) => a.order - b.order)
                        .map((l: any) => {
                          const isActive = l._id === activeLesson._id;
                          const isDone = completedIds.has(l._id);
                          return (
                            <button
                              key={l._id}
                              onClick={() => selectLesson(l._id)}
                              className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left text-xs font-medium transition-all ${
                                isActive
                                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-semibold'
                                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                              }`}
                            >
                              {isDone ? (
                                <CheckCircle size={15} className="text-green-500 flex-shrink-0" />
                              ) : (
                                <PlayCircle size={15} className={isActive ? 'text-primary-600 flex-shrink-0' : 'text-gray-400 flex-shrink-0'} />
                              )}
                              <span className="line-clamp-2">{l.title}</span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </aside>

        {/* Nội dung bài học */}
        <div className="lg:col-span-3 order-1 lg:order-2 space-y-6">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white">{activeLesson.title}</h2>
              {isLessonCompleted && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  <CheckCircle size={14} /> Đã hoàn thành
                </span>
              )}
            </div>

            {/* Lý thuyết */}
            <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
              {activeLesson.content || activeLesson.description || 'Nội dung bài học đang được cập nhật.'}
            </div>

            {/* Ví dụ minh họa */}
            {activeLesson.examples && activeLesson.examples.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                <h3 className="font-bold text-gray-900 dark:text-white text-base mb-3">Ví dụ minh họa</h3>
                <div className="space-y-3">
                  {activeLesson.examples.map((ex: any, i: number) => (
                    <div key={i} className="p-4 rounded-xl bg-primary-50/60 dark:bg-primary-900/20 border-l-4 border-primary-500">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{ex.english}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 italic">{ex.vietnamese}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bài tập cuối bài */}
          {activeLesson.exercises && activeLesson.exercises.length > 0 && (
            <div className="card p-6 sm:p-8">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-4 flex items-center gap-2">
                <HelpCircle size={20} className="text-primary-600" /> Bài tập cuối bài
              </h3>
              <div className="space-y-6">
                {activeLesson.exercises.map((ex: any, i: number) => {
                  const userAns = exerciseAnswers[i] || '';
                  const isCorrect = userAns === ex.correctAnswer;
                  return (
                    <div key={i} className="space-y-2.5">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">
                        Câu {i + 1}: {ex.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(ex.options || []).map((opt: string) => {
                          const selected = userAns === opt;
                          let style = 'border-gray-200 dark:border-gray-600 hover:border-primary-300';
                          if (exerciseChecked) {
                            if (opt === ex.correctAnswer) style = 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700';
                            else if (selected) style = 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600';
                          } else if (selected) {
                            style = 'border-primary-500 bg-primary-50 dark:bg-primary-900/20';
                          }
                          return (
                            <label key={opt} className={`flex items-center gap-2.5 p-3 rounded-xl border-2 cursor-pointer text-sm transition-all ${style}`}>
                              <input
                                type="radio"
                                name={`ex-${i}`}
                                value={opt}
                                checked={selected}
                                disabled={exerciseChecked}
                                onChange={() => setExerciseAnswers(prev => ({ ...prev, [i]: opt }))}
                                className="sr-only"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                      {exerciseChecked && (
                        <div className={`text-xs flex items-start gap-1.5 mt-1 ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                          {isCorrect ? <CheckCircle size={14} className="mt-0.5 flex-shrink-0" /> : <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />}
                          <span>{ex.explanation || (isCorrect ? 'Chính xác!' : `Đáp án đúng: ${ex.correctAnswer}`)}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex gap-3">
                {!exerciseChecked ? (
                  <button onClick={() => setExerciseChecked(true)} className="btn-secondary text-sm">
                    Kiểm tra đáp án
                  </button>
                ) : (
                  <button
                    onClick={() => { setExerciseChecked(false); setExerciseAnswers({}); }}
                    className="btn-secondary text-sm"
                  >
                    Làm lại bài tập
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Thanh điều hướng & Hoàn thành bài */}
          <div className="card p-5 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => activeIdx > 0 && selectLesson(flatLessons[activeIdx - 1]._id)}
              disabled={activeIdx <= 0}
              className="btn-secondary text-sm flex items-center gap-1.5 disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Bài trước
            </button>

            <button
              onClick={handleCompleteLesson}
              disabled={completing || isLessonCompleted}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all ${
                isLessonCompleted
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 cursor-default'
                  : 'btn-primary'
              }`}
            >
              {completing ? <Loader2 size={16} className="animate-spin" /> : <Award size={16} />}
              {isLessonCompleted ? 'Đã hoàn thành bài này' : 'Hoàn thành bài'}
            </button>

            <button
              onClick={() => activeIdx < flatLessons.length - 1 && selectLesson(flatLessons[activeIdx + 1]._id)}
              disabled={activeIdx >= flatLessons.length - 1}
              className="btn-secondary text-sm flex items-center gap-1.5 disabled:opacity-40"
            >
              Bài tiếp theo <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CourseLearningPage({ params }: { params: { id: string } }) {
  return (
    <ProtectedRoute>
      <CourseLearningContent courseId={params.id} />
    </ProtectedRoute>
  );
}
