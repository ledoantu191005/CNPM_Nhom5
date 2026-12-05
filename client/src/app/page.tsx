'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { BookOpen, PenLine, GraduationCap, FileText, ArrowRight, CheckCircle, TrendingUp, Users, Award, Lock } from 'lucide-react';

// Dữ liệu tính năng
const features = [
  {
    icon: <FileText size={28} className="text-primary-600" />,
    title: 'Test Đầu Vào',
    desc: 'Kiểm tra trình độ hiện tại với 6 dạng bài đa dạng. Nhận kết quả và gợi ý học tập ngay sau khi nộp bài.',
    link: '/test-dau-vao',
    color: 'bg-cyan-50 dark:bg-cyan-900/20',
    guestAllowed: true,
  },
  {
    icon: <GraduationCap size={28} className="text-green-600" />,
    title: 'Khóa Học',
    desc: 'Xem lộ trình các khóa học từ cơ bản đến nâng cao. Đăng nhập và tham gia khóa học để học bài theo tiến độ.',
    link: '/khoa-hoc',
    color: 'bg-green-50 dark:bg-green-900/20',
    guestAllowed: true,
  },
  {
    icon: <BookOpen size={28} className="text-blue-600" />,
    title: 'Luyện Đọc',
    desc: 'Thư viện 10+ bài đọc theo chủ đề. Chế độ song ngữ Anh-Việt, click để tra nghĩa từng từ.',
    link: '/luyen-doc',
    color: 'bg-blue-50 dark:bg-blue-900/20',
    guestAllowed: false,
  },
  {
    icon: <PenLine size={28} className="text-purple-600" />,
    title: 'Luyện Viết',
    desc: 'Thực hành 5 dạng bài viết với chấm điểm thông minh theo tiêu chí. Xem bài mẫu và nhận xét chi tiết.',
    link: '/luyen-viet',
    color: 'bg-purple-50 dark:bg-purple-900/20',
    guestAllowed: false,
  },
];

// Lộ trình học
const roadmap = [
  { step: '1', title: 'Làm test đầu vào', desc: 'Xác định trình độ TOEIC hiện tại của bạn', color: 'bg-primary-600' },
  { step: '2', title: 'Nhận gợi ý lộ trình', desc: 'Hệ thống đề xuất khóa học phù hợp với level', color: 'bg-blue-600' },
  { step: '3', title: 'Học theo lộ trình', desc: 'Học bài lý thuyết, làm bài tập, kiểm tra kiến thức', color: 'bg-purple-600' },
  { step: '4', title: 'Luyện đọc & viết', desc: 'Thực hành kỹ năng với bài đọc và bài viết thực tế', color: 'bg-green-600' },
  { step: '5', title: 'Ôn từ vựng mỗi ngày', desc: 'Hệ thống spaced repetition giúp bạn nhớ lâu hơn', color: 'bg-orange-600' },
  { step: '6', title: 'Đạt điểm mục tiêu', desc: 'Tiến bộ từng ngày và đạt điểm TOEIC mong muốn', color: 'bg-red-600' },
];

// Thống kê
const stats = [
  { value: '10,000+', label: 'Học viên đang học', icon: <Users size={22} className="text-primary-600" /> },
  { value: '100+', label: 'Từ vựng TOEIC', icon: <FileText size={22} className="text-blue-600" /> },
  { value: '10+', label: 'Bài đọc theo chủ đề', icon: <BookOpen size={22} className="text-purple-600" /> },
  { value: '95%', label: 'Học viên cải thiện điểm', icon: <TrendingUp size={22} className="text-green-600" /> },
];

