// Kết nối MongoDB Atlas
const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('Chưa cấu hình MONGODB_URI trong server/.env');
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'dau_toeic',
      serverSelectionTimeoutMS: 15000
    });
    console.log(`✅ MongoDB đã kết nối: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('❌ Lỗi kết nối MongoDB:', error.message);
    throw error;
  }
};

module.exports = connectDB;
