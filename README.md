# Đậu TOEIC 
Nền tảng luyện thi TOEIC online miễn phí với đầy đủ kỹ năng **Đọc**, **Viết** và **Từ vựng**.

## 🛠️ Công nghệ sử dụng

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Auth | JWT (JSON Web Token) |

## 📁 Cấu trúc thư mục

```
CNPM/
├── client/                    # Frontend Next.js
│   ├── src/
│   │   ├── app/               # App Router (pages)
│   │   │   ├── page.tsx       # Trang chủ
│   │   │   ├── dang-nhap/     # Đăng nhập
│   │   │   ├── dang-ky/       # Đăng ký
│   │   │   ├── test-dau-vao/  # Test đầu vào
│   │   │   ├── khoa-hoc/      # Khóa học
│   │   │   ├── luyen-doc/     # Luyện đọc
│   │   │   ├── luyen-viet/    # Luyện viết
│   │   │   ├── tu-vung/       # Từ vựng
│   │   │   ├── ho-so/         # Hồ sơ cá nhân
│   │   │   ├── tien-do/       # Tiến độ học tập
│   │   │   └── admin/         # Trang quản trị
│   │   ├── components/
│   │   │   ├── layout/        # Header, Footer
│   │   │   └── ui/            # UI components chung
│   │   └── lib/               # API, Auth, Context
│   └── package.json
│
└── server/                    # Backend Express
    ├── src/
    │   ├── index.js           # Entry point
    │   ├── models/            # MongoDB schemas
    │   │   ├── User.js
    │   │   ├── Test.js
    │   │   ├── Course.js
    │   │   ├── Reading.js
    │   │   ├── Writing.js
    │   │   └── Vocab.js
    │   ├── routes/            # API routes
    │   │   ├── auth.js        # /api/auth
    │   │   ├── users.js       # /api/users
    │   │   ├── tests.js       # /api/tests
    │   │   ├── courses.js     # /api/courses
    │   │   ├── reading.js     # /api/reading
    │   │   ├── writing.js     # /api/writing
    │   │   ├── vocab.js       # /api/vocab
    │   │   └── admin.js       # /api/admin
    │   ├── middleware/
    │   │   └── auth.js        # JWT middleware
    │   └── utils/
    │       └── db.js          # MongoDB connection
    ├── scripts/
    │   └── seed.js            # Seed dữ liệu mẫu
    └── package.json
```

## ⚡ Cài đặt và chạy

### Yêu cầu
- Node.js >= 18
- npm hoặc yarn
- Kết nối Internet (MongoDB Atlas)

### Bước 1: Cài đặt server

```bash
cd server
npm install
```

### Bước 2: Seed dữ liệu mẫu

```bash
cd server
npm run seed
```

Seed sẽ tạo:
- 3 đề test (cơ bản, trung cấp, từ vựng)
- 2 khóa học (Reading Foundations, Writing Essentials)
- 10 bài đọc (email, announcement, article, advertisement...)
- 5 đề viết (sentence rewrite, email reply, short paragraph)
- 100 từ vựng (5 chủ đề: Business, Office, Marketing, HR, Technology)
- 1 tài khoản Admin + 2 User mẫu

### Bước 3: Chạy server

```bash
cd server
npm run dev   # Development (nodemon)
# hoặc
npm start     # Production
```

Server chạy tại: `http://localhost:5000`

### Cấu hình MongoDB Atlas

Tạo `server/.env` từ `server/.env.example` và thay `MONGODB_URI` bằng connection string của cluster Atlas.
Sau đó thêm địa chỉ IP hiện tại vào **Network Access** và user MongoDB vào **Database Access** trong Atlas.

Nếu tên miền MongoDB không phân giải được (`querySrv ENOTFOUND`), kiểm tra DNS/Wi-Fi/VPN hoặc tạm đổi sang DNS `1.1.1.1`/`8.8.8.8`.

### Bước 4: Cài đặt client

```bash
cd client
npm install
```

### Bước 5: Chạy client

```bash
cd client
npm run dev
```

Client chạy tại: `http://localhost:3000`

---

## 🔑 Tài khoản mẫu

