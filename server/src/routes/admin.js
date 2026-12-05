// Routes admin
const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');
const { Test, TestAttempt } = require('../models/Test');
const { Course } = require('../models/Course');
const ReadingPassage = require('../models/Reading');
const { WritingPrompt } = require('../models/Writing');
const { VocabWord, VocabTopic } = require('../models/Vocab');

// Áp dụng middleware cho tất cả routes admin
router.use(protect, adminOnly);

// @route GET /api/admin/dashboard
// @desc  Thống kê tổng quan
router.get('/dashboard', async (req, res) => {
  try {
    const [userCount, testCount, attemptCount, courseCount, readingCount, writingCount, vocabCount] = await Promise.all([
      User.countDocuments(),
      Test.countDocuments(),
      TestAttempt.countDocuments({ status: 'completed' }),
      Course.countDocuments(),
      ReadingPassage.countDocuments(),
      WritingPrompt.countDocuments(),
      VocabWord.countDocuments()
    ]);

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newUsers = await User.countDocuments({ createdAt: { $gte: weekAgo } });

    const avgScore = await TestAttempt.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, avg: { $avg: '$percentage' } } }
    ]);

    res.json({
      success: true,
      data: {
        users: { total: userCount, newThisWeek: newUsers },
        tests: { total: testCount, totalAttempts: attemptCount },
        courses: courseCount,
        readings: readingCount,
        writings: writingCount,
        vocabs: vocabCount,
        avgScore: avgScore[0]?.avg ? Math.round(avgScore[0].avg) : 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= QUẢN LÝ USER =================
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 30, search } = req.query;
    const filter = {};
    if (search) filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];

    const users = await User.find(filter)
      .select('fullName email role level currentScore createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);
    res.json({ success: true, data: users, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role không hợp lệ' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy user' });
    res.json({ success: true, message: 'Cập nhật quyền thành công', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Không thể tự xóa tài khoản của chính mình' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Đã xóa người dùng' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= CRUD ĐỀ TEST & CÂU HỎI =================
router.get('/tests', async (req, res) => {
  try {
    const tests = await Test.find().sort({ createdAt: -1 });
    res.json({ success: true, data: tests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/tests', async (req, res) => {
  try {
    const test = await Test.create(req.body);
    res.status(201).json({ success: true, message: 'Tạo đề thi thành công!', data: test });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/tests/:id', async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) return res.status(404).json({ success: false, message: 'Không tìm thấy đề thi' });
    Object.assign(test, req.body);
    await test.save();
    res.json({ success: true, message: 'Cập nhật thành công!', data: test });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/tests/:id', async (req, res) => {
  try {
    await Test.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Đã xóa đề thi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= CRUD KHÓA HỌC & BÀI HỌC =================
router.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/courses', async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, message: 'Tạo khóa học thành công!', data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    Object.assign(course, req.body);
    await course.save();
    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/courses/:id', async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Đã xóa khóa học' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= CRUD BÀI ĐỌC =================
router.get('/readings', async (req, res) => {
  try {
    const readings = await ReadingPassage.find().sort({ createdAt: -1 });
    res.json({ success: true, data: readings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/readings', async (req, res) => {
  try {
    const passage = await ReadingPassage.create(req.body);
    res.status(201).json({ success: true, data: passage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/readings/:id', async (req, res) => {
  try {
    const passage = await ReadingPassage.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: passage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/readings/:id', async (req, res) => {
  try {
    await ReadingPassage.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Đã xóa bài đọc' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= CRUD ĐỀ VIẾT =================
router.get('/writings', async (req, res) => {
  try {
    const writings = await WritingPrompt.find().sort({ createdAt: -1 });
    res.json({ success: true, data: writings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/writings', async (req, res) => {
  try {
    const writing = await WritingPrompt.create(req.body);
    res.status(201).json({ success: true, data: writing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/writings/:id', async (req, res) => {
  try {
    const writing = await WritingPrompt.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: writing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/writings/:id', async (req, res) => {
  try {
    await WritingPrompt.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Đã xóa đề viết' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= CRUD TỪ VỰNG =================
router.get('/vocab/words', async (req, res) => {
  try {
    const words = await VocabWord.find().populate('topic', 'name nameVi').sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: words });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/vocab/topics', async (req, res) => {
  try {
    const topic = await VocabTopic.create(req.body);
    res.status(201).json({ success: true, data: topic });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/vocab/topics/:id', async (req, res) => {
  try {
    await VocabTopic.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Đã xóa chủ đề' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/vocab/words', async (req, res) => {
  try {
    const word = await VocabWord.create(req.body);
    res.status(201).json({ success: true, data: word });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/vocab/words/:id', async (req, res) => {
  try {
    const word = await VocabWord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: word });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/vocab/words/:id', async (req, res) => {
  try {
    await VocabWord.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Đã xóa từ vựng' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
