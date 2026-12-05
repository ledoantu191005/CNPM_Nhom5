// Routes luyện đọc
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ReadingPassage = require('../models/Reading');

// @route GET /api/reading
// @desc  Danh sách bài đọc
router.get('/', protect, async (req, res) => {
  try {
    const { topic, level, page = 1, limit = 12 } = req.query;
    const filter = { isActive: true };
    if (topic) filter.topic = topic;
    if (level) filter.level = level;

    const passages = await ReadingPassage.find(filter)
      .select('title titleVi topic level viewCount questions')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Thêm số câu hỏi vào mỗi bài
    const data = passages.map(p => ({
      ...p.toObject(),
      questionCount: p.questions.length,
      questions: undefined
    }));

    const total = await ReadingPassage.countDocuments(filter);
    res.json({ success: true, data, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/reading/:id
// @desc  Chi tiết bài đọc (ẩn đáp án)
router.get('/:id', protect, async (req, res) => {
  try {
    const passage = await ReadingPassage.findById(req.params.id);
    if (!passage || !passage.isActive) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài đọc' });
    }

    // Tăng lượt xem
    await ReadingPassage.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

    // Ẩn đáp án trong câu hỏi
    const passageObj = passage.toObject();
    passageObj.questions = passageObj.questions.map(q => ({
      ...q,
      correctAnswer: undefined,
      explanation: undefined,
      explanationVi: undefined
    }));

    res.json({ success: true, data: passageObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/reading/:id/submit
// @desc  Nộp bài và xem kết quả
router.post('/:id/submit', protect, async (req, res) => {
  try {
    const passage = await ReadingPassage.findById(req.params.id);
    if (!passage) return res.status(404).json({ success: false, message: 'Không tìm thấy bài đọc' });

    const { answers } = req.body;
    let correct = 0;
    const result = passage.questions.map(q => {
      const userAns = answers?.[q._id.toString()] || '';
      const isCorrect = userAns.toLowerCase() === (q.correctAnswer || '').toLowerCase();
      if (isCorrect) correct++;
      return {
        questionId: q._id,
        question: q.question,
        userAnswer: userAns,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanationVi || q.explanation
      };
    });

    res.json({
      success: true,
      data: {
        correct,
        total: passage.questions.length,
        percentage: passage.questions.length > 0 ? Math.round((correct / passage.questions.length) * 100) : 0,
        results: result
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
