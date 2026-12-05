'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import {
  ArrowLeft, PenLine, Send, Loader2, CheckCircle, AlertCircle,
  BookOpen, Award, Sparkles, RotateCcw
} from 'lucide-react';

const typeLabel: Record<string, string> = {
  sentence_rewrite: 'Viết lại câu',
  email_reply: 'Viết email trả lời',
  short_paragraph: 'Viết đoạn văn',
};

function WritingDetailContent({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const router = useRouter();
  const [prompt, setPrompt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const res = await api.get(`/writing/${params.id}`);
        if (res.data.success) setPrompt(res.data.data);
      } catch {}
      finally { setLoading(false); }
    };
    fetchPrompt();
  }, [params.id]);

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

  const handleSubmit = async () => {
    if (!user) {
      router.push(`/dang-nhap?redirect=/luyen-viet/${params.id}`);
      return;
    }
    setError('');
    if (content.trim().length < 10) {
      setError('Bài viết quá ngắn, vui lòng viết ít nhất 10 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/writing/${params.id}/submit`, { content });
      if (res.data.success) {
        setResult(res.data.data);
        setShowSample(true);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Không thể nộp bài lúc này');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }
  if (!prompt) return <div className="text-center py-20 text-gray-500">Không tìm thấy đề bài</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <Link href="/luyen-viet" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:underline">
            <ArrowLeft size={15} /> Quay lại danh sách đề viết
          </Link>
          {user && (
            <Link href="/luyen-viet/lich-su" className="text-sm text-primary-600 hover:underline font-medium">
              Xem lịch sử bài viết →
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Cột đề bài & tiêu chí */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                  {typeLabel[prompt.type] || prompt.type}
                </span>
                <span className={`badge-${prompt.level}`}>{prompt.level}</span>
              </div>

              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{prompt.titleVi || prompt.title}</h1>

              <div className="space-y-2 text-sm">
                <p className="text-gray-800 dark:text-gray-200 font-medium">{prompt.instruction}</p>
                {prompt.instructionVi && (
                  <p className="text-gray-500 dark:text-gray-400 italic">{prompt.instructionVi}</p>
                )}
              </div>

              {prompt.originalSentence && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">Câu gốc:</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{prompt.originalSentence}</p>
                </div>
              )}

              {prompt.context && (
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 whitespace-pre-wrap text-xs sm:text-sm text-gray-700 dark:text-gray-200">
                  {prompt.context}
                </div>
              )}

              <div className="text-xs text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-700">
                Độ dài yêu cầu: <strong>{prompt.minWords} - {prompt.maxWords} từ</strong>
              </div>
            </div>

            {/* Tiêu chí chấm điểm */}
            {prompt.rubric && prompt.rubric.length > 0 && (
              <div className="card p-5">
                <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                  <Award size={16} className="text-primary-600" /> Tiêu chí chấm điểm
                </h2>
                <div className="space-y-2.5">
                  {prompt.rubric.map((r: any, i: number) => (
                    <div key={i} className="flex items-start justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">{r.criterion}</p>
                        {r.description && <p className="text-gray-500">{r.description}</p>}
                      </div>
                      <span className="font-bold text-primary-600 whitespace-nowrap">{r.maxPoints} đ</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Cột soạn thảo & Kết quả */}
          <div className="lg:col-span-3 space-y-6">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <PenLine size={18} className="text-primary-600" /> Bài làm của bạn
                </h2>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  wordCount >= prompt.minWords && wordCount <= prompt.maxWords
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                }`}>
                  {wordCount} / {prompt.minWords}-{prompt.maxWords} từ
                </span>
              </div>

              {error && (
                <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <textarea
                rows={11}
                className="input-field resize-y font-sans text-sm leading-relaxed"
                placeholder="Nhập bài viết tiếng Anh của bạn tại đây..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />

              <div className="flex items-center justify-between mt-4 gap-3">
                <button
                  type="button"
                  onClick={() => setShowSample(p => !p)}
                  className="btn-secondary text-sm py-2 px-4 flex items-center gap-1.5"
                >
                  <BookOpen size={15} /> {showSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu'}
                </button>

                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn-primary text-sm py-2.5 px-6 flex items-center gap-2"
                >
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  Nộp bài & Chấm điểm
                </button>
              </div>
            </div>

            {/* Kết quả chấm điểm */}
            {result?.submission && (
              <div className="card p-6 space-y-5 animate-fade-in">
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-4">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg flex items-center gap-2">
                      <Sparkles size={19} className="text-primary-600" /> Kết quả chấm điểm
                    </h3>
                    <p className="text-xs text-gray-500">Số từ đã viết: {result.submission.wordCount} từ</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-black text-primary-600">
                      {result.submission.totalScore}/{result.submission.maxScore}
                    </span>
                    <p className="text-xs text-gray-400">Tổng điểm</p>
                  </div>
                </div>

                {/* Điểm từng tiêu chí */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.submission.scores?.map((s: any, i: number) => (
                    <div key={i} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                      <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <span className="text-gray-700 dark:text-gray-200">{s.criterion}</span>
                        <span className="text-primary-600">{s.score}/{s.maxPoints}</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-600 rounded-full" style={{ width: `${(s.score / s.maxPoints) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Nhận xét */}
                <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800">
                  <p className="text-xs font-bold text-primary-700 dark:text-primary-300 mb-1">Nhận xét chi tiết:</p>
                  <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">{result.submission.feedback}</p>
                </div>

                {/* Lỗi sai & gợi ý sửa */}
                {result.submission.corrections && result.submission.corrections.length > 0 && (
                  <div>
                    <h4 className="font-bold text-sm text-gray-900 dark:text-white mb-2.5">Gợi ý sửa lỗi & Nâng cấp câu:</h4>
                    <div className="space-y-2.5">
                      {result.submission.corrections.map((err: any, i: number) => (
                        <div key={i} className="p-3 rounded-xl border border-amber-200 bg-amber-50/70 dark:bg-amber-900/10 dark:border-amber-800 text-xs space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="line-through text-red-600 font-medium">{err.original}</span>
                            <span>→</span>
                            <span className="text-green-700 dark:text-green-400 font-bold">{err.corrected}</span>
                          </div>
                          <p className="text-gray-600 dark:text-gray-300">💡 {err.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => { setResult(null); setContent(''); }}
                  className="btn-secondary text-sm flex items-center gap-1.5"
                >
                  <RotateCcw size={14} /> Viết lại bài mới
                </button>
              </div>
            )}

            {/* Bài mẫu */}
            {showSample && (
              <div className="card p-6 border-2 border-green-200 dark:border-green-800 animate-fade-in">
                <h3 className="font-bold text-green-700 dark:text-green-400 text-base mb-3 flex items-center gap-2">
                  <CheckCircle size={18} /> Bài mẫu tham khảo
                </h3>
                <div className="p-4 rounded-xl bg-green-50/60 dark:bg-green-900/10 text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                  {result?.sampleAnswer || prompt.sampleAnswer}
                </div>
                {(result?.sampleAnswerVi || prompt.sampleAnswerVi) && (
                  <p className="text-xs text-gray-500 italic mt-3 pl-3 border-l-2 border-green-300">
                    {result?.sampleAnswerVi || prompt.sampleAnswerVi}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WritingDetailPage({ params }: { params: { id: string } }) {
  return (
    <ProtectedRoute>
      <WritingDetailContent params={params} />
    </ProtectedRoute>
  );
}