// Phản hồi học viên
const testimonials = [
  {
    name: 'Nguyễn Minh Anh',
    role: 'Sinh viên ĐH Ngoại Thương',
    score: '750',
    content: 'Nhờ luyện đọc mỗi ngày trên Đậu TOEIC, tôi đã cải thiện điểm Reading từ 350 lên 420 chỉ trong 2 tháng. Hệ thống từ vựng spaced repetition rất hiệu quả!',
    avatar: 'MA',
  },
  {
    name: 'Trần Văn Bình',
    role: 'Nhân viên văn phòng',
    score: '650',
    content: 'Phần luyện viết với bài mẫu và nhận xét chi tiết giúp tôi hiểu rõ điểm cần cải thiện. Giao diện thân thiện, dễ sử dụng ngay cả trên điện thoại.',
    avatar: 'VB',
  },
  {
    name: 'Lê Thị Thu',
    role: 'Giáo viên tiếng Anh',
    score: '850',
    content: 'Đây là nền tảng luyện TOEIC tốt nhất tôi từng dùng. Bài đọc đa dạng chủ đề, chế độ song ngữ rất hữu ích cho học viên mới bắt đầu.',
    avatar: 'LT',
  },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-200 dark:bg-primary-900 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-cyan-200 dark:bg-cyan-900 rounded-full blur-3xl opacity-20 translate-y-1/2 -translate-x-1/3" />

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-sm font-semibold px-4 py-2 rounded-full mb-6">
              <Award size={16} />
              Nền tảng luyện TOEIC số 1 Việt Nam
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white leading-tight mb-6">
              Luyện thi{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-cyan-500">
                TOEIC miễn phí
              </span>
              {' '}online
            </h1>

            <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
              Cải thiện kỹ năng <strong>Đọc</strong>, <strong>Viết</strong> và <strong>Từ vựng</strong> TOEIC với lộ trình cá nhân hóa.
              Học mọi lúc, mọi nơi — không mất phí!
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/test-dau-vao" className="btn-primary text-base px-8 py-3.5 shadow-lg shadow-primary-200 dark:shadow-primary-900 flex items-center gap-2 group">
                Làm test đầu vào ngay
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/khoa-hoc" className="btn-secondary text-base px-8 py-3.5">
                Xem khóa học
              </Link>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-5 mt-10 text-sm text-gray-500 dark:text-gray-400">
              {['Làm test không cần đăng nhập', 'Xem khóa học miễn phí', 'Đăng nhập để mở khóa luyện tập'].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <CheckCircle size={15} className="text-green-500" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary-600 py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="flex justify-center mb-2">{stat.icon}</div>
                <div className="text-3xl font-black text-white mb-1">{stat.value}</div>
                <div className="text-primary-100 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="text-center mb-12">
          <h2 className="section-title">Tính năng nổi bật</h2>
          <p className="section-subtitle">Đầy đủ công cụ để bạn luyện TOEIC hiệu quả nhất</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const isLocked = !user && !feature.guestAllowed;
            const targetHref = isLocked ? `/dang-nhap?redirect=${encodeURIComponent(feature.link)}` : feature.link;
            return (
              <Link
                key={feature.title}
                href={targetHref}
                className="card p-6 group hover:scale-105 transition-all duration-300 relative"
              >
                {isLocked && (
                  <span className="absolute top-4 right-4 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                    <Lock size={11} /> Học viên
                  </span>
                )}
                <div className={`${feature.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2">{feature.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
                <div className={`mt-4 flex items-center gap-1 text-sm font-semibold transition-opacity ${isLocked ? 'text-amber-600 dark:text-amber-400 opacity-90' : 'text-primary-600 dark:text-primary-400 opacity-0 group-hover:opacity-100'}`}>
                  {isLocked ? 'Đăng nhập để mở khóa' : 'Khám phá'} <ArrowRight size={14} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Roadmap */}
      <section className="bg-gray-50 dark:bg-gray-800/50 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title">Lộ trình học tập</h2>
            <p className="section-subtitle">6 bước đơn giản để cải thiện điểm TOEIC</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roadmap.map((item, idx) => (
              <div key={idx} className="card p-6 flex items-start gap-4">
                <div className={`${item.color} text-white w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg flex-shrink-0`}>
                  {item.step}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">{item.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="text-center mb-12">
          <h2 className="section-title">Học viên nói gì?</h2>
          <p className="section-subtitle">Hàng nghìn học viên đã cải thiện điểm TOEIC</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center font-bold text-primary-600 dark:text-primary-400">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
                <div className="ml-auto">
                  <span className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-xs font-bold px-2.5 py-1 rounded-full">
                    TOEIC {t.score}
                  </span>
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed italic">"{t.content}"</p>
              <div className="flex mt-3">
                {'⭐⭐⭐⭐⭐'.split('').map((s, i) => <span key={i}>{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-600 to-cyan-600 py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Bắt đầu hành trình TOEIC ngay hôm nay!
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Miễn phí hoàn toàn. Không cần thẻ tín dụng. Bắt đầu chỉ trong 2 phút.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dang-ky"
              className="bg-white text-primary-600 hover:bg-primary-50 font-bold px-8 py-3.5 rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              Đăng ký miễn phí <ArrowRight size={18} />
            </Link>
            <Link
              href="/test-dau-vao"
              className="border-2 border-white text-white hover:bg-white/10 font-bold px-8 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              Làm test thử ngay
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
