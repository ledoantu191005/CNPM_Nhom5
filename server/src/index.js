// Entry point - Khởi động Express server
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./utils/db');
const { default: mongoose } = require('mongoose');

// Load biến môi trường
dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/tests', require('./routes/tests'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/reading', require('./routes/reading'));
app.use('/api/writing', require('./routes/writing'));
app.use('/api/vocab', require('./routes/vocab'));
app.use('/api/admin', require('./routes/admin'));

// Route kiểm tra server
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Đậu TOEIC API đang hoạt động!' });
});

// Middleware xử lý lỗi toàn cục
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Lỗi server nội bộ'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Không tìm thấy route này' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error('Server không khởi động vì không thể kết nối MongoDB.');
    process.exitCode = 1;
    return;
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  });
};

startServer();

module.exports = app;


