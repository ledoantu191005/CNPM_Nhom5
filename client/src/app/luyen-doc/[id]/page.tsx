'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import {
  Languages, Plus, CheckCircle, AlertCircle, Loader2,
  BookmarkPlus, ArrowLeft, BookOpen, Check, RotateCcw
} from 'lucide-react';

interface WordInfo {
  _id?: string;
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  meaning: string;
  example?: string;
}

interface Passage {
  _id: string;
  title: string;
  titleVi: string;
  topic: string;
  level: string;
  paragraphs: { english: string; vietnamese: string }[];
  questions: { _id: string; question: string; questionVi?: string; options: string[] }[];
  keyWords: WordInfo[];
}

function ReadingDetailContent({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const [passage, setPassage] = useState<Passage | null>(null);
  const [loading, setLoading] = useState(true);
  const [bilingual, setBilingual] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedWord, setSelectedWord] = useState<WordInfo | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [bookmarkMsg, setBookmarkMsg] = useState('');

  useEffect(() => {
    const fetchPassage = async () => {
      try {
        const res = await api.get(`/reading/${params.id}`);
        if (res.data.success) setPassage(res.data.data);
      } catch {}
      finally { setLoading(false); }
    };
    fetchPassage();
  }, [params.id]);

  // Click vào bất kỳ từ nào trong đoạn văn để tra nghĩa
  const handleWordClick = async (rawToken: string) => {
    const clean = rawToken.replace(/[^a-zA-Z'-]/g, '');
    if (!clean || clean.length < 2) return;

    setBookmarkMsg('');
    // 1. Kiểm tra trong keyWords của bài đọc trước
    const kwMatch = passage?.keyWords?.find(
      (kw) => kw.word.toLowerCase() === clean.toLowerCase()
    );
    if (kwMatch) {
      setSelectedWord(kwMatch);
      return;
    }

    // 2. Tra trong database VocabWord
    setLookupLoading(true);
    try {
      const res = await api.get(`/vocab/lookup?word=${encodeURIComponent(clean)}`);
      const found = res.data?.data;
      if (found) {
        setSelectedWord({
          _id: found._id,
          word: found.word,
          phonetic: found.phonetic,
          partOfSpeech: found.partOfSpeech,
          meaning: found.meaning,
          example: found.examples?.[0]?.english || '',
        });
      } else {
        setSelectedWord({
          word: clean,
          phonetic: '',
          partOfSpeech: 'other',
          meaning: 'Chưa có trong từ điển mẫu — bạn vẫn có thể thêm vào giỏ để tự học.',
        });
      }
    } catch {
      setSelectedWord({
        word: clean,
        partOfSpeech: 'other',
        meaning: 'Không thể tra cứu lúc này.',
      });
    } finally {
      setLookupLoading(false);
    }
  };

  // Render đoạn văn với từng từ có thể click
  const renderClickableText = (text: string) => {
    const tokens = text.split(/(\s+)/);
    return tokens.map((token, idx) => {
      const clean = token.replace(/[^a-zA-Z'-]/g, '');
      if (!clean || clean.length < 2) {
        return <span key={idx}>{token}</span>;
      }
      const isSelected = selectedWord?.word.toLowerCase() === clean.toLowerCase();
      return (
        <span
          key={idx}
          onClick={() => handleWordClick(token)}
          className={`cursor-pointer rounded px-0.5 transition-colors ${
            isSelected
              ? 'bg-primary-200 dark:bg-primary-800 text-primary-900 dark:text-white font-semibold'
              : 'hover:bg-primary-100 dark:hover:bg-primary-900/40 hover:text-primary-700 dark:hover:text-primary-300'
          }`}
          title="Click để tra nghĩa"
        >
          {token}
        </span>
      );
    });
  };

  const handleBookmark = async (wordInfo: WordInfo) => {
    if (!user) {
      setBookmarkMsg('Vui lòng đăng nhập để thêm từ vào giỏ.');
      return;
    }
    setBookmarkMsg('');
    try {
      const res = await api.post('/vocab/bookmark', {
        wordId: wordInfo._id,
        word: wordInfo.word,
        phonetic: wordInfo.phonetic,
        partOfSpeech: wordInfo.partOfSpeech,
        meaning: wordInfo.meaning,
        example: wordInfo.example,
      });
      if (res.data.success) {
        setBookmarked(prev => {
          const next = new Set(prev);
          next.add(wordInfo.word.toLowerCase());
          return next;
        });
        setBookmarkMsg('Đã thêm vào giỏ từ vựng!');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Không thể thêm vào giỏ';
      if (msg.includes('đã có')) {
        setBookmarked(prev => {
          const next = new Set(prev);
          next.add(wordInfo.word.toLowerCase());
          return next;
        });
      }
      setBookmarkMsg(msg);
    }
  };

  const handleSubmit = async () => {
    if (!passage) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/reading/${passage._id}/submit`, { answers });
      setResult(res.data.data);
    } catch {}
    finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }
  if (!passage) return <div className="text-center py-20">Không tìm thấy bài đọc</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 py-6 px-4">
        <div className="max-w-5xl mx-auto">
          <Link href="/luyen-doc" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:underline mb-3">
            <ArrowLeft size={15} /> Thư viện bài đọc
          </Link>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{passage.titleVi || passage.title}</h1>
              <p className="text-gray-500 text-sm italic">{passage.title}</p>
            </div>
            <button
              onClick={() => setBilingual(p => !p)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                bilingual
                  ? 'bg-primary-600 text-white'
                  : 'border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-primary-400'
              }`}
            >
              <Languages size={16} />
              {bilingual ? 'Ẩn bản dịch song ngữ' : 'Bật bản dịch song ngữ'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Nội dung bài đọc + Câu hỏi */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <p className="text-xs text-primary-600 dark:text-primary-400 mb-4 flex items-center gap-1.5 font-medium">
                <BookOpen size={14} /> Mẹo: Click vào bất kỳ từ tiếng Anh nào trong bài để tra nghĩa và thêm vào giỏ từ vựng.
              </p>
              <div className="space-y-5">
                {passage.paragraphs.map((para, idx) => (
                  <div key={idx}>
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap text-base">
                      {renderClickableText(para.english)}
                    </p>
                    {bilingual && para.vietnamese && (
                      <p className="text-sm text-blue-600 dark:text-blue-400 italic mt-2 pl-3 border-l-2 border-blue-300 leading-relaxed whitespace-pre-wrap">
                        {para.vietnamese}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Bài tập trắc nghiệm sau bài đọc */}
            {!result ? (
              <div className="card p-6">
                <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-5">Câu hỏi đọc hiểu</h3>
                <div className="space-y-6">
                  {passage.questions.map((q, idx) => (
                    <div key={q._id}>
                      <p className="font-medium text-gray-900 dark:text-white mb-3">
                        Câu {idx + 1}. {q.question}
                        {q.questionVi && <span className="block text-sm font-normal text-gray-500 italic">{q.questionVi}</span>}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, i) => (
                          <label
                            key={opt}
                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                              answers[q._id] === opt
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                : 'border-gray-200 dark:border-gray-600 hover:border-primary-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q._id}
                              value={opt}
                              checked={answers[q._id] === opt}
                              onChange={() => setAnswers(a => ({ ...a, [q._id]: opt }))}
                              className="sr-only"
                            />
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                                answers[q._id] === opt ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600'
                              }`}
                            >
                              {['A', 'B', 'C', 'D'][i]}
                            </span>
                            <span className="text-gray-800 dark:text-gray-200 text-sm">{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full mt-6 flex items-center justify-center gap-2">
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : null} Nộp bài & Chấm điểm
                </button>
              </div>
            ) : (
              <div className="card p-6">
                <div className="text-center mb-6">
                  <div className={`text-5xl font-black mb-1 ${result.percentage >= 70 ? 'text-green-600' : 'text-orange-500'}`}>
                    {result.percentage}%
                  </div>
                  <p className="text-gray-500">Đúng {result.correct}/{result.total} câu</p>
                </div>
                <div className="space-y-4">
                  {result.results?.map((r: any, idx: number) => (
                    <div
                      key={r.questionId}
                      className={`rounded-xl p-4 border ${
                        r.isCorrect ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : 'border-red-200 bg-red-50 dark:bg-red-900/10'
                      }`}
                    >
                      <div className="flex items-start gap-2 mb-1">
                        {r.isCorrect ? <CheckCircle size={16} className="text-green-600 mt-0.5" /> : <AlertCircle size={16} className="text-red-500 mt-0.5" />}
                        <span className="font-medium text-sm text-gray-900 dark:text-white">Câu {idx + 1}: {r.question}</span>
                      </div>
                      <p className="ml-6 text-xs text-gray-500">
                        Bạn chọn: <strong className={r.isCorrect ? 'text-green-700' : 'text-red-600'}>{r.userAnswer || 'Chưa trả lời'}</strong>
                      </p>
                      {!r.isCorrect && (
                        <p className="ml-6 text-xs text-green-700 dark:text-green-400">
                          Đáp án đúng: <strong>{r.correctAnswer}</strong>
                        </p>
                      )}
                      {r.explanation && <p className="ml-6 text-xs text-gray-500 italic mt-1">💡 {r.explanation}</p>}
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => { setResult(null); setAnswers({}); }}
                  className="btn-secondary w-full mt-5 flex items-center justify-center gap-2 text-sm"
                >
                  <RotateCcw size={15} /> Làm lại bài tập
                </button>
              </div>
            )}
          </div>

          {/* Sidebar tra từ & từ vựng bài đọc */}
          <div className="space-y-4">
            {/* Khung từ đang chọn */}
            <div className="card p-5 border-2 border-primary-200 dark:border-primary-800 sticky top-20">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-3 flex items-center gap-2">
                <BookmarkPlus size={17} className="text-primary-600" /> Tra từ nhanh
              </h3>

              {lookupLoading ? (
                <div className="py-6 text-center">
                  <Loader2 size={24} className="animate-spin text-primary-600 mx-auto" />
                </div>
              ) : selectedWord ? (
                <div className="space-y-2.5">
                  <div>
                    <h4 className="font-black text-primary-700 dark:text-primary-300 text-xl">{selectedWord.word}</h4>
                    <p className="text-xs text-gray-400">
                      {selectedWord.phonetic && `${selectedWord.phonetic} · `}
                      <span className="capitalize text-primary-600 font-medium">{selectedWord.partOfSpeech || 'word'}</span>
                    </p>
                  </div>
                  <p className="text-sm text-gray-900 dark:text-white font-medium">{selectedWord.meaning}</p>
                  {selectedWord.example && (
                    <p className="text-xs text-gray-500 italic border-l-2 border-primary-300 pl-2">
                      "{selectedWord.example}"
                    </p>
                  )}

                  <button
                    onClick={() => handleBookmark(selectedWord)}
                    disabled={bookmarked.has(selectedWord.word.toLowerCase())}
                    className={`w-full mt-2 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      bookmarked.has(selectedWord.word.toLowerCase())
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'btn-primary'
                    }`}
                  >
                    {bookmarked.has(selectedWord.word.toLowerCase()) ? (
                      <><Check size={14} /> Đã thêm vào giỏ từ vựng</>
                    ) : (
                      <><Plus size={14} /> Thêm vào giỏ từ vựng</>
                    )}
                  </button>
                  {bookmarkMsg && (
                    <p className="text-xs text-center text-gray-500">{bookmarkMsg}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-400 py-2">
                  Click vào một từ bất kỳ trong bài đọc hoặc danh sách bên dưới để xem nghĩa và thêm vào giỏ từ vựng.
                </p>
              )}

              {/* Từ vựng trọng tâm của bài */}
              {passage.keyWords && passage.keyWords.length > 0 && (
                <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-700 dark:text-gray-300 text-xs uppercase tracking-wider mb-2.5">
                    Từ khóa trong bài
                  </h4>
                  <div className="space-y-2">
                    {passage.keyWords.map((kw, idx) => (
                      <div
                        key={idx}
                        onClick={() => { setSelectedWord(kw); setBookmarkMsg(''); }}
                        className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/60 cursor-pointer hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">{kw.word}</span>
                          <span className="block text-xs text-gray-500">{kw.meaning}</span>
                        </div>
                        <Plus size={15} className="text-primary-600 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReadingDetailPage({ params }: { params: { id: string } }) {
  return (
    <ProtectedRoute>
      <ReadingDetailContent params={params} />
    </ProtectedRoute>
  );
}
