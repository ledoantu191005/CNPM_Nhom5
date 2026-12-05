'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { BookOpen, Clock, Eye, Filter, Loader2, ChevronRight, Tag } from 'lucide-react';

const levelLabel: Record<string, string> = {
  beginner: 'Cơ bản', elementary: 'Sơ cấp', intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao', advanced: 'Nâng cao',
};
const levelBadge: Record<string, string> = {
  beginner: 'badge-beginner', elementary: 'badge-elementary', intermediate: 'badge-intermediate',
  'upper-intermediate': 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs font-semibold px-2.5 py-1 rounded-full',
  advanced: 'badge-advanced',
};
const topicIcon: Record<string, string> = {
  email: '📧', announcement: '📢', advertisement: '📣', article: '📰',
  report: '📊', letter: '✉️', memo: '📋', schedule: '📅', other: '📄',
};
const topicLabel: Record<string, string> = {
  email: 'Email', announcement: 'Thông báo', advertisement: 'Quảng cáo',
  article: 'Bài báo', report: 'Báo cáo', letter: 'Thư', memo: 'Memo', schedule: 'Lịch trình', other: 'Khác',
};

interface Passage {
  _id: string;
  title: string;
  titleVi: string;
  topic: string;
  level: string;
  viewCount: number;
  questionCount: number;
}

function LuyenDocContent() {
  const [passages, setPassages] = useState<Passage[]>([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState('');
  const [topic, setTopic] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (level) params.set('level', level);
        if (topic) params.set('topic', topic);
        const res = await api.get(`/reading?${params}`);
        if (res.data.success) setPassages(res.data.data);
      } catch {}
      finally { setLoading(false); }
    };
    fetch();
  }, [level, topic]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">Luyện Đọc Hiểu TOEIC</h1>
          <p className="text-blue-100 text-lg">10 bài đọc đa dạng chủ đề • Chế độ song ngữ • Tra nghĩa từng từ</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <select value={level} onChange={e => setLevel(e.target.value)} className="input-field w-auto text-sm pr-8">
            <option value="">Tất cả level</option>
            {Object.entries(levelLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <select value={topic} onChange={e => setTopic(e.target.value)} className="input-field w-auto text-sm pr-8">
            <option value="">Tất cả chủ đề</option>
            {Object.entries(topicLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-primary-600" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {passages.map(p => (
              <div key={p._id} className="card p-5 group hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-2 mb-3">
                  <span className={levelBadge[p.level]}>{levelLabel[p.level]}</span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    {topicIcon[p.topic]} {topicLabel[p.topic]}
                  </span>
                </div>

                <h3 className="font-bold text-gray-900 dark:text-white mb-1 line-clamp-2">{p.titleVi || p.title}</h3>
                <p className="text-sm text-gray-400 italic mb-4 line-clamp-1">{p.title}</p>

                <div className="flex items-center gap-4 text-xs text-gray-400 mb-5">
                  <span className="flex items-center gap-1"><Eye size={13} />{p.viewCount} lượt xem</span>
                  <span className="flex items-center gap-1"><BookOpen size={13} />{p.questionCount} câu hỏi</span>
                </div>

                <Link href={`/luyen-doc/${p._id}`} className="btn-primary w-full text-sm flex items-center justify-center gap-2">
                  Đọc bài <ChevronRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LuyenDocPage() {
  return (
    <ProtectedRoute>
      <LuyenDocContent />
    </ProtectedRoute>
  );
}
