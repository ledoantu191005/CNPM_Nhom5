// Routes từ vựng
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { VocabTopic, VocabWord, UserVocab, VocabBookmark } = require('../models/Vocab');

// @route GET /api/vocab/topics
// @desc  Danh sách chủ đề từ vựng
router.get('/topics', protect, async (req, res) => {
  try {
    const { level } = req.query;
    const filter = level ? { level } : {};
    const topics = await VocabTopic.find(filter).sort({ name: 1 });
    res.json({ success: true, data: topics });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/vocab/words
// @desc  Danh sách từ vựng (có lọc)
router.get('/words', protect, async (req, res) => {
  try {
    const { topic, level, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (topic) filter.topic = topic;
    if (level) filter.level = level;
    if (search) filter.word = { $regex: search, $options: 'i' };

    const words = await VocabWord.find(filter)
      .populate('topic', 'name nameVi')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await VocabWord.countDocuments(filter);
    res.json({ success: true, data: words, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/vocab/words/:id
// @desc  Chi tiết từ vựng
router.get('/words/:id', protect, async (req, res) => {
  try {
    const word = await VocabWord.findById(req.params.id).populate('topic', 'name nameVi');
    if (!word) return res.status(404).json({ success: false, message: 'Không tìm thấy từ vựng' });
    res.json({ success: true, data: word });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/vocab/lookup
// @desc  Tra cứu nhanh một từ trong từ điển
router.get('/lookup', protect, async (req, res) => {
  try {
    const raw = (req.query.word || '').toString().trim().replace(/[^a-zA-Z'-]/g, '');
    if (!raw) return res.status(400).json({ success: false, message: 'Thiếu từ cần tra' });

    const regex = new RegExp(`^${raw}$`, 'i');
    let wordDoc = await VocabWord.findOne({ word: regex }).populate('topic', 'name nameVi');

    // Thử tìm dạng gốc đơn giản nếu không khớp chính xác (vd: s/es/ed/ing)
    if (!wordDoc && raw.length > 3) {
      const stem = raw.replace(/(ies|es|s|ed|ing)$/i, '');
      if (stem.length >= 3) {
        wordDoc = await VocabWord.findOne({ word: new RegExp(`^${stem}`, 'i') }).populate('topic', 'name nameVi');
      }
    }

    res.json({ success: true, data: wordDoc || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/vocab/bookmark
// @desc  Thêm vào giỏ từ vựng (hỗ trợ cả wordId hoặc thông tin từ từ bài đọc)
router.post('/bookmark', protect, async (req, res) => {
  try {
    let { wordId, word, phonetic, partOfSpeech, meaning, example } = req.body;
    const mongoose = require('mongoose');

    // Nếu không có wordId hợp lệ, tìm hoặc tạo VocabWord theo tên từ
    if (!wordId || !mongoose.Types.ObjectId.isValid(wordId)) {
      const cleanWord = (word || wordId || '').toString().trim();
      if (!cleanWord) {
        return res.status(400).json({ success: false, message: 'Thiếu thông tin từ vựng' });
      }
      let existingWord = await VocabWord.findOne({ word: new RegExp(`^${cleanWord}$`, 'i') });
      if (!existingWord) {
        const validPos = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'phrase', 'other'];
        const pos = validPos.includes((partOfSpeech || '').toLowerCase()) ? partOfSpeech.toLowerCase() : 'other';
        existingWord = await VocabWord.create({
          word: cleanWord,
          phonetic: phonetic || '',
          partOfSpeech: pos,
          meaning: meaning || 'Từ vựng từ bài đọc',
          examples: example ? [{ english: example, vietnamese: '' }] : [],
          level: 'intermediate'
        });
      }
      wordId = existingWord._id;
    }

    const existing = await VocabBookmark.findOne({ user: req.user._id, word: wordId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Từ này đã có trong giỏ của bạn' });
    }

    await VocabBookmark.create({ user: req.user._id, word: wordId });

    // Tạo UserVocab nếu chưa có
    const userVocab = await UserVocab.findOne({ user: req.user._id, word: wordId });
    if (!userVocab) {
      await UserVocab.create({ user: req.user._id, word: wordId, status: 'new' });
    }

    res.json({ success: true, message: 'Đã thêm vào giỏ từ vựng!', wordId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/vocab/my/bookmark
// @desc  Giỏ từ vựng của user
router.get('/my/bookmark', protect, async (req, res) => {
  try {
    const bookmarks = await VocabBookmark.find({ user: req.user._id })
      .populate({ path: 'word', populate: { path: 'topic', select: 'name nameVi' } })
      .sort({ addedAt: -1 });
    res.json({ success: true, data: bookmarks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route DELETE /api/vocab/bookmark/:wordId
// @desc  Xóa từ khỏi giỏ từ vựng
router.delete('/bookmark/:wordId', protect, async (req, res) => {
  try {
    await VocabBookmark.findOneAndDelete({ user: req.user._id, word: req.params.wordId });
    res.json({ success: true, message: 'Đã xóa khỏi giỏ từ vựng' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/vocab/my/review
// @desc  Từ cần ôn hôm nay (spaced repetition)
router.get('/my/review', protect, async (req, res) => {
  try {
    const dueWords = await UserVocab.find({
      user: req.user._id,
      nextReviewDate: { $lte: new Date() }
    })
      .populate({ path: 'word', populate: { path: 'topic', select: 'name' } })
      .limit(20);

    res.json({ success: true, data: dueWords });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/vocab/my/review/:wordId
// @desc  Cập nhật kết quả ôn tập (spaced repetition SM-2)
router.post('/my/review/:wordId', protect, async (req, res) => {
  try {
    const { quality } = req.body; // 0-5: 0=sai hoàn toàn, 5=nhớ hoàn toàn

    let uv = await UserVocab.findOne({ user: req.user._id, word: req.params.wordId });
    if (!uv) {
      uv = new UserVocab({ user: req.user._id, word: req.params.wordId });
    }

    // SM-2 Algorithm
    uv.lastReviewDate = new Date();
    if (quality >= 3) {
      // Đúng
      if (uv.repetitions === 0) uv.interval = 1;
      else if (uv.repetitions === 1) uv.interval = 6;
      else uv.interval = Math.round(uv.interval * uv.easeFactor);
      uv.repetitions++;
      uv.correctCount++;
    } else {
      // Sai - reset
      uv.repetitions = 0;
      uv.interval = 1;
      uv.incorrectCount++;
    }

    // Cập nhật ease factor
    uv.easeFactor = Math.max(1.3, uv.easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

    // Tính ngày ôn tiếp theo
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + uv.interval);
    uv.nextReviewDate = nextDate;

    // Cập nhật trạng thái
    if (uv.repetitions >= 5) uv.status = 'mastered';
    else if (uv.repetitions >= 2) uv.status = 'review';
    else uv.status = 'learning';

    await uv.save();
    res.json({ success: true, message: 'Đã cập nhật kết quả!', data: uv });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/vocab/my/stats
// @desc  Thống kê từ vựng
router.get('/my/stats', protect, async (req, res) => {
  try {
    const stats = await UserVocab.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const dueToday = await UserVocab.countDocuments({
      user: req.user._id,
      nextReviewDate: { $lte: new Date() }
    });

    const result = { new: 0, learning: 0, review: 0, mastered: 0, dueToday };
    stats.forEach(s => { result[s._id] = s.count; });

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
