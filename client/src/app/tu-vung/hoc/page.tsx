'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import {
  ArrowLeft, RotateCw, CheckCircle, AlertCircle, ArrowRight,
  Loader2, Award, Brain
} from 'lucide-react';

type StepMode = 'flashcard' | 'choice' | 'fill' | 'type' | 'done';

const stepLabels: Record<Exclude<StepMode, 'done'>, string> = {
  flashcard: 'Bước 1/4: Xem thẻ (Flashcard)',
  choice: 'Bước 2/4: Chọn nghĩa đúng',
  fill: 'Bước 3/4: Điền từ vào câu',
  type: 'Bước 4/4: Gõ lại từ',
};

function HocTuVungContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const topicId = searchParams.get('topic') || '';
  const mode = searchParams.get('mode') || '';

  const [words, setWords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<StepMode>('flashcard');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // State cho các bước trắc nghiệm & nhập liệu
  const [selectedChoice, setSelectedChoice] = useState('');
  const [inputVal, setInputVal] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    const loadWords = async () => {
      setLoading(true);
      try {
        if (mode === 'bookmark' && user) {
          const res = await api.get('/vocab/my/bookmark');
          const list = (res.data.data || []).map((b: any) => b.word).filter(Boolean).slice(0, 8);
          setWords(list);
        } else {
          const params = new URLSearchParams({ limit: '8' });
          if (topicId) params.set('topic', topicId);
          const res = await api.get(`/vocab/words?${params}`);
          if (res.data.success) setWords(res.data.data);
        }
      } catch {}
      finally { setLoading(false); }
    };
    loadWords();
  }, [topicId, mode, user]);

  const currentWord = words[idx];

  // Tạo 4 lựa chọn cho bước chọn nghĩa
  const choices = useMemo(() => {
    if (!currentWord || words.length === 0) return [];
    const others = words.filter(w => w._id !== currentWord._id).map(w => w.meaning);
    const pool = Array.from(new Set(others)).slice(0, 3);
    const all = [currentWord.meaning, ...pool];
    return all.sort((a, b) => a.localeCompare(b));
  }, [currentWord, words]);

  const nextItem = () => {
    setFlipped(false);
    setSelectedChoice('');
    setInputVal('');
    setChecked(null);

    if (idx + 1 < words.length) {
      setIdx(idx + 1);
    } else {
      // Chuyển sang bước tiếp theo
      setIdx(0);
      if (step === 'flashcard') setStep('choice');
      else if (step === 'choice') setStep('fill');
      else if (step === 'fill') setStep('type');
      else if (step === 'type') setStep('done');
    }
  };

  const recordReview = async (wordId: string, isCorrect: boolean) => {
    if (!user) return;
    try {
      await api.post(`/vocab/my/review/${wordId}`, { quality: isCorrect ? 4 : 1 });
    } catch {}
  };

  const handleCheckChoice = (opt: string) => {
    if (checked !== null) return;
    setSelectedChoice(opt);
    const ok = opt === currentWord.meaning;
    setChecked(ok);
    if (ok) setCorrectCount(c => c + 1);
  };

  const handleCheckInput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checked !== null || !currentWord) return;
    const ok = inputVal.trim().toLowerCase() === currentWord.word.toLowerCase();
    setChecked(ok);
    if (ok) setCorrectCount(c => c + 1);
    if (step === 'type') {
      await recordReview(currentWord._id, ok);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary-600" />
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="text-gray-500 mb-4">Chưa có từ vựng nào để học.</p>
        <Link href="/tu-vung" className="btn-primary">Quay lại kho từ vựng</Link>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-14 px-4">
        <div className="max-w-lg mx-auto card p-8 text-center space-y-5">
          <Award size={56} className="text-primary-600 mx-auto" />
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Hoàn thành phiên học 4 bước!</h1>
          <p className="text-gray-500 text-sm">
            Bạn đã học <strong>{words.length}</strong> từ vựng và trả lời đúng <strong>{correctCount}</strong> lượt kiểm tra.
          </p>
          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <Link href="/tu-vung/on-tap" className="btn-primary flex items-center gap-2 text-sm">
              <Brain size={16} /> Ôn tập Spaced Repetition
            </Link>
            <Link href="/tu-vung" className="btn-secondary text-sm">
              Về kho từ vựng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const exampleEn = currentWord?.examples?.[0]?.english || '';
  const blankedExample = exampleEn
    ? exampleEn.replace(new RegExp(currentWord.word, 'gi'), '_____')
    : `Nghĩa tiếng Việt: ${currentWord.meaning}`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/tu-vung" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:underline">
            <ArrowLeft size={15} /> Kho từ vựng
          </Link>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
            {stepLabels[step]}
          </span>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-600 rounded-full transition-all"
              style={{ width: `${((idx + 1) / words.length) * 100}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-gray-500">{idx + 1}/{words.length}</span>
        </div>

        {/* Step 1: Flashcard */}
        {step === 'flashcard' && (
          <div className="space-y-5">
            <div
              onClick={() => setFlipped(f => !f)}
              className="card p-8 min-h-[280px] flex flex-col items-center justify-center text-center cursor-pointer select-none border-2 border-primary-100 dark:border-primary-900 hover:border-primary-400 transition-all"
            >
              {!flipped ? (
                <>
                  <span className="text-xs uppercase tracking-wider text-primary-600 font-semibold mb-2">
                    {currentWord.partOfSpeech}
                  </span>
                  <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-2">{currentWord.word}</h2>
                  <p className="text-gray-400 text-base">{currentWord.phonetic}</p>
                  <p className="text-xs text-gray-400 mt-6 flex items-center gap-1">
                    <RotateCw size={13} /> Nhấn vào thẻ để xem nghĩa
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-2xl font-bold text-primary-600 mb-3">{currentWord.meaning}</h3>
                  {currentWord.definition && (
                    <p className="text-sm text-gray-500 mb-3">{currentWord.definition}</p>
                  )}
                  {currentWord.examples?.[0] && (
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/60 text-sm max-w-md">
                      <p className="text-gray-800 dark:text-gray-200 italic">"{currentWord.examples[0].english}"</p>
                      <p className="text-xs text-gray-500 mt-1">{currentWord.examples[0].vietnamese}</p>
                    </div>
                  )}
                </>
              )}
            </div>

            <button onClick={nextItem} className="btn-primary w-full flex items-center justify-center gap-2">
              {idx + 1 < words.length ? 'Thẻ tiếp theo' : 'Sang Bước 2: Chọn nghĩa'} <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Step 2: Chọn nghĩa đúng */}
        {step === 'choice' && (
          <div className="card p-6 space-y-5">
            <div className="text-center">
              <p className="text-xs text-gray-400 mb-1">Chọn nghĩa đúng của từ:</p>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white">{currentWord.word}</h2>
              <p className="text-sm text-gray-400">{currentWord.phonetic}</p>
            </div>

            <div className="space-y-2.5">
              {choices.map((opt) => {
                const isSelected = selectedChoice === opt;
                const isRight = opt === currentWord.meaning;
                let cls = 'border-gray-200 dark:border-gray-600 hover:border-primary-400';
                if (checked !== null) {
                  if (isRight) cls = 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700';
                  else if (isSelected) cls = 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600';
                }
                return (
                  <button
                    key={opt}
                    onClick={() => handleCheckChoice(opt)}
                    disabled={checked !== null}
                    className={`w-full p-4 rounded-xl border-2 text-left font-medium text-sm transition-all ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {checked !== null && (
              <button onClick={nextItem} className="btn-primary w-full flex items-center justify-center gap-2">
                Tiếp tục <ArrowRight size={16} />
              </button>
            )}
          </div>
        )}

        {/* Step 3 & 4: Điền từ / Gõ lại từ */}
        {(step === 'fill' || step === 'type') && (
          <form onSubmit={handleCheckInput} className="card p-6 space-y-5">
            <div>
              <p className="text-xs text-primary-600 font-semibold mb-1">
                {step === 'fill' ? 'Điền từ tiếng Anh phù hợp vào chỗ trống:' : 'Gõ lại chính xác từ tiếng Anh theo nghĩa sau:'}
              </p>
              {step === 'fill' ? (
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/60 text-base text-gray-800 dark:text-gray-200">
                  <p className="font-medium">{blankedExample}</p>
                  <p className="text-xs text-gray-500 mt-1.5">Gợi ý nghĩa: <strong>{currentWord.meaning}</strong></p>
                </div>
              ) : (
                <div className="text-center py-3">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{currentWord.meaning}</h2>
                  <p className="text-sm text-gray-400 mt-1">{currentWord.phonetic} · {currentWord.partOfSpeech}</p>
                </div>
              )}
            </div>

            <input
              type="text"
              className="input-field text-center text-lg font-bold"
              placeholder="Nhập từ tiếng Anh..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={checked !== null}
              autoFocus
            />

            {checked !== null && (
              <div className={`p-3 rounded-xl flex items-center gap-2 text-sm ${checked ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                {checked ? <CheckCircle size={17} /> : <AlertCircle size={17} />}
                <span>
                  {checked ? 'Chính xác!' : `Chưa đúng. Đáp án đúng là: ${currentWord.word}`}
                </span>
              </div>
            )}

            {checked === null ? (
              <button type="submit" className="btn-primary w-full">Kiểm tra</button>
            ) : (
              <button type="button" onClick={nextItem} className="btn-primary w-full flex items-center justify-center gap-2">
                Tiếp tục <ArrowRight size={16} />
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export default function HocTuVungPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><Loader2 size={32} className="animate-spin text-primary-600" /></div>}>
        <HocTuVungContent />
      </Suspense>
    </ProtectedRoute>
  );
}
