'use client';

import { useState, useEffect, useCallback } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import {
  LayoutDashboard, Users, FileText, GraduationCap, BookOpen,
  PenLine, Languages, Plus, Trash2, Loader2, Shield, Search
} from 'lucide-react';

type TabKey = 'dashboard' | 'tests' | 'courses' | 'readings' | 'writings' | 'vocab' | 'users';

function AdminContent() {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [tests, setTests] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [readings, setReadings] = useState<any[]>([]);
  const [writings, setWritings] = useState<any[]>([]);
  const [words, setWords] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);

  // Form states cho tạo nhanh từng loại
  const [newTest, setNewTest] = useState({ title: '', titleVi: '', level: 'beginner', duration: 20, qText: '', qOptA: '', qOptB: '', qOptC: '', qOptD: '', qCorrect: '' });
  const [newCourse, setNewCourse] = useState({ title: '', description: '', level: 'beginner', skill: 'reading', moduleTitle: 'Chương 1', lessonTitle: '', lessonContent: '' });
  const [newReading, setNewReading] = useState({ title: '', titleVi: '', topic: 'article', level: 'beginner', english: '', vietnamese: '' });
  const [newWriting, setNewWriting] = useState({ title: '', type: 'short_paragraph', level: 'intermediate', instruction: '', sampleAnswer: '', minWords: 50, maxWords: 150 });
  const [newWord, setNewWord] = useState({ word: '', phonetic: '', partOfSpeech: 'noun', meaning: '', level: 'beginner', topic: '', exampleEn: '', exampleVi: '' });
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, uRes, tRes, cRes, rRes, wRes, vRes, topRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/tests'),
        api.get('/admin/courses'),
        api.get('/admin/readings'),
        api.get('/admin/writings'),
        api.get('/admin/vocab/words'),
        api.get('/vocab/topics'),
      ]);
      setStats(dashRes.data.data);
      setUsers(uRes.data.data || []);
      setTests(tRes.data.data || []);
      setCourses(cRes.data.data || []);
      setReadings(rRes.data.data || []);
      setWritings(wRes.data.data || []);
      setWords(vRes.data.data || []);
      setTopics(topRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Handlers CRUD
  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = {
        title: newTest.title,
        titleVi: newTest.titleVi || newTest.title,
        level: newTest.level,
        duration: Number(newTest.duration),
        questions: newTest.qText ? [{
          type: 'vocab_grammar',
          question: newTest.qText,
          options: [newTest.qOptA, newTest.qOptB, newTest.qOptC, newTest.qOptD].filter(Boolean),
          correctAnswer: newTest.qCorrect || newTest.qOptA,
          points: 1,
          order: 1
        }] : []
      };
      await api.post('/admin/tests', payload);
      setNewTest({ title: '', titleVi: '', level: 'beginner', duration: 20, qText: '', qOptA: '', qOptB: '', qOptC: '', qOptD: '', qCorrect: '' });
      await loadAll();
    } finally { setSaving(false); }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/courses', {
        title: newCourse.title,
        description: newCourse.description,
        level: newCourse.level,
        skill: newCourse.skill,
        objectives: ['Nắm vững kiến thức trọng tâm'],
        modules: newCourse.lessonTitle ? [{
          title: newCourse.moduleTitle || 'Chương 1',
          order: 1,
          lessons: [{ title: newCourse.lessonTitle, content: newCourse.lessonContent, duration: 15, order: 1 }]
        }] : []
      });
      setNewCourse({ title: '', description: '', level: 'beginner', skill: 'reading', moduleTitle: 'Chương 1', lessonTitle: '', lessonContent: '' });
      await loadAll();
    } finally { setSaving(false); }
  };

  const handleCreateReading = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/readings', {
        title: newReading.title,
        titleVi: newReading.titleVi || newReading.title,
        topic: newReading.topic,
        level: newReading.level,
        paragraphs: [{ english: newReading.english, vietnamese: newReading.vietnamese }],
        questions: []
      });
      setNewReading({ title: '', titleVi: '', topic: 'article', level: 'beginner', english: '', vietnamese: '' });
      await loadAll();
    } finally { setSaving(false); }
  };

  const handleCreateWriting = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/writings', {
        title: newWriting.title,
        titleVi: newWriting.title,
        type: newWriting.type,
        level: newWriting.level,
        instruction: newWriting.instruction,
        sampleAnswer: newWriting.sampleAnswer,
        minWords: Number(newWriting.minWords),
        maxWords: Number(newWriting.maxWords),
        rubric: [
          { criterion: 'Ngữ pháp', maxPoints: 3 },
          { criterion: 'Từ vựng', maxPoints: 3 },
          { criterion: 'Bố cục & Đúng yêu cầu', maxPoints: 4 }
        ]
      });
      setNewWriting({ title: '', type: 'short_paragraph', level: 'intermediate', instruction: '', sampleAnswer: '', minWords: 50, maxWords: 150 });
      await loadAll();
    } finally { setSaving(false); }
  };

  const handleCreateWord = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/vocab/words', {
        word: newWord.word,
        phonetic: newWord.phonetic,
        partOfSpeech: newWord.partOfSpeech,
        meaning: newWord.meaning,
        level: newWord.level,
        topic: newWord.topic || undefined,
        examples: newWord.exampleEn ? [{ english: newWord.exampleEn, vietnamese: newWord.exampleVi }] : []
      });
      setNewWord({ word: '', phonetic: '', partOfSpeech: 'noun', meaning: '', level: 'beginner', topic: '', exampleEn: '', exampleVi: '' });
      await loadAll();
    } finally { setSaving(false); }
  };

  const handleDelete = async (endpoint: string) => {
    if (!confirm('Bạn có chắc muốn xóa mục này?')) return;
    try {
      await api.delete(endpoint);
      await loadAll();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Không thể xóa');
    }
  };

  const handleToggleRole = async (u: any) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await api.put(`/admin/users/${u._id}/role`, { role: nextRole });
      await loadAll();
    } catch {}
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Tổng quan', icon: <LayoutDashboard size={16} /> },
    { key: 'tests', label: `Đề test (${tests.length})`, icon: <FileText size={16} /> },
    { key: 'courses', label: `Khóa học (${courses.length})`, icon: <GraduationCap size={16} /> },
    { key: 'readings', label: `Bài đọc (${readings.length})`, icon: <BookOpen size={16} /> },
    { key: 'writings', label: `Đề viết (${writings.length})`, icon: <PenLine size={16} /> },
    { key: 'vocab', label: `Từ vựng (${words.length})`, icon: <Languages size={16} /> },
    { key: 'users', label: `Người dùng (${users.length})`, icon: <Users size={16} /> },
  ];

  const filteredUsers = users.filter(u =>
    !userSearch.trim() ||
    u.fullName?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              <Shield size={26} className="text-primary-600" /> Bảng điều khiển Quản trị
            </h1>
            <p className="text-sm text-gray-500">Quản lý nội dung luyện thi TOEIC và người dùng hệ thống</p>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
                tab === t.key
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-400'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 size={36} className="animate-spin text-primary-600" /></div>
        ) : (
          <>
            {/* DASHBOARD */}
            {tab === 'dashboard' && stats && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="card p-5">
                  <p className="text-xs text-gray-400">Người dùng</p>
                  <p className="text-3xl font-black text-gray-900 dark:text-white mt-1">{stats.users?.total || 0}</p>
                  <p className="text-xs text-green-600 mt-1">+{stats.users?.newThisWeek || 0} tuần này</p>
                </div>
                <div className="card p-5">
                  <p className="text-xs text-gray-400">Lượt làm test</p>
                  <p className="text-3xl font-black text-primary-600 mt-1">{stats.tests?.totalAttempts || 0}</p>
                  <p className="text-xs text-gray-400 mt-1">{stats.tests?.total || 0} đề thi</p>
                </div>
                <div className="card p-5">
                  <p className="text-xs text-gray-400">Điểm TB test</p>
                  <p className="text-3xl font-black text-blue-600 mt-1">{stats.avgScore || 0}%</p>
                </div>
                <div className="card p-5">
                  <p className="text-xs text-gray-400">Khóa học</p>
                  <p className="text-3xl font-black text-purple-600 mt-1">{stats.courses || 0}</p>
                </div>
                <div className="card p-5">
                  <p className="text-xs text-gray-400">Bài đọc</p>
                  <p className="text-3xl font-black text-orange-600 mt-1">{stats.readings || 0}</p>
                </div>
                <div className="card p-5">
                  <p className="text-xs text-gray-400">Từ vựng / Đề viết</p>
                  <p className="text-2xl font-black text-green-600 mt-1">{stats.vocabs || 0} / {stats.writings || 0}</p>
                </div>
              </div>
            )}

            {/* TESTS */}
            {tab === 'tests' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleCreateTest} className="card p-5 space-y-3 h-fit">
                  <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Plus size={17} /> Thêm đề test</h2>
                  <input className="input-field text-sm" placeholder="Tên đề test" value={newTest.title} onChange={e => setNewTest(s => ({ ...s, title: e.target.value }))} required />
                  <div className="grid grid-cols-2 gap-2">
                    <select className="input-field text-sm" value={newTest.level} onChange={e => setNewTest(s => ({ ...s, level: e.target.value }))}>
                      <option value="beginner">Cơ bản</option>
                      <option value="elementary">Sơ cấp</option>
                      <option value="intermediate">Trung cấp</option>
                      <option value="advanced">Nâng cao</option>
                    </select>
                    <input type="number" className="input-field text-sm" placeholder="Phút" value={newTest.duration} onChange={e => setNewTest(s => ({ ...s, duration: Number(e.target.value) }))} required />
                  </div>
                  <input className="input-field text-sm" placeholder="Câu hỏi mẫu (tùy chọn)" value={newTest.qText} onChange={e => setNewTest(s => ({ ...s, qText: e.target.value }))} />
                  <div className="grid grid-cols-2 gap-2">
                    <input className="input-field text-xs" placeholder="Đáp án A" value={newTest.qOptA} onChange={e => setNewTest(s => ({ ...s, qOptA: e.target.value }))} />
                    <input className="input-field text-xs" placeholder="Đáp án B" value={newTest.qOptB} onChange={e => setNewTest(s => ({ ...s, qOptB: e.target.value }))} />
                    <input className="input-field text-xs" placeholder="Đáp án C" value={newTest.qOptC} onChange={e => setNewTest(s => ({ ...s, qOptC: e.target.value }))} />
                    <input className="input-field text-xs" placeholder="Đáp án đúng" value={newTest.qCorrect} onChange={e => setNewTest(s => ({ ...s, qCorrect: e.target.value }))} />
                  </div>
                  <button type="submit" disabled={saving} className="btn-primary w-full text-sm">Tạo đề test</button>
                </form>

                <div className="lg:col-span-2 card p-5 space-y-3">
                  <h2 className="font-bold text-gray-900 dark:text-white">Danh sách đề test</h2>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {tests.map(t => (
                      <div key={t._id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{t.titleVi || t.title}</p>
                          <p className="text-xs text-gray-400">{t.level} · {t.duration} phút · {t.totalQuestions} câu · {t.attemptCount} lượt làm</p>
                        </div>
                        <button onClick={() => handleDelete(`/admin/tests/${t._id}`)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* COURSES */}
            {tab === 'courses' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleCreateCourse} className="card p-5 space-y-3 h-fit">
                  <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Plus size={17} /> Thêm khóa học</h2>
                  <input className="input-field text-sm" placeholder="Tên khóa học" value={newCourse.title} onChange={e => setNewCourse(s => ({ ...s, title: e.target.value }))} required />
                  <textarea rows={2} className="input-field text-sm" placeholder="Mô tả khóa học" value={newCourse.description} onChange={e => setNewCourse(s => ({ ...s, description: e.target.value }))} required />
                  <div className="grid grid-cols-2 gap-2">
                    <select className="input-field text-sm" value={newCourse.level} onChange={e => setNewCourse(s => ({ ...s, level: e.target.value }))}>
                      <option value="beginner">Cơ bản</option>
                      <option value="elementary">Sơ cấp</option>
                      <option value="intermediate">Trung cấp</option>
                      <option value="advanced">Nâng cao</option>
                    </select>
                    <select className="input-field text-sm" value={newCourse.skill} onChange={e => setNewCourse(s => ({ ...s, skill: e.target.value }))}>
                      <option value="reading">Đọc</option>
                      <option value="writing">Viết</option>
                      <option value="vocab">Từ vựng</option>
                      <option value="mixed">Tổng hợp</option>
                    </select>
                  </div>
                  <input className="input-field text-sm" placeholder="Tên bài học đầu tiên (tùy chọn)" value={newCourse.lessonTitle} onChange={e => setNewCourse(s => ({ ...s, lessonTitle: e.target.value }))} />
                  <textarea rows={2} className="input-field text-sm" placeholder="Nội dung bài học" value={newCourse.lessonContent} onChange={e => setNewCourse(s => ({ ...s, lessonContent: e.target.value }))} />
                  <button type="submit" disabled={saving} className="btn-primary w-full text-sm">Tạo khóa học</button>
                </form>

                <div className="lg:col-span-2 card p-5 space-y-3">
                  <h2 className="font-bold text-gray-900 dark:text-white">Danh sách khóa học</h2>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {courses.map(c => (
                      <div key={c._id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{c.title}</p>
                          <p className="text-xs text-gray-400">{c.level} · {c.skill} · {c.totalLessons} bài · {c.enrollCount} học viên</p>
                        </div>
                        <button onClick={() => handleDelete(`/admin/courses/${c._id}`)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* READINGS */}
            {tab === 'readings' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleCreateReading} className="card p-5 space-y-3 h-fit">
                  <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Plus size={17} /> Thêm bài đọc</h2>
                  <input className="input-field text-sm" placeholder="Tiêu đề tiếng Anh" value={newReading.title} onChange={e => setNewReading(s => ({ ...s, title: e.target.value }))} required />
                  <input className="input-field text-sm" placeholder="Tiêu đề tiếng Việt" value={newReading.titleVi} onChange={e => setNewReading(s => ({ ...s, titleVi: e.target.value }))} />
                  <div className="grid grid-cols-2 gap-2">
                    <select className="input-field text-sm" value={newReading.topic} onChange={e => setNewReading(s => ({ ...s, topic: e.target.value }))}>
                      <option value="article">Bài báo</option>
                      <option value="email">Email</option>
                      <option value="announcement">Thông báo</option>
                      <option value="advertisement">Quảng cáo</option>
                    </select>
                    <select className="input-field text-sm" value={newReading.level} onChange={e => setNewReading(s => ({ ...s, level: e.target.value }))}>
                      <option value="beginner">Cơ bản</option>
                      <option value="elementary">Sơ cấp</option>
                      <option value="intermediate">Trung cấp</option>
                    </select>
                  </div>
                  <textarea rows={3} className="input-field text-sm" placeholder="Đoạn văn tiếng Anh" value={newReading.english} onChange={e => setNewReading(s => ({ ...s, english: e.target.value }))} required />
                  <textarea rows={3} className="input-field text-sm" placeholder="Bản dịch tiếng Việt" value={newReading.vietnamese} onChange={e => setNewReading(s => ({ ...s, vietnamese: e.target.value }))} />
                  <button type="submit" disabled={saving} className="btn-primary w-full text-sm">Tạo bài đọc</button>
                </form>

                <div className="lg:col-span-2 card p-5 space-y-3">
                  <h2 className="font-bold text-gray-900 dark:text-white">Danh sách bài đọc</h2>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {readings.map(r => (
                      <div key={r._id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{r.titleVi || r.title}</p>
                          <p className="text-xs text-gray-400">{r.topic} · {r.level} · {r.viewCount} lượt xem</p>
                        </div>
                        <button onClick={() => handleDelete(`/admin/readings/${r._id}`)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* WRITINGS */}
            {tab === 'writings' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleCreateWriting} className="card p-5 space-y-3 h-fit">
                  <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Plus size={17} /> Thêm đề viết</h2>
                  <input className="input-field text-sm" placeholder="Tiêu đề đề viết" value={newWriting.title} onChange={e => setNewWriting(s => ({ ...s, title: e.target.value }))} required />
                  <div className="grid grid-cols-2 gap-2">
                    <select className="input-field text-sm" value={newWriting.type} onChange={e => setNewWriting(s => ({ ...s, type: e.target.value }))}>
                      <option value="sentence_rewrite">Viết lại câu</option>
                      <option value="email_reply">Viết email</option>
                      <option value="short_paragraph">Viết đoạn văn</option>
                    </select>
                    <select className="input-field text-sm" value={newWriting.level} onChange={e => setNewWriting(s => ({ ...s, level: e.target.value }))}>
                      <option value="beginner">Cơ bản</option>
                      <option value="elementary">Sơ cấp</option>
                      <option value="intermediate">Trung cấp</option>
                    </select>
                  </div>
                  <textarea rows={2} className="input-field text-sm" placeholder="Yêu cầu đề bài" value={newWriting.instruction} onChange={e => setNewWriting(s => ({ ...s, instruction: e.target.value }))} required />
                  <textarea rows={3} className="input-field text-sm" placeholder="Bài mẫu" value={newWriting.sampleAnswer} onChange={e => setNewWriting(s => ({ ...s, sampleAnswer: e.target.value }))} />
                  <button type="submit" disabled={saving} className="btn-primary w-full text-sm">Tạo đề viết</button>
                </form>

                <div className="lg:col-span-2 card p-5 space-y-3">
                  <h2 className="font-bold text-gray-900 dark:text-white">Danh sách đề viết</h2>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {writings.map(w => (
                      <div key={w._id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{w.titleVi || w.title}</p>
                          <p className="text-xs text-gray-400">{w.type} · {w.level} · {w.minWords}-{w.maxWords} từ</p>
                        </div>
                        <button onClick={() => handleDelete(`/admin/writings/${w._id}`)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* VOCAB */}
            {tab === 'vocab' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleCreateWord} className="card p-5 space-y-3 h-fit">
                  <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Plus size={17} /> Thêm từ vựng</h2>
                  <input className="input-field text-sm" placeholder="Từ tiếng Anh" value={newWord.word} onChange={e => setNewWord(s => ({ ...s, word: e.target.value }))} required />
                  <div className="grid grid-cols-2 gap-2">
                    <input className="input-field text-sm" placeholder="Phiên âm (/.../)" value={newWord.phonetic} onChange={e => setNewWord(s => ({ ...s, phonetic: e.target.value }))} />
                    <select className="input-field text-sm" value={newWord.partOfSpeech} onChange={e => setNewWord(s => ({ ...s, partOfSpeech: e.target.value }))}>
                      <option value="noun">noun</option>
                      <option value="verb">verb</option>
                      <option value="adjective">adjective</option>
                      <option value="adverb">adverb</option>
                      <option value="phrase">phrase</option>
                    </select>
                  </div>
                  <input className="input-field text-sm" placeholder="Nghĩa tiếng Việt" value={newWord.meaning} onChange={e => setNewWord(s => ({ ...s, meaning: e.target.value }))} required />
                  <select className="input-field text-sm" value={newWord.topic} onChange={e => setNewWord(s => ({ ...s, topic: e.target.value }))}>
                    <option value="">-- Chọn chủ đề --</option>
                    {topics.map(t => <option key={t._id} value={t._id}>{t.nameVi || t.name}</option>)}
                  </select>
                  <input className="input-field text-sm" placeholder="Ví dụ (EN)" value={newWord.exampleEn} onChange={e => setNewWord(s => ({ ...s, exampleEn: e.target.value }))} />
                  <button type="submit" disabled={saving} className="btn-primary w-full text-sm">Thêm từ vựng</button>
                </form>

                <div className="lg:col-span-2 card p-5 space-y-3">
                  <h2 className="font-bold text-gray-900 dark:text-white">Từ vựng mới nhất</h2>
                  <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[540px] overflow-y-auto">
                    {words.map(w => (
                      <div key={w._id} className="py-2.5 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">
                            {w.word} <span className="text-xs font-normal text-gray-400">{w.phonetic} · {w.partOfSpeech}</span>
                          </p>
                          <p className="text-xs text-gray-500">{w.meaning}</p>
                        </div>
                        <button onClick={() => handleDelete(`/admin/vocab/words/${w._id}`)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* USERS */}
            {tab === 'users' && (
              <div className="card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-bold text-gray-900 dark:text-white">Quản lý người dùng</h2>
                  <div className="relative w-64">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      className="input-field pl-9 py-2 text-sm"
                      placeholder="Tìm tên hoặc email..."
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase text-gray-400 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="py-3 px-2">Họ tên</th>
                        <th className="py-3 px-2">Email</th>
                        <th className="py-3 px-2">Quyền</th>
                        <th className="py-3 px-2">Level</th>
                        <th className="py-3 px-2 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {filteredUsers.map(u => (
                        <tr key={u._id}>
                          <td className="py-3 px-2 font-medium text-gray-900 dark:text-white">{u.fullName}</td>
                          <td className="py-3 px-2 text-gray-500">{u.email}</td>
                          <td className="py-3 px-2">
                            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-xs text-gray-500">{u.level || '-'}</td>
                          <td className="py-3 px-2 text-right space-x-2">
                            <button onClick={() => handleToggleRole(u)} className="text-xs text-primary-600 hover:underline font-medium">
                              Đổi quyền
                            </button>
                            <button onClick={() => handleDelete(`/admin/users/${u._id}`)} className="text-xs text-red-600 hover:underline font-medium">
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <ProtectedRoute requireAdmin>
      <AdminContent />
    </ProtectedRoute>
  );
}
