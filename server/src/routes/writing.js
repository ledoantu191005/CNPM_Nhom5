// Routes luyện viết
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { WritingPrompt, WritingSubmission } = require('../models/Writing');

// @route GET /api/writing
// @desc  Danh sách đề viết
router.get('/', protect, async (req, res) => {
  try {
    const { type, level, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };
    if (type) filter.type = type;
    if (level) filter.level = level;

    const prompts = await WritingPrompt.find(filter)
      .select('title titleVi type level instruction instructionVi minWords maxWords')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await WritingPrompt.countDocuments(filter);
    res.json({ success: true, data: prompts, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/writing/:id
// @desc  Chi tiết đề viết (kèm bài mẫu)
router.get('/:id', protect, async (req, res) => {
  try {
    const prompt = await WritingPrompt.findById(req.params.id);
    if (!prompt || !prompt.isActive) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đề bài' });
    }
    res.json({ success: true, data: prompt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Mock chấm điểm thông minh (sẽ thay bằng API AI thật khi có key)
const mockGradeWriting = (content, prompt) => {
  const rubric = (prompt.rubric && prompt.rubric.length > 0) ? prompt.rubric : [
    { criterion: 'Ngữ pháp', maxPoints: 2 },
    { criterion: 'Từ vựng', maxPoints: 3 },
    { criterion: 'Bố cục', maxPoints: 2 },
    { criterion: 'Đúng yêu cầu đề bài', maxPoints: 3 }
  ];

  const trimmed = content.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const minW = prompt.minWords || 20;
  const maxW = prompt.maxWords || 250;
  const lengthRatio = wordCount >= minW && wordCount <= maxW ? 1 : wordCount < minW ? Math.max(0.5, wordCount / minW) : 0.85;

  const errors = [];
  if (/\bi\b/.test(trimmed)) {
    errors.push({
      original: 'i',
      corrected: 'I',
      explanation: 'Đại từ ngôi thứ nhất "I" luôn phải viết hoa trong tiếng Anh.'
    });
  }
  if (/very good/i.test(trimmed)) {
    errors.push({
      original: 'very good',
      corrected: 'excellent / outstanding',
      explanation: 'Nên dùng tính từ học thuật/trang trọng thay cho "very good".'
    });
  }
  if (/a lot of/i.test(trimmed)) {
    errors.push({
      original: 'a lot of',
      corrected: 'numerous / a significant number of',
      explanation: '"A lot of" mang tính khẩu ngữ, nên thay bằng từ trang trọng hơn trong bài thi TOEIC.'
    });
  }
  if (!/[.!?]$/.test(trimmed)) {
    errors.push({
      original: trimmed.slice(-20),
      corrected: `${trimmed.slice(-20)}.`,
      explanation: 'Đoạn văn hoặc câu kết thúc nên có dấu chấm câu đầy đủ.'
    });
  }
  if (prompt.type === 'email_reply' && !/dear|hi|hello/i.test(trimmed)) {
    errors.push({
      original: '(Thiếu lời chào)',
      corrected: 'Dear Mr./Ms. [Name],',
      explanation: 'Email chuyên nghiệp cần có lời chào mở đầu trang trọng.'
    });
  }
  if (errors.length === 0) {
    errors.push({
      original: 'Câu văn cơ bản',
      corrected: 'Furthermore, ... / In addition, ...',
      explanation: 'Có thể bổ sung thêm từ nối (linking words) để tăng tính mạch lạc và điểm bố cục.'
    });
  }

  const penalty = Math.min(0.25, errors.length * 0.05);
  const scores = rubric.map(r => {
    const raw = r.maxPoints * Math.max(0.55, Math.min(0.95, lengthRatio - penalty + 0.05));
    return {
      criterion: r.criterion,
      score: Math.min(r.maxPoints, Math.max(1, Math.round(raw * 10) / 10)),
      maxPoints: r.maxPoints
    };
  });

  const lengthNote = wordCount < minW
    ? `Bài viết hiện có ${wordCount} từ, hơi ngắn so với yêu cầu tối thiểu (${minW} từ).`
    : wordCount > maxW
    ? `Bài viết có ${wordCount} từ, hơi dài so với mức khuyến nghị (${maxW} từ).`
    : `Độ dài bài viết (${wordCount} từ) đạt yêu cầu đề bài.`;

  const feedback = `${lengthNote} Cấu trúc ý rõ ràng, bám sát chủ đề. Hãy xem các gợi ý sửa lỗi bên dưới và đối chiếu với bài mẫu để nâng cao điểm ngữ pháp và từ vựng.`;

  return { scores, feedback, errors };
};

// @route POST /api/writing/:id/submit
// @desc  Nộp bài viết
router.post('/:id/submit', protect, async (req, res) => {
  try {
    const prompt = await WritingPrompt.findById(req.params.id);
    if (!prompt) return res.status(404).json({ success: false, message: 'Không tìm thấy đề bài' });

    const { content } = req.body;
    if (!content || content.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Bài viết quá ngắn' });
    }

    const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
    const { scores, feedback, errors } = mockGradeWriting(content, prompt);

    const totalScore = Math.round(scores.reduce((s, sc) => s + sc.score, 0) * 10) / 10;
    const maxScore = scores.reduce((s, sc) => s + sc.maxPoints, 0);

    const submission = await WritingSubmission.create({
      user: req.user._id,
      prompt: prompt._id,
      content,
      wordCount,
      scores,
      totalScore,
      maxScore,
      feedback,
      corrections: errors,
      status: 'graded'
    });

    res.json({
      success: true,
      message: 'Nộp bài thành công!',
      data: {
        submission,
        sampleAnswer: prompt.sampleAnswer,
        sampleAnswerVi: prompt.sampleAnswerVi
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/writing/my/history
// @desc  Lịch sử bài viết
router.get('/my/history', protect, async (req, res) => {
  try {
    const submissions = await WritingSubmission.find({ user: req.user._id })
      .populate('prompt', 'title type level')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