| Role | Email | Mật khẩu |
|------|-------|---------|
| Admin | admin@dautoeic.vn | Admin@123 |
| User | user1@example.com | User@12345 |
| User | user2@example.com | User@12345 |

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | /api/auth/register | Đăng ký |
| POST | /api/auth/login | Đăng nhập |
| POST | /api/auth/forgot-password | Quên mật khẩu |
| POST | /api/auth/reset-password/:token | Đặt lại mật khẩu |
| GET | /api/auth/me | Thông tin user hiện tại |

### Tests
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /api/tests | Danh sách đề thi |
| GET | /api/tests/:id | Chi tiết đề thi |
| POST | /api/tests/:id/start | Bắt đầu làm bài |
| PUT | /api/tests/attempts/:id/save | Lưu tạm đáp án |
| POST | /api/tests/attempts/:id/submit | Nộp bài |
| GET | /api/tests/my/history | Lịch sử làm bài |

### Courses
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /api/courses | Danh sách khóa học |
| GET | /api/courses/:id | Chi tiết khóa học |
| POST | /api/courses/:id/enroll | Đăng ký học |
| GET | /api/courses/:id/lessons/:lid | Nội dung bài học |
| POST | /api/courses/:id/lessons/:lid/complete | Hoàn thành bài |

### Reading
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /api/reading | Danh sách bài đọc |
| GET | /api/reading/:id | Chi tiết bài đọc |
| POST | /api/reading/:id/submit | Nộp bài và xem kết quả |

### Writing
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /api/writing | Danh sách đề viết |
| GET | /api/writing/:id | Chi tiết đề viết |
| POST | /api/writing/:id/submit | Nộp bài viết |

### Vocab
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /api/vocab/topics | Danh sách chủ đề |
| GET | /api/vocab/words | Danh sách từ vựng |
| POST | /api/vocab/bookmark | Thêm vào giỏ từ vựng |
| GET | /api/vocab/my/review | Từ cần ôn hôm nay |
| POST | /api/vocab/my/review/:id | Cập nhật kết quả ôn |
| GET | /api/vocab/my/stats | Thống kê từ vựng |

## 🎨 Tính năng chính

### ✅ Bước 1 (Hiện tại): Khung dự án + DB
- [x] Cấu trúc project (client/ + server/)
- [x] Kết nối MongoDB Atlas
- [x] Tất cả Models (User, Test, Course, Reading, Writing, Vocab)
- [x] Tất cả API Routes có validate + xử lý lỗi
- [x] Seed 100 từ vựng, 10 bài đọc, 5 đề viết, 3 test, 2 khóa học
- [x] Layout Next.js (Header dark/light mode + Footer)
- [x] Trang chủ hero đầy đủ

### 📋 Bước tiếp theo (cần xác nhận)
- [ ] Bước 2: Trang đăng ký / đăng nhập / hồ sơ
- [ ] Bước 3: Test đầu vào (giao diện làm bài + kết quả)
- [ ] Bước 4: Khóa học (danh sách, học bài, tiến độ)
- [ ] Bước 5: Luyện đọc (song ngữ, tra từ, bài tập)
- [ ] Bước 6: Luyện viết (soạn thảo, chấm điểm)
- [ ] Bước 7: Từ vựng (flashcard, spaced repetition)
- [ ] Bước 8: Admin dashboard

## 📊 Cơ sở dữ liệu

MongoDB Atlas (Database: `dau_toeic`)

| Collection | Mô tả |
|-----------|-------|
| users | Người dùng |
| tests | Đề thi |
| testattempts | Lịch sử làm bài |
| courses | Khóa học |
| enrollments | Đăng ký khóa học |
| lessonprogresses | Tiến độ bài học |
| readingpassages | Bài đọc |
| writingprompts | Đề viết |
| writingsubmissions | Bài viết đã nộp |
| vocabtopics | Chủ đề từ vựng |
| vocabwords | Từ vựng |
| uservocabs | Trạng thái từ vựng (spaced repetition) |
| vocabbookmarks | Giỏ từ vựng |

cd e:\CNPM\server
npm run dev

cd e:\CNPM\client
npm run dev