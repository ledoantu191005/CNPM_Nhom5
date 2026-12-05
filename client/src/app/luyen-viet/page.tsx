'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { PenLine, History, ChevronRight, Loader2, FileText } from 'lucide-react';

const typeLabel: Record<string, string> = {
  sentence_rewrite: 'Viết lại câu',
  email_reply: 'Viết email trả lời',
  short_paragraph: 'Viết đoạn văn',
};

const typeColor: Record<string, string> = {
  sentence_rewrite: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  email_reply: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  short_paragraph: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
};

const levelLabel: Record<string, string> = {
  beginner: 'Cơ bản', elementary: 'Sơ cấp', intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao', advanced: 'Nâng cao',
};

function LuyenVietContent() {
  const { user } = useAuth();
  const [prompts, setPrompts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');

  useEffect(() => {
    const fetchPrompts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (typeFilter) params.set('type', typeFilter);
        if (levelFilter) params.set('level', levelFilter);
        const res = await api.get(`/writing?${params}`);
        if (res.data.success) setPrompts(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrompts();
  }, [typeFilter, levelFilter]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-r from-purple-600 to-primary-600 py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">Luyện Viết TOEIC</h1>
          <p className="text-purple-100 text-lg">
            Thực hành viết lại câu, email phản hồi và đoạn văn • Chấm điểm theo tiêu chí & xem bài mẫu
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Filters & History */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex flex-wrap gap-3">
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field w-auto text-sm pr-8">
              <option value="">Tất cả dạng bài</option>
              <option value="sentence_rewrite">Viết lại câu</option>
              <option value="email_reply">Viết email trả lời</option>
              <option value="short_paragraph">Viết đoạn văn</option>
            </select>
            <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="input-field w-auto text-sm pr-8">
              <option value="">Tất cả level</option>
              {Object.entries(levelLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          {user && (
            <Link href="/luyen-viet/lich-su" className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
              <History size={16} /> Lịch sử bài viết
            </Link>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-primary-600" /></div>
        ) : prompts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <PenLine size={48} className="mx-auto mb-3 opacity-30" />
            <p>Chưa có đề bài viết nào.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prompts.map((p) => (
              <div key={p._id} className="card p-6 flex flex-col justify-between group hover:scale-[1.02] transition-transform">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${typeColor[p.type] || 'bg-gray-100 text-gray-700'}`}>
                      {typeLabel[p.type] || p.type}
                    </span>
                    <span className={`badge-${p.level}`}>{levelLabel[p.level] || p.level}</span>
                  </div>

                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 line-clamp-2">
                    {p.titleVi || p.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                    {p.instructionVi || p.instruction}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
                    <FileText size={13} /> Độ dài khuyến nghị: {p.minWords} - {p.maxWords} từ
                  </div>
                  <Link href={`/luyen-viet/${p._id}`} className="btn-primary w-full text-sm flex items-center justify-center gap-2">
                    Luyện viết ngay <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LuyenVietPage() {
  return (
    <ProtectedRoute>
      <LuyenVietContent />
    </ProtectedRoute>
  );
}
