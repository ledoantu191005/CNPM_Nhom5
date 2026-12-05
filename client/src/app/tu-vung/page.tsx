'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import {
  Search, Plus, Check, Trash2, BookOpen, Brain, Layers,
  Loader2, Sparkles, ShoppingBag, ArrowRight
} from 'lucide-react';

const levelLabel: Record<string, string> = {
  beginner: 'Cơ bản', elementary: 'Sơ cấp', intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao', advanced: 'Nâng cao',
};

function TuVungContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<'all' | 'basket'>('all');
  const [topics, setTopics] = useState<any[]>([]);
  const [words, setWords] = useState<any[]>([]);
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUserVocabData = useCallback(async () => {
    if (!user) return;
    try {
      const [bmRes, statsRes] = await Promise.all([
        api.get('/vocab/my/bookmark'),
        api.get('/vocab/my/stats'),
      ]);
      if (bmRes.data.success) setBookmarks(bmRes.data.data);
      if (statsRes.data.success) setStats(statsRes.data.data);
    } catch {}
  }, [user]);

  useEffect(() => {
    api.get('/vocab/topics').then(res => {
      if (res.data.success) setTopics(res.data.data);
    }).catch(() => {});
    fetchUserVocabData();
  }, [fetchUserVocabData]);

  useEffect(() => {
    const fetchWords = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(page), limit: '18' });
        if (selectedTopic) params.set('topic', selectedTopic);
        if (selectedLevel) params.set('level', selectedLevel);
        if (search.trim()) params.set('search', search.trim());
        const res = await api.get(`/vocab/words?${params}`);
        if (res.data.success) {
          setWords(res.data.data);
          setTotalPages(res.data.pagination?.pages || 1);
        }
      } catch {}
      finally { setLoading(false); }
    };
    fetchWords();
  }, [selectedTopic, selectedLevel, search, page]);

  const bookmarkedIds = new Set(bookmarks.map(b => b.word?._id).filter(Boolean));

  const handleAddBookmark = async (wordId: string) => {
    if (!user) {
      router.push('/dang-nhap?redirect=/tu-vung');
      return;
    }
    try {
      const res = await api.post('/vocab/bookmark', { wordId });
      if (res.data.success) await fetchUserVocabData();
    } catch {}
  };

  const handleRemoveBookmark = async (wordId: string) => {
    try {
      await api.delete(`/vocab/bookmark/${wordId}`);
      await fetchUserVocabData();
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-r from-primary-600 to-teal-600 py-14 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">Từ Vựng TOEIC Thông Minh</h1>
          <p className="text-primary-100 text-lg">
            100+ từ vựng theo chủ đề • Học 4 bước nhỏ • Ôn tập Spaced Repetition
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Thống kê & Hành động nhanh */}
        <div className="card p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {user && stats ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/20 text-center">
                  <p className="text-2xl font-black text-green-600">{stats.mastered || 0}</p>
                  <p className="text-xs text-gray-500">Đã thuộc</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-center">
                  <p className="text-2xl font-black text-blue-600">{(stats.learning || 0) + (stats.review || 0) + (stats.new || 0)}</p>
                  <p className="text-xs text-gray-500">Đang học</p>
                </div>
                <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-900/20 text-center">
                  <p className="text-2xl font-black text-orange-600">{stats.dueToday || 0}</p>
                  <p className="text-xs text-gray-500">Cần ôn hôm nay</p>
                </div>
                <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-center">
                  <p className="text-2xl font-black text-primary-600">{bookmarks.length}</p>
                  <p className="text-xs text-gray-500">Giỏ từ vựng</p>
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                Đăng nhập để lưu giỏ từ vựng, theo dõi thống kê và ôn tập theo lịch Spaced Repetition.
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/tu-vung/hoc${selectedTopic ? `?topic=${selectedTopic}` : ''}`}
                className="btn-primary text-sm flex items-center gap-2"
              >
                <Layers size={16} /> Học 4 bước
              </Link>
              <Link href="/tu-vung/on-tap" className="btn-secondary text-sm flex items-center gap-2">
                <Brain size={16} /> Ôn tập hôm nay
              </Link>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
              tab === 'all' ? 'bg-primary-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <BookOpen size={16} /> Kho từ vựng
          </button>
          <button
            onClick={() => setTab('basket')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
              tab === 'basket' ? 'bg-primary-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <ShoppingBag size={16} /> Giỏ từ vựng ({bookmarks.length})
          </button>
        </div>

        {tab === 'all' ? (
          <>
            {/* Chủ đề */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setSelectedTopic(''); setPage(1); }}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  selectedTopic === ''
                    ? 'bg-primary-600 text-white'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                }`}
              >
                Tất cả chủ đề
              </button>
              {topics.map(t => (
                <button
                  key={t._id}
                  onClick={() => { setSelectedTopic(t._id); setPage(1); }}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 ${
                    selectedTopic === t._id
                      ? 'bg-primary-600 text-white'
                      : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <span>{t.icon}</span> {t.nameVi || t.name}
                </button>
              ))}
            </div>

            {/* Tìm kiếm & Lọc level */}
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  className="input-field pl-10 text-sm"
                  placeholder="Tìm từ vựng tiếng Anh..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
              </div>
              <select
                value={selectedLevel}
                onChange={(e) => { setSelectedLevel(e.target.value); setPage(1); }}
                className="input-field w-auto text-sm pr-8"
              >
                <option value="">Tất cả level</option>
                {Object.entries(levelLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>

            {/* Danh sách từ */}
            {loading ? (
              <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-600" /></div>
            ) : words.length === 0 ? (
              <div className="text-center py-16 text-gray-400">Không tìm thấy từ vựng phù hợp.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {words.map(w => {
                  const inBasket = bookmarkedIds.has(w._id);
                  return (
                    <div key={w._id} className="card p-5 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{w.word}</h3>
                            <p className="text-xs text-gray-400">
                              {w.phonetic} · <span className="capitalize text-primary-600 font-medium">{w.partOfSpeech}</span>
                            </p>
                          </div>
                          {w.level && <span className={`badge-${w.level}`}>{levelLabel[w.level] || w.level}</span>}
                        </div>

                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-2">{w.meaning}</p>

                        {w.examples?.[0] && (
                          <div className="mt-2.5 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-xs space-y-0.5">
                            <p className="text-gray-700 dark:text-gray-200 italic">"{w.examples[0].english}"</p>
                            {w.examples[0].vietnamese && (
                              <p className="text-gray-500">{w.examples[0].vietnamese}</p>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => !inBasket && handleAddBookmark(w._id)}
                        disabled={inBasket}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          inBasket
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'btn-secondary'
                        }`}
                      >
                        {inBasket ? <><Check size={14} /> Đã có trong giỏ</> : <><Plus size={14} /> Thêm vào giỏ từ vựng</>}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-semibold ${
                      page === p ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Tab Giỏ từ vựng */
          <div>
            {!user ? (
              <div className="card p-10 text-center">
                <p className="text-gray-500 mb-4">Vui lòng đăng nhập để xem giỏ từ vựng của bạn.</p>
                <Link href="/dang-nhap?redirect=/tu-vung" className="btn-primary inline-block">Đăng nhập ngay</Link>
              </div>
            ) : bookmarks.length === 0 ? (
              <div className="card p-10 text-center">
                <ShoppingBag size={44} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500 mb-4">Giỏ từ vựng của bạn đang trống.</p>
                <button onClick={() => setTab('all')} className="btn-primary text-sm">
                  Chọn từ vựng ngay
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Link href="/tu-vung/hoc?mode=bookmark" className="btn-primary text-sm flex items-center gap-2">
                    <Sparkles size={16} /> Học giỏ từ vựng (4 bước) <ArrowRight size={15} />
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {bookmarks.map(bm => {
                    const w = bm.word;
                    if (!w) return null;
                    return (
                      <div key={bm._id} className="card p-5 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white">{w.word}</h3>
                          <p className="text-xs text-gray-400">{w.phonetic} · {w.partOfSpeech}</p>
                          <p className="text-sm text-gray-700 dark:text-gray-200 mt-1.5">{w.meaning}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveBookmark(w._id)}
                          className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                          title="Xóa khỏi giỏ"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TuVungPage() {
  return (
    <ProtectedRoute>
      <TuVungContent />
    </ProtectedRoute>
  );
}
