'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { GraduationCap, BookOpen, ChevronRight, Loader2 } from 'lucide-react';

const levelOptions = [
  { value: '', label: 'Tất cả level' },
  { value: 'beginner', label: 'Cơ bản' },
  { value: 'elementary', label: 'Sơ cấp' },
  { value: 'intermediate', label: 'Trung cấp' },
  { value: 'upper-intermediate', label: 'Trung cao' },
  { value: 'advanced', label: 'Nâng cao' },
];

const skillOptions = [
  { value: '', label: 'Tất cả kỹ năng' },
  { value: 'reading', label: 'Đọc hiểu' },
  { value: 'writing', label: 'Viết' },
  { value: 'vocab', label: 'Từ vựng' },
  { value: 'mixed', label: 'Tổng hợp' },
];

const levelBadge: Record<string, string> = {
  beginner: 'badge-beginner', elementary: 'badge-elementary', intermediate: 'badge-intermediate',
  'upper-intermediate': 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 text-xs font-semibold px-2.5 py-1 rounded-full',
  advanced: 'badge-advanced',
};
const levelLabel: Record<string, string> = {
  beginner: 'Cơ bản', elementary: 'Sơ cấp', intermediate: 'Trung cấp',
  'upper-intermediate': 'Trung cao', advanced: 'Nâng cao',
};
const skillIcon: Record<string, string> = { reading: '📖', writing: '✏️', vocab: '📚', mixed: '🎯' };

interface Course {
  _id: string;
  title: string;
  description: string;
  level: string;
  skill: string;
  thumbnail?: string;
  objectives: string[];
  totalLessons: number;
  enrollCount: number;
}

export default function KhoaHocPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState('');
  const [skill, setSkill] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (level) params.set('level', level);
        if (skill) params.set('skill', skill);
        const res = await api.get(`/courses?${params}`);
        if (res.data.success) setCourses(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [level, skill]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-600 to-primary-600 py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">Khóa Học TOEIC</h1>
          <p className="text-blue-100 text-lg">Học có lộ trình rõ ràng từ cơ bản đến nâng cao</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Filters & My Courses */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex flex-wrap gap-3">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="input-field w-auto pr-8 text-sm"
            >
              {levelOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="input-field w-auto pr-8 text-sm"
            >
              {skillOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          {user && (
            <Link href="/khoa-hoc/cua-toi" className="btn-secondary text-sm py-2 px-4 flex items-center gap-2">
              <GraduationCap size={16} /> Khóa học của tôi
            </Link>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-primary-600" /></div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <GraduationCap size={48} className="mx-auto mb-4 opacity-30" />
            <p>Chưa có khóa học nào. Vui lòng chạy seed dữ liệu.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <div key={course._id} className="card overflow-hidden group hover:scale-[1.02] transition-transform">
                {/* Thumbnail */}
                <div className="h-36 bg-gradient-to-br from-primary-400 to-cyan-500 flex items-center justify-center">
                  <span className="text-6xl">{skillIcon[course.skill] || '📚'}</span>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={levelBadge[course.level]}>{levelLabel[course.level]}</span>
                    <span className="text-xs text-gray-400 capitalize">{course.skill === 'reading' ? 'Đọc' : course.skill === 'writing' ? 'Viết' : course.skill === 'vocab' ? 'Từ vựng' : 'Tổng hợp'}</span>
                  </div>

                  <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 line-clamp-2">{course.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">{course.description}</p>

                  {/* Mục tiêu (1-2 đầu) */}
                  <ul className="space-y-1 mb-4">
                    {course.objectives.slice(0, 2).map((obj, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300">
                        <span className="text-green-500 mt-0.5">✓</span>{obj}
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
                    <span className="flex items-center gap-1"><BookOpen size={13} />{course.totalLessons} bài học</span>
                    <span className="flex items-center gap-1"><GraduationCap size={13} />{course.enrollCount} học viên</span>
                  </div>

                  <Link href={`/khoa-hoc/${course._id}`} className="btn-primary w-full text-sm flex items-center justify-center gap-2">
                    Xem chi tiết <ChevronRight size={16} />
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
