'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { ArrowLeft, Brain, CheckCircle, Loader2, Sparkles } from 'lucide-react';

function OnTapContent() {
  const [dueList, setDueList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<string>('');

  useEffect(() => {
    const fetchDue = async () => {
      try {
        const res = await api.get('/vocab/my/review');
        if (res.data.success) setDueList(res.data.data);
      } catch {}
      finally { setLoading(false); }
    };
    fetchDue();
  }, []);

  const currentItem = dueList[idx];

  const handleRate = async (quality: number) => {
    if (!currentItem?.word?._id || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/vocab/my/review/${currentItem.word._id}`, { quality });
      if (res.data.success) {
        const iv = res.data.data.interval;
        setLastResult(`Đã lên lịch ôn lại sau ${iv} ngày.`);
        setShowAnswer(false);
        setIdx(i => i + 1);
      }
    } catch {}
    finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/tu-vung" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:underline">
            <ArrowLeft size={15} /> Kho từ vựng
          </Link>
          <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
            <Brain size={14} className="text-primary-600" /> Spaced Repetition
          </span>
        </div>

        {lastResult && (
          <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 text-xs text-center font-medium">
            {lastResult}
          </div>
        )}

        {!currentItem ? (
          <div className="card p-10 text-center space-y-4">
            <CheckCircle size={52} className="text-green-500 mx-auto" />
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">
              {dueList.length === 0 ? 'Hôm nay không có từ cần ôn!' : 'Bạn đã hoàn thành ôn tập hôm nay!'}
            </h1>
            <p className="text-sm text-gray-500">
              Thêm từ mới vào giỏ từ vựng hoặc học thêm chủ đề mới để mở rộng vốn từ TOEIC.
            </p>
            <div className="flex justify-center gap-3">
              <Link href="/tu-vung" className="btn-primary text-sm flex items-center gap-2">
                <Sparkles size={15} /> Về kho từ vựng
              </Link>
            </div>
          </div>
        ) : (
          <div className="card p-8 space-y-6 text-center">
            <div className="text-xs text-gray-400">
              Từ {idx + 1} / {dueList.length}
            </div>

            <div>
              <span className="text-xs uppercase tracking-wider text-primary-600 font-semibold">
                {currentItem.word?.partOfSpeech}
              </span>
              <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-1">
                {currentItem.word?.word}
              </h2>
              <p className="text-gray-400 text-sm mt-1">{currentItem.word?.phonetic}</p>
            </div>

            {!showAnswer ? (
              <button onClick={() => setShowAnswer(true)} className="btn-primary w-full py-3">
                Hiện nghĩa & ví dụ
              </button>
            ) : (
              <div className="space-y-5 animate-fade-in">
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/60 space-y-2">
                  <p className="text-xl font-bold text-primary-600">{currentItem.word?.meaning}</p>
                  {currentItem.word?.examples?.[0] && (
                    <p className="text-xs text-gray-500 italic">"{currentItem.word.examples[0].english}"</p>
                  )}
                </div>

                <div>
                  <p className="text-xs text-gray-500 mb-3">Mức độ nhớ của bạn?</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button onClick={() => handleRate(1)} disabled={submitting} className="p-2.5 rounded-xl bg-red-100 text-red-700 hover:bg-red-200 text-xs font-bold">
                      Quên (1 ngày)
                    </button>
                    <button onClick={() => handleRate(2)} disabled={submitting} className="p-2.5 rounded-xl bg-orange-100 text-orange-700 hover:bg-orange-200 text-xs font-bold">
                      Khó (Ôn sớm)
                    </button>
                    <button onClick={() => handleRate(4)} disabled={submitting} className="p-2.5 rounded-xl bg-blue-100 text-blue-700 hover:bg-blue-200 text-xs font-bold">
                      Nhớ
                    </button>
                    <button onClick={() => handleRate(5)} disabled={submitting} className="p-2.5 rounded-xl bg-green-100 text-green-700 hover:bg-green-200 text-xs font-bold">
                      Rất nhớ
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OnTapTuVungPage() {
  return (
    <ProtectedRoute>
      <OnTapContent />
    </ProtectedRoute>
  );
}
