'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { BookOpen, PenLine, GraduationCap, FileText, Mail, LogIn, UserPlus } from 'lucide-react';

export default function Footer() {
  const { user } = useAuth();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Logo & giới thiệu */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-lg">O</span>
              </div>
              <span className="font-black text-xl text-white">Đậu TOEIC</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Nền tảng luyện thi TOEIC miễn phí online hàng đầu Việt Nam. Luyện đọc, viết và từ vựng hiệu quả với lộ trình cá nhân hóa.
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Mail size={15} />
              <span>support@dautoeic.vn</span>
            </div>
          </div>

          {/* Tính năng */}
          <div>
            <h4 className="text-white font-semibold mb-4">Tính năng</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/test-dau-vao" className="hover:text-primary-400 transition-colors flex items-center gap-2"><FileText size={14} />Test đầu vào</Link></li>
              <li><Link href="/khoa-hoc" className="hover:text-primary-400 transition-colors flex items-center gap-2"><GraduationCap size={14} />Khóa học</Link></li>
              {user ? (
                <>
                  <li><Link href="/luyen-doc" className="hover:text-primary-400 transition-colors flex items-center gap-2"><BookOpen size={14} />Luyện đọc</Link></li>
                  <li><Link href="/luyen-viet" className="hover:text-primary-400 transition-colors flex items-center gap-2"><PenLine size={14} />Luyện viết</Link></li>
                  <li><Link href="/tu-vung" className="hover:text-primary-400 transition-colors flex items-center gap-2"><FileText size={14} />Từ vựng</Link></li>
                </>
              ) : (
                <>
                  <li><Link href="/dang-nhap" className="hover:text-primary-400 transition-colors flex items-center gap-2"><LogIn size={14} />Đăng nhập học viên</Link></li>
                  <li><Link href="/dang-ky" className="hover:text-primary-400 transition-colors flex items-center gap-2"><UserPlus size={14} />Đăng ký tài khoản</Link></li>
                </>
              )}
            </ul>
          </div>

          {/* Lộ trình học */}
          <div>
            <h4 className="text-white font-semibold mb-4">Lộ trình học</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/khoa-hoc?level=beginner" className="hover:text-primary-400 transition-colors">Cơ bản (0-250)</Link></li>
              <li><Link href="/khoa-hoc?level=elementary" className="hover:text-primary-400 transition-colors">Sơ cấp (250-400)</Link></li>
              <li><Link href="/khoa-hoc?level=intermediate" className="hover:text-primary-400 transition-colors">Trung cấp (400-600)</Link></li>
              <li><Link href="/khoa-hoc?level=upper-intermediate" className="hover:text-primary-400 transition-colors">Trung cao (600-750)</Link></li>
              <li><Link href="/khoa-hoc?level=advanced" className="hover:text-primary-400 transition-colors">Nâng cao (750+)</Link></li>
            </ul>
          </div>

          {/* Hỗ trợ */}
          <div>
            <h4 className="text-white font-semibold mb-4">Hỗ trợ</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/ve-chung-toi" className="hover:text-primary-400 transition-colors">Về chúng tôi</Link></li>
              <li><Link href="/chinh-sach-bao-mat" className="hover:text-primary-400 transition-colors">Chính sách bảo mật</Link></li>
              <li><Link href="/dieu-khoan-su-dung" className="hover:text-primary-400 transition-colors">Điều khoản sử dụng</Link></li>
              <li><Link href="/faq" className="hover:text-primary-400 transition-colors">Câu hỏi thường gặp</Link></li>
              <li><Link href="/lien-he" className="hover:text-primary-400 transition-colors">Liên hệ</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <p>© {year} Đậu TOEIC. Tất cả quyền được bảo lưu.</p>
          <div className="flex items-center gap-4">
            <Link href="/chinh-sach-bao-mat" className="hover:text-gray-300 transition-colors">Bảo mật</Link>
            <Link href="/dieu-khoan-su-dung" className="hover:text-gray-300 transition-colors">Điều khoản</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
