'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import QuestionRenderer from '@/components/test/QuestionRenderer';
import { QuestionItem } from '@/components/test/ReadingComprehensionQuestion';
import {
  Clock, ChevronLeft, ChevronRight, Flag, CheckCircle,
  AlertCircle, Loader2, GraduationCap, ArrowRight, Save
} from 'lucide-react';

const levelLabels: Record<string, string> = {
  beginner: 'Cơ bản',
  elementary: 'Sơ cấp',
  intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao',
  advanced: 'Nâng cao',
};

const levelColors: Record<string, string> = {
  beginner: 'text-green-600',
  elementary: 'text-blue-600',
  intermediate: 'text-yellow-600',
  'upper-intermediate': 'text-orange-600',
  advanced: 'text-red-600',
};

export default function LamBaiPage({ params }: { params: { id: string } }) {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [test, setTest] = useState<any>(null);
  const [attemptId, setAttemptId] = useState('');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>('');
  const autoSaveRef = useRef<NodeJS.Timeout>();

  // Tải đề thi và bắt đầu làm bài (cho phép cả khách vãng lai và học viên)
  useEffect(() => {
    if (authLoading) return;

    const startTest = async () => {
      try {
        const testRes = await api.get(`/tests/${params.id}`);
        setTest(testRes.data.data);

        const startRes = await api.post(`/tests/${params.id}/start`);
        setAttemptId(startRes.data.data.attemptId);
        setQuestions(startRes.data.data.questions.sort((a: QuestionItem, b: QuestionItem) => a.order - b.order));
        setTimeLeft(startRes.data.data.duration * 60);
      } catch (err) {
        console.error('Lỗi bắt đầu test:', err);
      } finally {
        setLoading(false);
      }
    };
    startTest();
  }, [params.id, authLoading]);

  const handleSubmit = useCallback(async (status = 'completed') => {
    if (submitting || !attemptId) return;
    setSubmitting(true);
    setShowConfirm(false);
    try {
      const answersArray = questions.map(q => ({
        questionId: q._id,
        answer: answers[q._id] || ''
      }));
      const timeSpent = test ? Math.max(0, test.duration * 60 - timeLeft) : 0;
      const res = await api.post(`/tests/attempts/${attemptId}/submit`, { answers: answersArray, timeSpent, status });
      setResult(res.data.data);
    } catch (err) {
      console.error('Lỗi nộp bài:', err);
    } finally {
      setSubmitting(false);
    }
  }, [submitting, attemptId, questions, answers, test, timeLeft]);

  // Đồng hồ đếm ngược & tự nộp khi hết giờ
  useEffect(() => {
    if (!timeLeft || result) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit('timed_out');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, result, handleSubmit]);

  // Tự động lưu mỗi 30 giây
  const autoSave = useCallback(async () => {
    if (!attemptId || result) return;
    try {
      const answersArray = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }));
      await api.put(`/tests/attempts/${attemptId}/save`, { answers: answersArray });
      setLastSaved(new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch {}
  }, [attemptId, answers, result]);

  useEffect(() => {
    if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    autoSaveRef.current = setInterval(autoSave, 30000);
    return () => { if (autoSaveRef.current) clearInterval(autoSaveRef.current); };
  }, [autoSave]);

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const toggleFlag = (questionId: string) => {
    setFlagged(prev => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={40} className="animate-spin text-primary-600 mx-auto mb-3" />
          <p className="text-gray-500">Đang tải đề thi...</p>
        </div>
      </div>
    );
  }

  // Hiển thị kết quả sau khi nộp
  if (result) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Tổng quan điểm */}
          <div className="card p-8 text-center">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Kết quả: {test?.titleVi || test?.title}
            </h1>
            <div className={`text-6xl font-black mb-2 ${result.percentage >= 70 ? 'text-green-600' : result.percentage >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
              {result.percentage}%
            </div>
            <p className="text-gray-500 mb-6">
              Bạn đúng <strong>{result.correctCount}/{result.totalQuestions}</strong> câu ·{' '}
              <strong>{result.score}/{result.totalPoints}</strong> điểm
            </p>

            {/* Đề xuất Level */}
            <div className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-5 mb-6">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Level đề xuất của bạn</p>
              <p className={`text-2xl font-black ${levelColors[result.suggestedLevel] || 'text-primary-600'}`}>
                {levelLabels[result.suggestedLevel] || result.suggestedLevel}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Dựa trên điểm số, hệ thống đã chọn các khóa học phù hợp bên dưới cho bạn.
              </p>
            </div>

            {/* Phân tích theo kỹ năng */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {Object.entries(result.skillAnalysis || {}).map(([skill, data]: any) => (
                <div key={skill} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-1">
                    {skill === 'reading' ? 'Đọc hiểu' : skill === 'writing' ? 'Viết' : 'Từ vựng / Ngữ pháp'}
                  </p>
                  <p className="font-bold text-gray-900 dark:text-white">
                    {data.correct}/{data.total}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              <a href="#answer-review" className="btn-secondary">
                Xem lại đáp án
              </a>
              {user ? (
                <Link href="/test-dau-vao/lich-su" className="btn-secondary">
                  Lịch sử làm bài
                </Link>
              ) : (
                <Link href={`/dang-nhap?redirect=/test-dau-vao/${params.id}`} className="btn-secondary">
                  Đăng nhập để lưu kết quả
                </Link>
              )}
              <Link href="/khoa-hoc" className="btn-primary">
                Tất cả khóa học
              </Link>
            </div>
            {!user && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
                Đăng nhập hoặc đăng ký tài khoản học viên để mở khóa Luyện đọc, Luyện viết, Từ vựng và đăng ký học các khóa học.
              </p>
            )}
          </div>

          {/* Đề xuất khóa học phù hợp */}
          {result.recommendedCourses && result.recommendedCourses.length > 0 && (
            <div className="card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-4 flex items-center gap-2">
                <GraduationCap size={20} className="text-primary-600" />
                Khóa học được đề xuất cho bạn
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.recommendedCourses.map((course: any) => (
                  <Link
                    key={course._id}
                    href={`/khoa-hoc/${course._id}`}
                    className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-400 transition-all flex items-center justify-between gap-3 group"
                  >
                    <div>
                      <span className={`badge-${course.level} mb-1.5 inline-block`}>
                        {levelLabels[course.level] || course.level}
                      </span>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-primary-600">
                        {course.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">{course.description}</p>
                    </div>
                    <ArrowRight size={18} className="text-primary-600 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Xem lại đáp án chi tiết */}
          <div id="answer-review" className="card p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-lg">Xem lại đáp án chi tiết</h3>
            <div className="space-y-4">
              {result.answers?.map((ans: any, idx: number) => {
                const q = questions.find(item => item._id === ans.questionId);
                return (
                  <div
                    key={ans.questionId}
                    className={`border rounded-xl p-4 ${
                      ans.isCorrect
                        ? 'border-green-200 bg-green-50 dark:bg-green-900/10 dark:border-green-800'
                        : 'border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-800'
                    }`}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      {ans.isCorrect ? (
                        <CheckCircle size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                      )}
                      <span className="font-medium text-sm text-gray-900 dark:text-white">
                        Câu {idx + 1}: {q?.question}
                      </span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm">
                      <p className="text-gray-600 dark:text-gray-300">
                        Bạn chọn: <strong className={ans.isCorrect ? 'text-green-700' : 'text-red-600'}>{ans.userAnswer || '(Chưa trả lời)'}</strong>
                      </p>
                      {!ans.isCorrect && ans.correctAnswer && (
                        <p className="text-green-700 dark:text-green-400">
                          Đáp án đúng: <strong>{ans.correctAnswer}</strong>
                        </p>
                      )}
                      {ans.explanation && (
                        <p className="text-gray-500 dark:text-gray-400 italic mt-1">💡 {ans.explanation}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  if (!currentQ) return null;

  const answeredCount = Object.keys(answers).filter(k => answers[k]?.trim()).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header thanh làm bài */}
      <div className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="font-semibold text-gray-700 dark:text-gray-200 truncate max-w-xs">
            {test?.titleVi || test?.title || 'Bài Test'}
          </div>

          <div className={`flex items-center gap-2 font-mono text-lg font-bold px-4 py-1.5 rounded-xl ${timeLeft < 300 ? 'bg-red-100 dark:bg-red-900/40 text-red-600 animate-pulse' : 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'}`}>
            <Clock size={18} />
            {formatTime(timeLeft)}
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-500">
            {lastSaved && (
              <span className="hidden md:inline-flex items-center gap-1 text-green-600 dark:text-green-400">
                <Save size={13} /> Đã lưu {lastSaved}
              </span>
            )}
            <span>{answeredCount}/{questions.length} câu</span>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto px-4 py-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Thanh điều hướng số câu */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="card p-4 sticky top-24">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Điều hướng câu hỏi</p>
              <div className="grid grid-cols-5 gap-1.5">
                {questions.map((q, idx) => {
                  const isAnswered = !!answers[q._id]?.trim();
                  const isFlagged = flagged.has(q._id);
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q._id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`w-9 h-9 rounded-lg text-xs font-semibold transition-all ${
                        isCurrent
                          ? 'bg-primary-600 text-white ring-2 ring-primary-300'
                          : isFlagged
                          ? 'bg-orange-400 text-white'
                          : isAnswered
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center gap-2"><span className="w-4 h-4 bg-primary-600 rounded inline-block" /> Đang xem</div>
                <div className="flex items-center gap-2"><span className="w-4 h-4 bg-green-500 rounded inline-block" /> Đã làm</div>
                <div className="flex items-center gap-2"><span className="w-4 h-4 bg-orange-400 rounded inline-block" /> Đánh dấu xem lại</div>
                <div className="flex items-center gap-2"><span className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded inline-block" /> Chưa làm</div>
              </div>
            </div>
          </div>

          {/* Component câu hỏi theo dạng đề */}
          <div className="lg:col-span-3 order-1 lg:order-2">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-400">
                  Câu {currentIdx + 1}/{questions.length} · {currentQ.points} điểm
                </span>
                <button
                  onClick={() => toggleFlag(currentQ._id)}
                  className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${flagged.has(currentQ._id) ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                  <Flag size={15} />
                  {flagged.has(currentQ._id) ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}
                </button>
              </div>

              {/* Render component riêng theo dạng bài */}
              <QuestionRenderer
                question={currentQ}
                answer={answers[currentQ._id] || ''}
                onAnswer={handleAnswer}
              />

              {/* Nút Trước / Sau */}
              <div className="flex items-center justify-between mt-8 pt-5 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => setCurrentIdx(p => Math.max(0, p - 1))}
                  disabled={currentIdx === 0}
                  className="btn-secondary flex items-center gap-2 disabled:opacity-40"
                >
                  <ChevronLeft size={18} /> Trước
                </button>

                {currentIdx === questions.length - 1 ? (
                  <button
                    onClick={() => setShowConfirm(true)}
                    disabled={submitting}
                    className="btn-primary flex items-center gap-2"
                  >
                    {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                    Nộp bài
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentIdx(p => Math.min(questions.length - 1, p + 1))}
                    className="btn-primary flex items-center gap-2"
                  >
                    Sau <ChevronRight size={18} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer nộp bài */}
      <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-3 px-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="text-sm text-gray-500">Đã làm: {answeredCount}/{questions.length} câu</span>
          <div className="flex items-center gap-2">
            <button onClick={autoSave} className="btn-secondary text-sm py-2 px-4">
              Lưu tạm
            </button>
            <button onClick={() => setShowConfirm(true)} disabled={submitting} className="btn-primary text-sm py-2 px-6">
              Nộp bài
            </button>
          </div>
        </div>
      </div>

      {/* Modal xác nhận nộp bài */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-xl animate-fade-in">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Xác nhận nộp bài?</h3>
            <p className="text-gray-500 text-sm mb-5">
              Bạn đã trả lời <strong>{answeredCount}/{questions.length}</strong> câu.
              {answeredCount < questions.length && ` Còn ${questions.length - answeredCount} câu chưa làm.`}
              <br />Bạn có chắc muốn nộp bài ngay bây giờ không?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)} className="btn-secondary flex-1">Tiếp tục làm</button>
              <button onClick={() => handleSubmit()} disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                Nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
