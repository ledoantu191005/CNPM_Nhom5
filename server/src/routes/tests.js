// Routes bài thi / test đầu vào
const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
const { Test, TestAttempt } = require('../models/Test');
const { Course } = require('../models/Course');

// @route GET /api/tests
// @desc  Lấy danh sách đề thi
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { level, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };
    if (level) filter.level = level;

    const tests = await Test.find(filter)
      .select('title titleVi description descriptionVi level duration totalQuestions totalPoints tags attemptCount')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Test.countDocuments(filter);

    res.json({ success: true, data: tests, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/tests/:id
// @desc  Lấy chi tiết đề thi (kèm câu hỏi)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test || !test.isActive) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đề thi' });
    }
    // Ẩn đáp án khi lấy đề
    const testObj = test.toObject();
    testObj.questions = testObj.questions.map(q => ({
      ...q,
      correctAnswer: undefined,
      explanation: undefined
    }));
    res.json({ success: true, data: testObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/tests/:id/start
// @desc  Bắt đầu làm bài (tạo attempt - hỗ trợ cả khách vãng lai)
router.post('/:id/start', optionalAuth, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test || !test.isActive) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đề thi' });
    }

    // Tạo attempt mới (lưu user nếu đã đăng nhập, hoặc đánh dấu khách vãng lai)
    const attempt = await TestAttempt.create({
      user: req.user ? req.user._id : null,
      isGuest: !req.user,
      test: test._id,
      answers: [],
      totalPoints: test.totalPoints,
      status: 'in_progress'
    });

    // Trả về câu hỏi không có đáp án
    const questions = test.questions.map(q => ({
      _id: q._id,
      type: q.type,
      passage: q.passage,
      question: q.question,
      questionVi: q.questionVi,
      options: q.options,
      blankPosition: q.blankPosition,
      writingPrompt: q.writingPrompt,
      points: q.points,
      order: q.order
    }));

    res.json({ success: true, data: { attemptId: attempt._id, questions, duration: test.duration } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route PUT /api/tests/attempts/:attemptId/save
// @desc  Lưu tạm đáp án (hỗ trợ cả khách vãng lai)
router.put('/attempts/:attemptId/save', optionalAuth, async (req, res) => {
  try {
    const attempt = await TestAttempt.findById(req.params.attemptId);
    if (!attempt) return res.status(404).json({ success: false, message: 'Không tìm thấy lần làm bài' });
    if (attempt.user && (!req.user || attempt.user.toString() !== req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền truy cập lần làm bài này' });
    }
    if (attempt.status !== 'in_progress') {
      return res.status(400).json({ success: false, message: 'Bài thi đã hoàn thành' });
    }

    attempt.answers = req.body.answers || [];
    await attempt.save();
    res.json({ success: true, message: 'Đã lưu đáp án' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/tests/attempts/:attemptId/submit
// @desc  Nộp bài và chấm điểm (hỗ trợ cả khách vãng lai)
router.post('/attempts/:attemptId/submit', optionalAuth, async (req, res) => {
  try {
    const attempt = await TestAttempt.findById(req.params.attemptId);
    if (!attempt) return res.status(404).json({ success: false, message: 'Không tìm thấy lần làm bài' });
    if (attempt.user && (!req.user || attempt.user.toString() !== req.user._id.toString())) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền nộp lần làm bài này' });
    }

    const test = await Test.findById(attempt.test);
    if (!test) return res.status(404).json({ success: false, message: 'Không tìm thấy đề thi' });

    const { answers, timeSpent, status } = req.body;

    // Chấm điểm
    let score = 0;
    const gradedAnswers = [];
    const skillCount = { reading: { correct: 0, total: 0 }, writing: { correct: 0, total: 0 }, vocab: { correct: 0, total: 0 } };

    test.questions.forEach(q => {
      const userAnswer = answers?.find(a => a.questionId?.toString() === q._id.toString());
      const userAns = userAnswer?.answer || '';
      let isCorrect = false;

      // Chấm cho dạng trắc nghiệm
      if (['reading_comprehension', 'fill_blank_sentence', 'fill_blank_passage', 'vocab_grammar', 'true_false'].includes(q.type)) {
        isCorrect = userAns.trim().toLowerCase() === (q.correctAnswer || '').trim().toLowerCase();
        if (isCorrect) score += q.points || 1;
      }
      // Dạng viết ngắn: cho điểm tối đa nếu có nộp bài (cần giáo viên chấm)
      if (q.type === 'short_writing' && userAns.trim()) {
        score += Math.round((q.points || 1) * 0.5); // Mock: 50% điểm
        isCorrect = true;
      }

      // Phân loại theo kỹ năng
      const skillMap = {
        reading_comprehension: 'reading', true_false: 'reading',
        fill_blank_sentence: 'vocab', fill_blank_passage: 'reading',
        vocab_grammar: 'vocab', short_writing: 'writing'
      };
      const skill = skillMap[q.type] || 'reading';
      if (skillCount[skill]) {
        skillCount[skill].total++;
        if (isCorrect) skillCount[skill].correct++;
      }

      gradedAnswers.push({
        questionId: q._id,
        userAnswer: userAns,
        isCorrect,
        points: isCorrect ? (q.points || 1) : 0,
        correctAnswer: q.correctAnswer,
        explanation: q.explanationVi || q.explanation
      });
    });

    const percentage = test.totalPoints > 0 ? Math.round((score / test.totalPoints) * 100) : 0;

    // Xác định level gợi ý
    let suggestedLevel = 'beginner';
    if (percentage >= 80) suggestedLevel = 'advanced';
    else if (percentage >= 65) suggestedLevel = 'upper-intermediate';
    else if (percentage >= 50) suggestedLevel = 'intermediate';
    else if (percentage >= 35) suggestedLevel = 'elementary';

    // Cập nhật attempt
    attempt.answers = gradedAnswers;
    attempt.score = score;
    attempt.percentage = percentage;
    attempt.timeSpent = timeSpent || 0;
    attempt.completedAt = new Date();
    attempt.status = status || 'completed';
    attempt.skillAnalysis = skillCount;
    attempt.suggestedLevel = suggestedLevel;
    await attempt.save();

    // Cập nhật số lần làm bài
    await Test.findByIdAndUpdate(test._id, { $inc: { attemptCount: 1 } });

    // Cập nhật level cho user (chỉ khi đã đăng nhập)
    if (req.user) {
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.user._id, { level: suggestedLevel, currentScore: percentage });
    }

    // Đề xuất khóa học phù hợp theo điểm và level
    let recommendedCourses = await Course.find({
      isActive: true,
      $or: [
        { level: suggestedLevel },
        { minScore: { $lte: percentage }, maxScore: { $gte: percentage } }
      ]
    }).select('title description level skill totalLessons enrollCount').limit(4);

    if (recommendedCourses.length === 0) {
      recommendedCourses = await Course.find({ isActive: true })
        .select('title description level skill totalLessons enrollCount')
        .limit(3);
    }

    res.json({
      success: true,
      message: 'Nộp bài thành công!',
      data: {
        score,
        totalPoints: test.totalPoints,
        percentage,
        correctCount: gradedAnswers.filter(a => a.isCorrect).length,
        totalQuestions: test.questions.length,
        skillAnalysis: skillCount,
        suggestedLevel,
        recommendedCourses,
        answers: gradedAnswers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/tests/history
// @desc  Lịch sử làm bài của user
router.get('/my/history', protect, async (req, res) => {
  try {
    const history = await TestAttempt.find({ user: req.user._id, status: 'completed' })
      .populate('test', 'title level duration')
      .sort({ completedAt: -1 });
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
