// Routes quản lý user
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const { TestAttempt } = require('../models/Test');
const { Enrollment } = require('../models/Course');

// @route PUT /api/users/profile
// @desc  Cập nhật hồ sơ cá nhân
router.put('/profile', protect, [
  body('fullName').optional().notEmpty().withMessage('Họ tên không được để trống'),
  body('avatar').optional()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { fullName, avatar } = req.body;
    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (avatar !== undefined) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true });
    res.json({ success: true, message: 'Cập nhật hồ sơ thành công!', user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server: ' + error.message });
  }
});

// @route PUT /api/users/change-password
// @desc  Đổi mật khẩu
router.put('/change-password', protect, [
  body('currentPassword').notEmpty().withMessage('Vui lòng nhập mật khẩu hiện tại'),
  body('newPassword').isLength({ min: 8 }).withMessage('Mật khẩu mới phải có ít nhất 8 ký tự')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({ success: false, message: 'Mật khẩu hiện tại không đúng' });
    }
    user.password = req.body.newPassword;
    await user.save();
    res.json({ success: true, message: 'Đổi mật khẩu thành công!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server: ' + error.message });
  }
});

// @route GET /api/users/progress
// @desc  Lấy tiến độ học tập
router.get('/progress', protect, async (req, res) => {
  try {
    const attempts = await TestAttempt.find({ user: req.user._id, status: 'completed' })
      .populate('test', 'title level')
      .sort({ completedAt: -1 })
      .limit(10);

    const enrollments = await Enrollment.find({ user: req.user._id })
      .populate('course', 'title level skill thumbnail')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: {
        testAttempts: attempts,
        enrollments,
        totalTests: attempts.length,
        averageScore: attempts.length > 0
          ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
          : 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server: ' + error.message });
  }
});

module.exports = router;
