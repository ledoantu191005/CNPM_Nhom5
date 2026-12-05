'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import api from '@/lib/api';
import { History, Clock, Award, ArrowLeft, ArrowRight, Loader2, FileText } from 'lucide-react';

const levelLabels: Record<string, string> = {
  beginner: 'Cơ bản',
  elementary: 'Sơ cấp',
  intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao',
  advanced: 'Nâng cao',
};

function LichSuTestContent() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/tests/my/history');
        if (res.data.success) setHistory(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const formatDuration = (sec: number) => {
    const m = Math.floor((sec || 0) / 60);
    const s = (sec || 0) % 60;
    return `${m}p ${s}s`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <Link href="/test-dau-vao" className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:underline mb-2">
              <ArrowLeft size={15} /> Quay lại danh sách đề test
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              <History size={26} className="text-primary-600" /> Lịch sử làm bài test
            </h1>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={32} className="animate-spin text-primary-600" />
          </div>
        ) : history.length === 0 ? (
          <div className="card p-10 text-center">
            <FileText size={44} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 mb-4">Bạn chưa hoàn thành bài test nào.</p>
            <Link href="/test-dau-vao" className="btn-primary inline-flex items-center gap-2">
              Làm bài test ngay <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div key={item._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-gray-900 dark:text-white text-base">
                    {item.test?.title || 'Bài test TOEIC'}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock size={13} /> Thời gian làm: {formatDuration(item.timeSpent)}
                    </span>
                    {item.completedAt && (
                      <span>Ngày nộp: {new Date(item.completedAt).toLocaleString('vi-VN')}</span>
                    )}
                    {item.suggestedLevel && (
                      <span className="inline-flex items-center gap-1 text-primary-600 font-semibold">
                        <Award size={13} /> Đề xuất: {levelLabels[item.suggestedLevel] || item.suggestedLevel}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`text-2xl font-black ${item.percentage >= 70 ? 'text-green-600' : item.percentage >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                      {item.percentage}%
                    </div>
                    <div className="text-xs text-gray-400">
                      {item.score}/{item.totalPoints} điểm
                    </div>
                  </div>
                  {item.test?._id && (
                    <Link href={`/test-dau-vao/${item.test._id}`} className="btn-secondary text-xs py-2 px-3">
                      Làm lại
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LichSuTestPage() {
  return (
    <ProtectedRoute>
      <LichSuTestContent />
    </ProtectedRoute>
  );
}
