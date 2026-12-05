'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { History, ArrowLeft, PenLine, Loader2, ArrowRight } from 'lucide-react';

const typeLabel: Record<string, string> = {
  sentence_rewrite: 'Viết lại câu',
  email_reply: 'Viết email',
  short_paragraph: 'Viết đoạn văn',
};

function LichSuVietContent() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/writing/my/history');
        if (res.data.success) setSubmissions(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link href="/luyen-viet" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:underline mb-2">
            <ArrowLeft size={15} /> Quay lại danh sách đề viết
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <History size={26} className="text-primary-600" /> Lịch sử bài viết
          </h1>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={32} className="animate-spin text-primary-600" /></div>
        ) : submissions.length === 0 ? (
          <div className="card p-10 text-center">
            <PenLine size={44} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 mb-4">Bạn chưa nộp bài viết nào.</p>
            <Link href="/luyen-viet" className="btn-primary inline-flex items-center gap-2">
              Luyện viết ngay <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((sub) => {
              const isOpen = expandedId === sub._id;
              return (
                <div key={sub._id} className="card p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {sub.prompt?.type && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                            {typeLabel[sub.prompt.type] || sub.prompt.type}
                          </span>
                        )}
                        <span className="text-xs text-gray-400">
                          {new Date(sub.createdAt).toLocaleString('vi-VN')} · {sub.wordCount} từ
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white">{sub.prompt?.title || 'Bài viết'}</h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xl font-black text-primary-600">{sub.totalScore}/{sub.maxScore}</span>
                      <button
                        onClick={() => setExpandedId(isOpen ? null : sub._id)}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        {isOpen ? 'Thu gọn' : 'Xem chi tiết'}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="pt-3 border-t border-gray-100 dark:border-gray-700 space-y-3 text-sm">
                      <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 whitespace-pre-wrap text-gray-800 dark:text-gray-200">
                        {sub.content}
                      </div>
                      {sub.feedback && (
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          <strong>Nhận xét:</strong> {sub.feedback}
                        </p>
                      )}
                      {sub.prompt?._id && (
                        <Link href={`/luyen-viet/${sub.prompt._id}`} className="inline-block text-xs font-semibold text-primary-600 hover:underline">
                          Viết lại đề này →
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LichSuVietPage() {
  return (
    <ProtectedRoute>
      <LichSuVietContent />
    </ProtectedRoute>
  );
}
